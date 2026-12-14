/* ==========================================================================
   dmdgame.js — 《數媒畢製大富翁：算圖不當機》完整線上可玩版引擎
   功能：2–4人本機同樂 / 單人對戰 AI、雙骰擇一、四大數媒角色真技能、
        逐步跳格動畫、同色成套加倍、3 階設備升級、事件卡彈窗＋Ctrl+Z重抽、
        藍屏救檔室二選一、Web Audio 合成音效、12 回合畢展總資產頒獎結算！
   ========================================================================== */

window.DmdPlayableGame = (() => {
  const COORDS = window.MonopolyBoard.COORDS;

  function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));
  }

  // ==================== 零依賴 Web Audio 合成音效 ====================
  const SFX = (() => {
    let ctx = null;
    let enabled = true;
    function getCtx() {
      if (!enabled) return null;
      try {
        if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === "suspended") ctx.resume();
        return ctx;
      } catch { return null; }
    }
    function tone(freq, dur = 0.09, type = "triangle", vol = 0.08, delay = 0) {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime + delay;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + dur + 0.01);
    }
    return {
      isEnabled: () => enabled,
      toggle: () => { enabled = !enabled; return enabled; },
      hop: () => tone(420 + Math.random() * 120, 0.06, "sine", 0.06),
      dice: () => { tone(300, 0.05, "square", 0.04, 0); tone(460, 0.05, "square", 0.04, 0.06); tone(620, 0.07, "triangle", 0.06, 0.12); },
      coin: () => { tone(784, 0.08, "sine", 0.08, 0); tone(1046, 0.14, "sine", 0.08, 0.07); },
      upgrade: () => { tone(523, 0.08, "triangle", 0.08, 0); tone(659, 0.08, "triangle", 0.08, 0.08); tone(784, 0.16, "triangle", 0.09, 0.16); },
      bad: () => { tone(260, 0.12, "sawtooth", 0.06, 0); tone(185, 0.22, "sawtooth", 0.06, 0.11); },
      win: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.18, "triangle", 0.09, i * 0.11)); }
    };
  })();

  // 角色技能定義（對應 dmd 範本 4 位角色）
  const ROLE_DEFS = [
    { id: "anim", name: "動畫算圖師", icon: "🎞️", color: "#6d4c9c", kind: "passive", maxCharges: 0, badge: "被動｜升級 8 折", desc: "【背景批次算圖】升級實驗室設備費用永遠享 8 折（128 DMD$）！" },
    { id: "plan", name: "遊戲企劃師", icon: "🎮", color: "#25708a", kind: "active", maxCharges: 3, badge: "主動｜步數 ±1（3次）", desc: "【機制微調】選骰移動時可發動步數 +1 或 -1，精準踩地或避開藍屏！" },
    { id: "art",  name: "概念美術師", icon: "🎨", color: "#d6514b", kind: "passive", maxCharges: 0, badge: "被動｜收租 +35", desc: "【吸睛視覺】對手踩到你的實驗室地段時，過路費自動額外 +35 DMD$！" },
    { id: "xr",   name: "XR 互動工程師", icon: "🥽", color: "#3e9668", kind: "active", maxCharges: 2, badge: "主動｜Ctrl+Z 重抽（2次）", desc: "【Ctrl+Z 復原】抽到不喜歡的機會／命運卡可立即重抽一張！" }
  ];

  const LEVEL_NAMES = ["空地", "Lv.1 繪圖板", "Lv.2 工作站", "Lv.3 旗艦展館"];
  const LEVEL_ICONS = ["", "🖥️", "🖨️", "🏆"];
  const RENT_MULT = [1.0, 2.0, 3.2, 4.6];

  let activeTimerList = [];
  function schedule(fn, ms) {
    const id = setTimeout(fn, ms);
    activeTimerList.push(id);
    return id;
  }
  function clearAllTimers() {
    activeTimerList.forEach(clearTimeout);
    activeTimerList = [];
  }

  function mount(mountEl) {
    clearAllTimers();
    const preset = JSON.parse(JSON.stringify(window.STUDIO_DATA.THEME_PRESETS.dmd));
    const GC = window.STUDIO_DATA.GROUP_COLORS;

    // 預設大廳開局配置（1 真人 + 2 AI，可直接一鍵開打或改成 4 真人）
    const lobbyCfg = {
      rounds: 12,
      seats: [
        { active: true, isAI: false, roleIdx: 1, customName: "遊戲企劃師" },
        { active: true, isAI: true,  roleIdx: 0, customName: "動畫算圖師" },
        { active: true, isAI: true,  roleIdx: 2, customName: "概念美術師" },
        { active: true, isAI: true,  roleIdx: 3, customName: "XR 互動工程師" }
      ]
    };

    let mode = "lobby"; // 'lobby' | 'playing' | 'gameover'
    let g = null;

    // ==================== 計算輔助 ====================
    function hasColorSet(playerIdx, group) {
      if (!group || ["corner", "event", "tax"].includes(group)) return false;
      const peers = preset.tiles.filter(t => t.type === "prop" && t.group === group);
      if (peers.length < 2) return false;
      return peers.every(t => g.owners[t.idx] === playerIdx);
    }

    function calcRent(tileIdx) {
      const t = preset.tiles[tileIdx];
      const ownerIdx = g.owners[tileIdx];
      if (ownerIdx === undefined) return t.rent;
      const lv = g.houses[tileIdx] || 0;
      let rent = Math.round(t.rent * RENT_MULT[lv]);
      if (lv === 0 && hasColorSet(ownerIdx, t.group)) rent = Math.round(rent * 1.5);
      const owner = g.players[ownerIdx];
      if (owner.role.id === "art") rent += 35; // 概念美術師被動技
      return rent;
    }

    function upgradeCostFor(player) {
      const base = preset.houseCostBase || 160;
      return player.role.id === "anim" ? Math.round(base * 0.8) : base;
    }

    function calcNetWorth(playerIdx) {
      const pl = g.players[playerIdx];
      let propVal = 0;
      let bldVal = 0;
      preset.tiles.forEach(t => {
        if (g.owners[t.idx] === playerIdx) {
          propVal += t.price;
          bldVal += (g.houses[t.idx] || 0) * (preset.houseCostBase || 160);
        }
      });
      return { cash: pl.cash, propVal, bldVal, total: pl.cash + propVal + bldVal };
    }

    // ==================== 開始新局 ====================
    function startGame() {
      clearAllTimers();
      const chosen = lobbyCfg.seats.filter(s => s.active);
      if (chosen.length < 2) {
        window.showToast?.("⚠️ 請至少啟用 2 位玩家！");
        return;
      }
      g = {
        round: 1,
        maxRounds: lobbyCfg.rounds,
        turn: 0,
        phase: "ready", // ready | jailChoice | rolling | pickDice | moving | tileAction | eventModal | ended
        dice: [1, 1],
        diceModifier: 0, // 企劃師 -1 / 0 / +1
        owners: {},
        houses: {},
        inspectIdx: 0,
        pendingEvent: null,
        log: [],
        players: chosen.map((s, i) => {
          const role = ROLE_DEFS[s.roleIdx];
          return {
            idx: i,
            name: (s.customName || role.name).trim() || role.name,
            isAI: s.isAI,
            role,
            icon: role.icon,
            color: role.color,
            charges: role.maxCharges,
            pos: 0,
            cash: preset.startCash,
            inJail: false,
            rentEarned: 0,
            bailouts: 0
          };
        })
      };
      addLog(`🎬 《數媒畢製大富翁》開局！共 ${g.players.length} 位玩家，目標 ${g.maxRounds} 回合制霸新一代設計展！`);
      mode = "playing";
      render();
      maybeRunAI();
    }

    function addLog(msg) {
      g.log.unshift(`[R${g.round}] ${msg}`);
      if (g.log.length > 36) g.log.pop();
    }

    function checkBailout(pl) {
      if (pl.cash <= 0) {
        pl.cash += 400;
        pl.bailouts += 1;
        addLog(`🛟 【無淘汰機制】${pl.icon}${pl.name} 獲得系友緊急贊助 +400 DMD$ 繼續完賽！`);
        window.showToast?.(`🛟 ${pl.name} 領取系友緊急贊助 +400 DMD$！`);
      }
    }

    function advanceTurn() {
      g.diceModifier = 0;
      g.pendingEvent = null;
      g.turn = (g.turn + 1) % g.players.length;
      if (g.turn === 0) {
        g.round += 1;
        if (g.round > g.maxRounds) {
          g.phase = "ended";
          mode = "gameover";
          SFX.win();
          addLog("🏆 全部回合結束！進入新一代設計展總資產頒獎典禮！");
          render();
          return;
        }
      }
      const nextP = g.players[g.turn];
      g.phase = nextP.inJail ? "jailChoice" : "ready";
      render();
      maybeRunAI();
    }

    // ==================== 監獄／當機救檔室處理 ====================
    function handleJailWait() {
      const pl = g.players[g.turn];
      pl.inJail = false;
      addLog(`⏸️ ${pl.icon}${pl.name} 在當機救檔室重做檔案（暫停 1 回合，下回合重啟出發！）。`);
      advanceTurn();
    }

    function handleJailPay() {
      const pl = g.players[g.turn];
      pl.cash -= 100;
      pl.inJail = false;
      checkBailout(pl);
      SFX.coin();
      addLog(`💾 ${pl.icon}${pl.name} 支付 100 DMD$ 請神人救回檔案，立即擲骰出發！`);
      g.phase = "ready";
      render();
      if (pl.isAI) schedule(() => doRollDice(), 450);
    }

    // ==================== 擲雙骰與選步數 ====================
    function doRollDice() {
      if (g.phase !== "ready") return;
      g.phase = "rolling";
      SFX.dice();
      let ticks = 0;
      const spin = () => {
        g.dice = [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)];
        render();
        ticks++;
        if (ticks < 6) {
          schedule(spin, 65);
        } else {
          g.phase = "pickDice";
          g.diceModifier = 0;
          render();
          maybeRunAI();
        }
      };
      spin();
    }

    function togglePlanMod(delta) {
      const pl = g.players[g.turn];
      if (pl.role.id !== "plan" || pl.charges <= 0) return;
      g.diceModifier = (g.diceModifier === delta) ? 0 : delta;
      render();
    }

    function pickDieAndMove(baseSteps) {
      if (g.phase !== "pickDice") return;
      const pl = g.players[g.turn];
      let finalSteps = baseSteps;
      if (g.diceModifier !== 0 && pl.role.id === "plan" && pl.charges > 0) {
        finalSteps = Math.max(1, baseSteps + g.diceModifier);
        pl.charges -= 1;
        addLog(`🎮 ${pl.icon}${pl.name} 發動【機制微調】(${g.diceModifier > 0 ? "+1" : "-1"} 步)，改走 ${finalSteps} 步！（剩餘 ${pl.charges} 次）`);
        SFX.upgrade();
      }
      g.diceModifier = 0;
      g.phase = "moving";
      stepHop(pl, finalSteps);
    }

    function stepHop(pl, remaining) {
      if (remaining <= 0) {
        resolveLanding(pl);
        return;
      }
      const nextPos = (pl.pos + 1) % 20;
      if (nextPos === 0) {
        pl.cash += preset.passGoReward;
        SFX.coin();
        addLog(`🚩 ${pl.icon}${pl.name} 經過數媒系辦，領取補助 +${preset.passGoReward} DMD$！`);
      }
      pl.pos = nextPos;
      g.inspectIdx = nextPos;
      SFX.hop();
      render();
      schedule(() => stepHop(pl, remaining - 1), 135);
    }

    // ==================== 落點效果結算 ====================
    function resolveLanding(pl) {
      const idx = pl.pos;
      const t = preset.tiles[idx];

      if (t.type === "prop") {
        const ownerIdx = g.owners[idx];
        if (ownerIdx === undefined) {
          g.phase = "tileAction";
          addLog(`📍 ${pl.icon}${pl.name} 抵達空地【${t.name}】（售價 ${t.price} DMD$）。`);
          render();
          maybeRunAI();
          return;
        } else if (ownerIdx === pl.idx) {
          const lv = g.houses[idx] || 0;
          if (lv < 3) {
            g.phase = "tileAction";
            addLog(`🏗️ ${pl.icon}${pl.name} 回到自家【${t.name}】，可升級至 ${LEVEL_NAMES[lv + 1]}！`);
            render();
            maybeRunAI();
            return;
          } else {
            addLog(`🏆 ${pl.icon}${pl.name} 巡視滿級旗艦展館【${t.name}】！`);
          }
        } else {
          const rent = calcRent(idx);
          const owner = g.players[ownerIdx];
          pl.cash -= rent;
          owner.cash += rent;
          owner.rentEarned += rent;
          SFX.bad();
          const artNote = owner.role.id === "art" ? "（含美術視覺 +35）" : "";
          addLog(`💸 ${pl.icon}${pl.name} 踩到 ${owner.icon}${owner.name} 的【${t.name}】(${LEVEL_NAMES[g.houses[idx] || 0]})，支付 ${rent} DMD$${artNote}！`);
          checkBailout(pl);
        }
      } else if (t.type === "chance" || t.type === "fate") {
        const deckName = t.type === "chance" ? "機會" : "命運";
        drawEventCard(pl, deckName, false);
        return;
      } else if (t.type === "tax") {
        const fee = t.price || 150;
        pl.cash -= fee;
        SFX.bad();
        addLog(`🧾 ${pl.icon}${pl.name} 支付【${t.name}】 -${fee} DMD$。`);
        checkBailout(pl);
      } else if (t.type === "free") {
        pl.cash += 120;
        SFX.coin();
        addLog(`☕ ${pl.icon}${pl.name} 在【${t.name}】喝杯美式靈感大爆發，獲得 +120 DMD$！`);
      } else if (t.type === "gotojail") {
        pl.pos = 5;
        pl.inJail = true;
        g.inspectIdx = 5;
        SFX.bad();
        addLog(`💥 慘！${pl.icon}${pl.name} 觸發【算圖 99% 藍屏】，直奔當機救檔室！`);
      } else {
        addLog(`📍 ${pl.icon}${pl.name} 停留在【${t.name}】。`);
      }

      schedule(() => advanceTurn(), pl.isAI ? 550 : 350);
    }

    function drawEventCard(pl, deckName, isReroll) {
      const pool = preset.events.filter(e => e.deck === deckName);
      const list = pool.length ? pool : preset.events;
      let ev = list[Math.floor(Math.random() * list.length)];
      if (isReroll && g.pendingEvent && list.length > 1) {
        const alt = list.filter(x => x.title !== g.pendingEvent.title);
        ev = alt[Math.floor(Math.random() * alt.length)];
      }
      g.pendingEvent = { ...ev, deckName, canCtrlZ: (!isReroll && pl.role.id === "xr" && pl.charges > 0) };
      g.phase = "eventModal";
      render();
      if (pl.isAI) {
        schedule(() => {
          if (g.pendingEvent.canCtrlZ && g.pendingEvent.delta < 0) {
            triggerCtrlZ();
          } else {
            confirmEventCard();
          }
        }, 700);
      }
    }

    function triggerCtrlZ() {
      const pl = g.players[g.turn];
      if (!g.pendingEvent || !g.pendingEvent.canCtrlZ || pl.charges <= 0) return;
      pl.charges -= 1;
      SFX.upgrade();
      addLog(`🥽 ${pl.icon}${pl.name} 發動【Ctrl+Z 復原】作廢「${g.pendingEvent.title}」並重抽一張！（剩餘 ${pl.charges} 次）`);
      drawEventCard(pl, g.pendingEvent.deckName, true);
    }

    function confirmEventCard() {
      if (!g.pendingEvent) return;
      const pl = g.players[g.turn];
      const ev = g.pendingEvent;
      pl.cash += ev.delta;
      if (ev.delta >= 0) SFX.coin(); else SFX.bad();
      addLog(`🃏 ${pl.icon}${pl.name} 執行【${ev.deck}：${ev.title}】(${ev.delta >= 0 ? "+" : ""}${ev.delta} DMD$)`);
      checkBailout(pl);
      g.pendingEvent = null;
      advanceTurn();
    }

    // ==================== 買地／升級 ====================
    function doBuyOrUpgrade() {
      const pl = g.players[g.turn];
      const idx = pl.pos;
      const t = preset.tiles[idx];
      if (g.owners[idx] === undefined) {
        if (pl.cash < t.price) {
          window.showToast?.("⚠️ 創意點數不足，無法收購！");
          return;
        }
        pl.cash -= t.price;
        g.owners[idx] = pl.idx;
        g.houses[idx] = 0;
        SFX.coin();
        const setBonus = hasColorSet(pl.idx, t.group) ? " ✨ 達成同色系連鎖，空地租金×1.5！" : "";
        addLog(`✅ ${pl.icon}${pl.name} 以 ${t.price} DMD$ 收購【${t.name}】！${setBonus}`);
      } else if (g.owners[idx] === pl.idx) {
        const lv = g.houses[idx] || 0;
        const cost = upgradeCostFor(pl);
        if (lv >= 3 || pl.cash < cost) return;
        pl.cash -= cost;
        g.houses[idx] = lv + 1;
        SFX.upgrade();
        const disc = pl.role.id === "anim" ? "（動畫算圖師 8 折！）" : "";
        addLog(`🏗️ ${pl.icon}${pl.name} 花費 ${cost} DMD$${disc} 將【${t.name}】升級為 ${LEVEL_NAMES[lv + 1]}！`);
      }
      advanceTurn();
    }

    function doSkipTileAction() {
      const pl = g.players[g.turn];
      addLog(`⏭️ ${pl.icon}${pl.name} 保留現金，結束本回合。`);
      advanceTurn();
    }

    // ==================== 智慧 AI 決策 ====================
    function maybeRunAI() {
      if (mode !== "playing" || !g) return;
      const pl = g.players[g.turn];
      if (!pl || !pl.isAI) return;

      if (g.phase === "jailChoice") {
        schedule(() => (pl.cash >= 500 ? handleJailPay() : handleJailWait()), 550);
      } else if (g.phase === "ready") {
        schedule(() => doRollDice(), 550);
      } else if (g.phase === "pickDice") {
        schedule(() => {
          // 評分兩顆骰子落點（避開藍屏15/稅金18/對手高租，優先選空地或咖啡站10）
          const scoreLanding = (steps) => {
            const np = (pl.pos + steps) % 20;
            const tt = preset.tiles[np];
            let sc = (pl.pos + steps >= 20) ? 140 : 0;
            if (tt.type === "gotojail") sc -= 260;
            else if (tt.type === "tax") sc -= 120;
            else if (tt.type === "free") sc += 120;
            else if (tt.type === "prop") {
              const ow = g.owners[np];
              if (ow === undefined && pl.cash >= tt.price) sc += 110 + tt.price * 0.2;
              else if (ow === pl.idx && (g.houses[np] || 0) < 3) sc += 90;
              else if (ow !== undefined && ow !== pl.idx) sc -= calcRent(np) * 1.3;
            } else if (tt.type === "chance") sc += 60;
            return sc;
          };
          const [d1, d2] = g.dice;
          let bestDie = scoreLanding(d1) >= scoreLanding(d2) ? d1 : d2;
          // 若是企劃師 AI 且有技能，遇藍屏自動微調 ±1
          if (pl.role.id === "plan" && pl.charges > 0 && preset.tiles[(pl.pos + bestDie) % 20].type === "gotojail") {
            g.diceModifier = 1;
          }
          pickDieAndMove(bestDie);
        }, 650);
      } else if (g.phase === "tileAction") {
        schedule(() => {
          const t = preset.tiles[pl.pos];
          const isUnowned = g.owners[pl.pos] === undefined;
          const cost = isUnowned ? t.price : upgradeCostFor(pl);
          if (pl.cash - cost >= 180) doBuyOrUpgrade();
          else doSkipTileAction();
        }, 600);
      }
    }

    // ==================== 畫面渲染：開局大廳 ====================
    function renderLobby() {
      const seatCards = lobbyCfg.seats.map((seat, i) => {
        const role = ROLE_DEFS[seat.roleIdx];
        return `
          <div class="dmd-seat ${seat.active ? "" : "inactive"}" style="border-top:6px solid ${role.color};">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <strong>玩家席位 ${i + 1}</strong>
              <label style="font-size:0.8rem;font-weight:800;cursor:pointer;display:flex;align-items:center;gap:4px;">
                <input type="checkbox" data-seat-on="${i}" ${seat.active ? "checked" : ""} ${i < 2 ? "disabled" : ""} /> 啟用
              </label>
            </div>
            <div style="display:flex;gap:6px;margin-bottom:8px;">
              <select data-seat-ai="${i}" style="flex:1;">
                <option value="human" ${!seat.isAI ? "selected" : ""}>👤 真人操控</option>
                <option value="ai" ${seat.isAI ? "selected" : ""}>🤖 AI 電腦對手</option>
              </select>
              <select data-seat-role="${i}" style="flex:1.25;">
                ${ROLE_DEFS.map((r, ri) => `<option value="${ri}" ${ri === seat.roleIdx ? "selected" : ""}>${r.icon} ${r.name}</option>`).join("")}
              </select>
            </div>
            <input type="text" data-seat-name="${i}" value="${esc(seat.customName)}" placeholder="自訂玩家暱稱" style="margin-bottom:8px;" />
            <div style="font-size:0.78rem;background:var(--cream-soft);border:1.5px dashed var(--line);border-radius:8px;padding:6px 8px;line-height:1.45;">
              <span class="pill-tag" style="margin-bottom:4px;">${esc(role.badge)}</span><br/>
              ${esc(role.desc)}
            </div>
          </div>`;
      }).join("");

      mountEl.innerHTML = `
        <div class="card" style="margin-bottom:18px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:14px;margin-bottom:16px;">
            <div>
              <span class="eyebrow">PLAYABLE ONLINE EDITION · 數位多媒體設計系專屬</span>
              <h2 style="font-size:1.7rem;margin-bottom:4px;">🎬 《數媒畢製大富翁：算圖不當機》線上試玩版</h2>
              <p style="font-size:0.9rem;color:var(--muted);">支援 <strong>單人對戰 AI 電腦</strong> 或 <strong>2–4 人同機熱座</strong>！完整實裝雙骰擇一、四大數媒職務主動／被動技、3 階設備升級與 12 回合畢展總資產頒獎！</p>
            </div>
            <div class="btn-row">
              <button class="btn btn-sm" id="dmdSfxBtn">${SFX.isEnabled() ? "🔊 音效：開" : "🔇 音效：關"}</button>
              <button class="btn btn-yellow" id="dmdStartBtn" style="font-size:1rem;padding:12px 22px;">🚀 立即開局試玩！</button>
            </div>
          </div>

          <div class="card-yellow" style="margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
            <div><strong>⏱ 選擇對局節奏（固定回合制，絕不拖戲）：</strong></div>
            <div class="btn-row">
              ${[8, 12, 16].map(r => `<button class="btn btn-sm ${lobbyCfg.rounds === r ? "btn-primary" : ""}" data-rounds="${r}">${r === 8 ? "⚡ 快節奏 8 回合" : r === 12 ? "🎯 標準 12 回合" : "🔥 畢展延長 16 回合"}</button>`).join("")}
            </div>
          </div>

          <div class="dmd-lobby-grid">${seatCards}</div>
        </div>

        <div class="grid-3">
          <div class="card-flat">
            <span class="pill-tag">🎲 雙骰擇一</span>
            <h4 style="margin:6px 0 4px;">每步都有策略選擇</h4>
            <p style="font-size:0.84rem;color:var(--muted);">每回合擲出 2 顆骰子任選 1 顆前進，閃開「算圖 99% 藍屏」或精準搶下「新一代設計展主區」！</p>
          </div>
          <div class="card-flat">
            <span class="pill-tag green">🏗️ 3 階升級＋同色連鎖</span>
            <h4 style="margin:6px 0 4px;">繪圖板 ➜ 工作站 ➜ 旗艦展館</h4>
            <p style="font-size:0.84rem;color:var(--muted);">收齊同色系兩座實驗室空地租金 ×1.5，回到自家地段即可逐步升級設備，過路費飆升至 4.6 倍！</p>
          </div>
          <div class="card-flat">
            <span class="pill-tag purple">⚡ 四大職務真技能</span>
            <h4 style="margin:6px 0 4px;">主動 Ctrl+Z / 步數 ±1</h4>
            <p style="font-size:0.84rem;color:var(--muted);">XR 工程師抽到硬碟壞軌可發動 Ctrl+Z 重抽；企劃師可微調步數 ±1；動畫師升級 8 折；美術師收租 +35！</p>
          </div>
        </div>`;

      mountEl.querySelector("#dmdStartBtn").onclick = startGame;
      mountEl.querySelector("#dmdSfxBtn").onclick = () => { SFX.toggle(); renderLobby(); };
      mountEl.querySelectorAll("[data-rounds]").forEach(b => {
        b.onclick = () => { lobbyCfg.rounds = Number(b.dataset.rounds); renderLobby(); };
      });
      mountEl.querySelectorAll("[data-seat-on]").forEach(cb => {
        cb.onchange = () => { lobbyCfg.seats[Number(cb.dataset.seatOn)].active = cb.checked; renderLobby(); };
      });
      mountEl.querySelectorAll("[data-seat-ai]").forEach(sel => {
        sel.onchange = () => { lobbyCfg.seats[Number(sel.dataset.seatAi)].isAI = (sel.value === "ai"); };
      });
      mountEl.querySelectorAll("[data-seat-role]").forEach(sel => {
        sel.onchange = () => {
          const i = Number(sel.dataset.seatRole);
          const ri = Number(sel.value);
          lobbyCfg.seats[i].roleIdx = ri;
          lobbyCfg.seats[i].customName = ROLE_DEFS[ri].name;
          renderLobby();
        };
      });
      mountEl.querySelectorAll("[data-seat-name]").forEach(inp => {
        inp.oninput = () => { lobbyCfg.seats[Number(inp.dataset.seatName)].customName = inp.value; };
      });
    }

    // ==================== 畫面渲染：進行中遊戲 ====================
    function renderPlaying() {
      const curP = g.players[g.turn];
      const curTile = preset.tiles[curP.pos];

      // 1. 20 格圖板
      const tilesHtml = preset.tiles.map((t, i) => {
        const [r, c] = COORDS[i];
        const isCorner = [0, 5, 10, 15].includes(i);
        const col = GC[t.group] || "#56a8c7";
        const owIdx = g.owners[i];
        const owP = owIdx !== undefined ? g.players[owIdx] : null;
        const lv = g.houses[i] || 0;
        const pawnsHere = g.players.filter(pl => pl.pos === i);
        const isCurTile = (i === curP.pos);
        const isInsp = (i === g.inspectIdx);
        const setStar = (owIdx !== undefined && hasColorSet(owIdx, t.group)) ? "✨" : "";

        return `
          <div class="board-tile${isCorner ? " corner" : ""}${isCurTile ? " cur-active" : ""}${isInsp ? " selected" : ""}"
               data-gtile="${i}" style="grid-row:${r};grid-column:${c};">
            ${!isCorner ? `<div class="tile-bar" style="background:${col};color:#fff;">${setStar}${LEVEL_ICONS[lv]}</div>` : ""}
            ${owP ? `<span class="tile-owner-pip" style="background:${owP.color}" title="擁有者：${esc(owP.name)}"></span>` : ""}
            <div class="tile-body">
              <div class="tile-ico">${esc(t.icon)}</div>
              <div class="tile-name">${esc(t.name)}</div>
              ${t.price > 0 ? `<div class="tile-price">${owP ? `租 ${calcRent(i)}` : `${t.price}`}</div>` : ""}
            </div>
            <div class="tile-pawns">
              ${pawnsHere.map(pl => `<span class="pawn-dot${pl.idx === g.turn ? " active-pawn" : ""}" style="background:${pl.color}" title="${esc(pl.name)}">${esc(pl.icon)}</span>`).join("")}
            </div>
          </div>`;
      }).join("");

      // 2. 中央控制區
      let centerControls = "";
      if (curP.isAI && g.phase !== "eventModal") {
        centerControls = `<div class="dmd-ai-banner">🤖 ${esc(curP.icon)} ${esc(curP.name)} 思考行動中…</div>`;
      } else if (g.phase === "jailChoice") {
        centerControls = `
          <div class="dmd-action-box" style="background:#fdf2f0;border-color:var(--pink-dark);">
            <div style="font-weight:800;margin-bottom:6px;">💾 你目前在「當機救檔室」！請選擇：</div>
            <div class="btn-row" style="justify-content:center;">
              <button class="btn btn-sm btn-yellow" id="actJailPay">💸 付 100 DMD$ 救檔立即出發</button>
              <button class="btn btn-sm" id="actJailWait">⏸ 免費重做（暫停本回合）</button>
            </div>
          </div>`;
      } else if (g.phase === "ready") {
        centerControls = `
          <div class="btn-row" style="justify-content:center;">
            <button class="btn btn-primary" id="actRoll" style="padding:11px 24px;font-size:1rem;">🎲 ${esc(curP.icon)} ${esc(curP.name)} 擲雙骰！</button>
          </div>`;
      } else if (g.phase === "rolling") {
        centerControls = `
          <div class="dice-stage">
            <span class="dice-cube rolling">${g.dice[0]}</span>
            <span class="dice-cube rolling">${g.dice[1]}</span>
          </div>`;
      } else if (g.phase === "pickDice") {
        const [d1, d2] = g.dice;
        const m = g.diceModifier;
        const s1 = Math.max(1, d1 + m);
        const s2 = Math.max(1, d2 + m);
        const dest1 = preset.tiles[(curP.pos + s1) % 20];
        const dest2 = preset.tiles[(curP.pos + s2) % 20];
        const planSkillHtml = (curP.role.id === "plan" && curP.charges > 0) ? `
          <div style="margin-top:6px;display:flex;justify-content:center;gap:6px;align-items:center;flex-wrap:wrap;">
            <span style="font-size:0.75rem;font-weight:800;color:var(--teal);">🎮 企劃師主動技(剩${curP.charges})：</span>
            <button class="btn btn-sm ${m === -1 ? "btn-primary" : ""}" id="actModMinus">-1 步</button>
            <button class="btn btn-sm ${m === 1 ? "btn-primary" : ""}" id="actModPlus">+1 步</button>
          </div>` : "";
        centerControls = `
          <div class="dice-stage">
            <span class="dice-cube">${d1}</span>
            <span class="dice-cube">${d2}</span>
          </div>
          <div class="btn-row" style="justify-content:center;">
            <button class="btn btn-sm btn-yellow" data-pick-die="${d1}">走 ${s1} 步 ➜ ${esc(dest1.icon)}${esc(dest1.name)}</button>
            <button class="btn btn-sm btn-teal" data-pick-die="${d2}">走 ${s2} 步 ➜ ${esc(dest2.icon)}${esc(dest2.name)}</button>
          </div>
          ${planSkillHtml}`;
      } else if (g.phase === "tileAction") {
        const isUnowned = g.owners[curP.pos] === undefined;
        const lv = g.houses[curP.pos] || 0;
        const cost = isUnowned ? curTile.price : upgradeCostFor(curP);
        const canAfford = curP.cash >= cost;
        const label = isUnowned
          ? `🏷️ 收購【${curTile.name}】(${cost} DMD$)`
          : `🏗️ 升級至 ${LEVEL_NAMES[lv + 1]} (${cost} DMD$${curP.role.id === "anim" ? " · 8折" : ""})`;
        centerControls = `
          <div class="dmd-action-box">
            <div style="font-weight:800;font-size:0.86rem;margin-bottom:6px;">${esc(curTile.icon)} ${esc(curTile.name)}：${esc(curTile.desc)}</div>
            <div class="btn-row" style="justify-content:center;">
              <button class="btn btn-sm btn-green" id="actBuy" ${canAfford ? "" : "disabled"}>${esc(label)}</button>
              <button class="btn btn-sm" id="actSkip">略過保留現金</button>
            </div>
          </div>`;
      } else {
        centerControls = `<div class="dmd-ai-banner">👣 ${esc(curP.icon)} ${esc(curP.name)} 移動中…</div>`;
      }

      const centerHtml = `
        <div class="board-center" style="justify-content:space-between;">
          <div style="text-align:center;">
            <span class="pill-tag" style="margin-bottom:4px;">🎬 數媒畢製大富翁</span>
            <div class="bc-title">第 ${g.round} / ${g.maxRounds} 回合</div>
            <div class="bc-sub">輪到：<strong>${esc(curP.icon)} ${esc(curP.name)}</strong>（現金 ${curP.cash} DMD$）</div>
          </div>
          <div>${centerControls}</div>
          <div class="play-log">${g.log.slice(0, 8).map(l => `<div>${esc(l)}</div>`).join("")}</div>
        </div>`;

      // 3. 右側戰況儀表板 + 地格檢視
      const ranked = g.players.map(pl => ({ pl, nw: calcNetWorth(pl.idx) }));
      const hudHtml = ranked.map(({ pl, nw }) => {
        const ownedCnt = Object.values(g.owners).filter(v => v === pl.idx).length;
        const chargeTxt = pl.role.kind === "active" ? `主動技剩 ${pl.charges} 次` : pl.role.badge;
        return `
          <div class="dmd-hud-card ${pl.idx === g.turn ? "is-turn" : ""}" style="border-left:6px solid ${pl.color};">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong>${esc(pl.icon)} ${esc(pl.name)} ${pl.isAI ? "<small style='color:var(--muted)'>(AI)</small>" : ""} ${pl.inJail ? "💾" : ""}</strong>
              <span style="font-family:var(--font-mono);font-weight:800;color:var(--teal);">${pl.cash} DMD$</span>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:0.76rem;color:var(--muted);margin-top:3px;">
              <span>地段 ${ownedCnt} 處 ｜ 總資產 ${nw.total}</span>
              <span style="font-weight:700;color:var(--ink);">${esc(chargeTxt)}</span>
            </div>
          </div>`;
      }).join("");

      const inspT = preset.tiles[g.inspectIdx] || preset.tiles[0];
      const inspOw = g.owners[inspT.idx];
      const inspLv = g.houses[inspT.idx] || 0;
      const inspHtml = `
        <div class="card-flat" style="margin-top:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <strong>${esc(inspT.icon)} 第 ${inspT.idx} 格：${esc(inspT.name)}</strong>
            <span class="pill-tag">${inspOw !== undefined ? `地主：${esc(g.players[inspOw].name)} (${LEVEL_NAMES[inspLv]})` : (inspT.price ? `售價 ${inspT.price}` : "特殊格")}</span>
          </div>
          <p style="font-size:0.82rem;color:var(--muted);margin-bottom:6px;">${esc(inspT.desc)}</p>
          ${inspT.type === "prop" ? `
            <div style="font-size:0.76rem;font-family:var(--font-mono);background:var(--cream-soft);padding:6px 8px;border-radius:8px;border:1px dashed var(--line);">
              租金表：空地 ${inspT.rent} ｜ Lv.1 ${Math.round(inspT.rent * 2)} ｜ Lv.2 ${Math.round(inspT.rent * 3.2)} ｜ Lv.3 ${Math.round(inspT.rent * 4.6)}
            </div>` : ""}
        </div>`;

      // 4. 事件卡彈窗（若有）
      let modalHtml = "";
      if (g.phase === "eventModal" && g.pendingEvent) {
        const ev = g.pendingEvent;
        const isPos = ev.delta >= 0;
        modalHtml = `
          <div class="dmd-modal-backdrop">
            <div class="dmd-event-card ${ev.deck === "機會" ? "ev-chance" : "ev-fate"}">
              <div class="pill-tag" style="margin-bottom:8px;">🃏 數媒系【${esc(ev.deck)}卡】</div>
              <h3 style="font-size:1.35rem;margin-bottom:8px;">${esc(ev.title)}</h3>
              <p style="font-size:0.95rem;color:var(--muted);margin-bottom:12px;">${esc(ev.effect)}</p>
              <div style="font-family:var(--font-mono);font-size:1.35rem;font-weight:800;color:${isPos ? "var(--green-dark)" : "var(--pink-dark)"};margin-bottom:16px;">
                ${isPos ? `+${ev.delta}` : ev.delta} DMD$
              </div>
              <div class="btn-row" style="justify-content:center;">
                ${(!curP.isAI && ev.canCtrlZ) ? `<button class="btn btn-teal" id="actCtrlZ">↩️ 發動 XR 技能：Ctrl+Z 重抽！(剩${curP.charges})</button>` : ""}
                ${!curP.isAI ? `<button class="btn btn-primary" id="actConfirmEv">✅ 接受並繼續</button>` : `<span style="font-size:0.85rem;color:var(--muted);">🤖 AI 處理卡片中…</span>`}
              </div>
            </div>
          </div>`;
      }

      mountEl.innerHTML = `
        <div class="top-selector-bar" style="margin-bottom:14px;">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <strong>🎬 《數媒畢製大富翁：算圖不當機》</strong>
            <span class="pill-tag green">回合 ${g.round} / ${g.maxRounds}</span>
            <span class="pill-tag teal">雙骰擇一 · 角色主動技啟用中</span>
          </div>
          <div class="btn-row">
            <button class="btn btn-sm" id="btnPlaySfx">${SFX.isEnabled() ? "🔊 音效開" : "🔇 音效關"}</button>
            <button class="btn btn-sm btn-yellow" id="btnEarlyFinish">🏆 立即結算排名</button>
            <button class="btn btn-sm btn-pink" id="btnBackLobby">↺ 回開局設定</button>
          </div>
        </div>
        <div class="dmd-play-layout">
          <div class="monopoly-board dmd-full-board">${tilesHtml}${centerHtml}</div>
          <div>
            <div class="card" style="padding:16px;">
              <h3 style="font-size:1.04rem;margin-bottom:10px;">📊 玩家資產與技能儀表板</h3>
              <div style="display:flex;flex-direction:column;gap:8px;">${hudHtml}</div>
              ${inspHtml}
            </div>
          </div>
        </div>
        ${modalHtml}`;

      // 綁定互動事件
      mountEl.querySelector("#btnPlaySfx").onclick = () => { SFX.toggle(); render(); };
      mountEl.querySelector("#btnBackLobby").onclick = () => { clearAllTimers(); mode = "lobby"; render(); };
      mountEl.querySelector("#btnEarlyFinish").onclick = () => { clearAllTimers(); g.phase = "ended"; mode = "gameover"; SFX.win(); render(); };

      mountEl.querySelectorAll("[data-gtile]").forEach(el => {
        el.onclick = () => { g.inspectIdx = Number(el.dataset.gtile); render(); };
      });
      const bRoll = mountEl.querySelector("#actRoll");
      if (bRoll) bRoll.onclick = doRollDice;
      const bJPay = mountEl.querySelector("#actJailPay");
      if (bJPay) bJPay.onclick = handleJailPay;
      const bJWait = mountEl.querySelector("#actJailWait");
      if (bJWait) bJWait.onclick = handleJailWait;
      const bMinus = mountEl.querySelector("#actModMinus");
      if (bMinus) bMinus.onclick = () => togglePlanMod(-1);
      const bPlus = mountEl.querySelector("#actModPlus");
      if (bPlus) bPlus.onclick = () => togglePlanMod(1);
      mountEl.querySelectorAll("[data-pick-die]").forEach(b => {
        b.onclick = () => pickDieAndMove(Number(b.dataset.pickDie));
      });
      const bBuy = mountEl.querySelector("#actBuy");
      if (bBuy) bBuy.onclick = doBuyOrUpgrade;
      const bSkip = mountEl.querySelector("#actSkip");
      if (bSkip) bSkip.onclick = doSkipTileAction;
      const bCtrlZ = mountEl.querySelector("#actCtrlZ");
      if (bCtrlZ) bCtrlZ.onclick = triggerCtrlZ;
      const bConfEv = mountEl.querySelector("#actConfirmEv");
      if (bConfEv) bConfEv.onclick = confirmEventCard;
    }

    // ==================== 畫面渲染：畢展頒獎結算 ====================
    function renderGameOver() {
      const boardRank = g.players
        .map(pl => ({ pl, nw: calcNetWorth(pl.idx), owned: Object.values(g.owners).filter(v => v === pl.idx).length }))
        .sort((a, b) => b.nw.total - a.nw.total);
      const champ = boardRank[0];
      const medals = ["🥇", "🥈", "🥉", "🎖️"];

      mountEl.innerHTML = `
        <div class="card" style="text-align:center;max-width:860px;margin:0 auto;">
          <span class="eyebrow">GRADUATION SHOW AWARDS · 畢展總資產結算</span>
          <h2 style="font-size:2rem;margin:6px 0;">🏆 恭喜 ${esc(champ.pl.icon)} ${esc(champ.pl.name)} 榮獲「金點畢製大獎」！</h2>
          <p style="color:var(--muted);margin-bottom:20px;">最終總資產高達 <strong style="color:var(--teal);font-family:var(--font-mono);font-size:1.2rem;">${champ.nw.total} DMD$</strong>（現金 ${champ.nw.cash} ＋ 實驗室地產 ${champ.nw.propVal} ＋ 升級設備 ${champ.nw.bldVal}）</p>

          <div style="display:flex;flex-direction:column;gap:10px;text-align:left;margin-bottom:22px;">
            ${boardRank.map((r, i) => `
              <div class="card-flat" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;border-left:8px solid ${r.pl.color};background:${i === 0 ? "var(--yellow-soft)" : "var(--cream)"};">
                <div>
                  <strong style="font-size:1.1rem;">${medals[i] || ""} 第 ${i + 1} 名：${esc(r.pl.icon)} ${esc(r.pl.name)}</strong>
                  <div style="font-size:0.82rem;color:var(--muted);">持有 ${r.owned} 座實驗室 ｜ 累計收租 ${r.pl.rentEarned} DMD$ ｜ 系友贊助 ${r.pl.bailouts} 次</div>
                </div>
                <div style="text-align:right;font-family:var(--font-mono);">
                  <div style="font-size:1.25rem;font-weight:800;color:var(--ink);">${r.nw.total} DMD$</div>
                  <div style="font-size:0.76rem;color:var(--muted);">現金 ${r.nw.cash} / 地產 ${r.nw.propVal} / 設備 ${r.nw.bldVal}</div>
                </div>
              </div>`).join("")}
          </div>

          <div class="btn-row" style="justify-content:center;">
            <button class="btn btn-yellow" id="btnReplaySame">🔁 原班人馬再戰一局</button>
            <button class="btn btn-primary" id="btnReturnLobby">⚙️ 回大廳調整角色與回合數</button>
          </div>
        </div>`;

      mountEl.querySelector("#btnReplaySame").onclick = startGame;
      mountEl.querySelector("#btnReturnLobby").onclick = () => { mode = "lobby"; render(); };
    }

    function render() {
      if (mode === "lobby") renderLobby();
      else if (mode === "gameover") renderGameOver();
      else renderPlaying();
    }

    render();
    return { destroy: clearAllTimers };
  }

  return { mount };
})();
