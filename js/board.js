/* ==========================================================================
   board.js — 20 格互動式大富翁環狀圖板引擎（支援即時編輯＋雙骰擇一試玩）
   ========================================================================== */

window.MonopolyBoard = (() => {
  // 20 格在 6×6 外框的 (row, col) 1-based 座標（順時針：右下起點 → 左下 → 左上 → 右上）
  const COORDS = [
    [6, 6], [6, 5], [6, 4], [6, 3], [6, 2], [6, 1],
    [5, 1], [4, 1], [3, 1], [2, 1], [1, 1],
    [1, 2], [1, 3], [1, 4], [1, 5], [1, 6],
    [2, 6], [3, 6], [4, 6], [5, 6]
  ];

  function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));
  }

  /**
   * 建立一個獨立的互動式大富翁圖板實例
   * @param {HTMLElement} mountEl
   * @param {Object} projectData  (name, currencyUnit, startCash, passGoReward, houseCostBase, characters, tiles, events)
   * @param {Object} opts { editable: boolean, onSelectTile: fn(idx), selectedTileIdx: number }
   */
  function mount(mountEl, projectData, opts = {}) {
    const editable = !!opts.editable;
    let selectedIdx = typeof opts.selectedTileIdx === "number" ? opts.selectedTileIdx : 1;

    // 試玩狀態
    const state = {
      round: 1,
      maxRounds: 12,
      turn: 0,
      pendingDice: null, // [d1, d2] 雙骰擇一
      owners: {},        // tileIdx -> playerIdx
      houses: {},        // tileIdx -> 0..3
      players: [],
      log: []
    };

    function resetGame() {
      const chars = (projectData.characters && projectData.characters.length >= 2)
        ? projectData.characters.slice(0, 4)
        : [
            { name: "玩家 1", icon: "🎲", color: "#25708a" },
            { name: "玩家 2", icon: "⭐", color: "#d6514b" }
          ];
      state.round = 1;
      state.turn = 0;
      state.pendingDice = null;
      state.owners = {};
      state.houses = {};
      state.players = chars.map((c, i) => ({
        idx: i,
        name: c.name || `玩家${i + 1}`,
        icon: c.icon || "🎲",
        color: c.color || ["#25708a", "#d6514b", "#e88d3a", "#3e9668"][i % 4],
        pos: 0,
        cash: Number(projectData.startCash) || 1500,
        skipNext: false
      }));
      state.log = [`🎲 遊戲開始！共 ${state.players.length} 位玩家，採用「雙骰擇一」現代改良規則。`];
      render();
    }

    function addLog(msg) {
      state.log.unshift(msg);
      if (state.log.length > 18) state.log.pop();
    }

    function rollDice() {
      const p = state.players[state.turn];
      if (p.skipNext) {
        p.skipNext = false;
        addLog(`⏸️ ${p.icon}${p.name} 本回合解除暫停，準備下回合出發！`);
        nextTurn();
        render();
        return;
      }
      const d1 = 1 + Math.floor(Math.random() * 6);
      const d2 = 1 + Math.floor(Math.random() * 6);
      state.pendingDice = [d1, d2];
      render();
    }

    function moveWithDie(steps) {
      if (!state.pendingDice) return;
      const p = state.players[state.turn];
      const unit = projectData.currencyUnit || "CP";
      const passReward = Number(projectData.passGoReward) || 300;
      const oldPos = p.pos;
      const newPos = (oldPos + steps) % 20;
      state.pendingDice = null;

      if (oldPos + steps >= 20) {
        p.cash += passReward;
        addLog(`🚩 ${p.icon}${p.name} 經過起點，領取 +${passReward} ${unit}！`);
      }
      p.pos = newPos;
      const tile = projectData.tiles[newPos];
      selectedIdx = newPos;
      if (opts.onSelectTile) opts.onSelectTile(newPos);

      // 處理落點效果
      if (tile.type === "prop") {
        const owner = state.owners[newPos];
        if (owner === undefined) {
          addLog(`📍 ${p.icon}${p.name} 走到【${tile.name}】（空地，售價 ${tile.price} ${unit}），可點擊中央「買下」或結束回合。`);
          render(true); // 等待買地決策
          return;
        } else if (owner === p.idx) {
          addLog(`🏠 ${p.icon}${p.name} 回到自家【${tile.name}】，可選擇花 ${projectData.houseCostBase || 150} ${unit} 升級建築！`);
          render(true);
          return;
        } else {
          const lv = state.houses[newPos] || 0;
          const mult = lv === 0 ? 1 : lv === 1 ? 2 : lv === 2 ? 3.2 : 4.5;
          const rent = Math.round((Number(tile.rent) || 50) * mult);
          const ownerP = state.players[owner];
          p.cash -= rent;
          ownerP.cash += rent;
          addLog(`💸 ${p.icon}${p.name} 踩到 ${ownerP.icon}${ownerP.name} 的【${tile.name}】(Lv.${lv})，支付過路費 ${rent} ${unit}！`);
          checkBailout(p);
        }
      } else if (tile.type === "chance" || tile.type === "fate") {
        const deckName = tile.type === "chance" ? "機會" : "命運";
        const pool = (projectData.events || []).filter(e => e.deck === deckName);
        const list = pool.length ? pool : (projectData.events || []);
        if (list.length) {
          const ev = list[Math.floor(Math.random() * list.length)];
          const delta = Number(ev.delta) || 0;
          p.cash += delta;
          addLog(`🃏 ${p.icon}${p.name} 抽到【${deckName}：${ev.title}】${ev.effect}`);
          checkBailout(p);
        }
      } else if (tile.type === "tax") {
        const fee = Number(tile.price) || 150;
        p.cash -= fee;
        addLog(`🧾 ${p.icon}${p.name} 踩到【${tile.name}】，繳交 ${fee} ${unit}。`);
        checkBailout(p);
      } else if (tile.type === "free") {
        p.cash += 100;
        addLog(`🎉 ${p.icon}${p.name} 踩到【${tile.name}】休息回血，額外獲得 +100 ${unit}！`);
      } else if (tile.type === "gotojail") {
        p.pos = 5;
        p.skipNext = true;
        addLog(`🚨 ${p.icon}${p.name} 觸發【${tile.name}】！移至第 5 格並暫停下回合。`);
      } else {
        addLog(`📍 ${p.icon}${p.name} 停留在【${tile.name}】。`);
      }

      nextTurn();
      render();
    }

    function checkBailout(p) {
      if (p.cash <= 0) {
        const unit = projectData.currencyUnit || "CP";
        p.cash += 400;
        addLog(`🛟 無淘汰紓困！${p.icon}${p.name} 獲得緊急補助 +400 ${unit} 繼續遊玩！`);
      }
    }

    function buyOrUpgradeCurrent() {
      const p = state.players[state.turn];
      const idx = p.pos;
      const tile = projectData.tiles[idx];
      const unit = projectData.currencyUnit || "CP";
      if (!tile || tile.type !== "prop") return;

      if (state.owners[idx] === undefined) {
        const price = Number(tile.price) || 150;
        if (p.cash < price) {
          addLog(`⚠️ ${p.icon}${p.name} 資金不足，無法購買【${tile.name}】！`);
        } else {
          p.cash -= price;
          state.owners[idx] = p.idx;
          state.houses[idx] = 0;
          addLog(`✅ ${p.icon}${p.name} 以 ${price} ${unit} 買下【${tile.name}】！`);
        }
      } else if (state.owners[idx] === p.idx) {
        const cost = Number(projectData.houseCostBase) || 150;
        const lv = state.houses[idx] || 0;
        if (lv >= 3) {
          addLog(`🏰 【${tile.name}】已達最高等級 Lv.3 旗艦旅館！`);
        } else if (p.cash < cost) {
          addLog(`⚠️ 資金不足（升級需要 ${cost} ${unit}）。`);
        } else {
          p.cash -= cost;
          state.houses[idx] = lv + 1;
          addLog(`🏗️ ${p.icon}${p.name} 升級【${tile.name}】至 Lv.${lv + 1}！`);
        }
      }
      nextTurn();
      render();
    }

    function nextTurn() {
      state.turn = (state.turn + 1) % state.players.length;
      if (state.turn === 0) state.round += 1;
    }

    function render(awaitAction = false) {
      const GC = window.STUDIO_DATA.GROUP_COLORS;
      const unit = projectData.currencyUnit || "CP";
      const curP = state.players[state.turn];
      const curTile = projectData.tiles[curP.pos];

      let tilesHtml = "";
      projectData.tiles.forEach((t, i) => {
        const [r, c] = COORDS[i];
        const isCorner = [0, 5, 10, 15].includes(i);
        const col = GC[t.group] || "#56a8c7";
        const ownerIdx = state.owners[i];
        const ownerP = ownerIdx !== undefined ? state.players[ownerIdx] : null;
        const lv = state.houses[i] || 0;
        const pawnsHere = state.players.filter(pl => pl.pos === i);
        const selCls = (editable && i === selectedIdx) ? " selected" : "";

        const houseIcons = lv === 0 ? "" : (lv === 3 ? "🏰" : "🏠".repeat(lv));

        tilesHtml += `
          <div class="board-tile${isCorner ? " corner" : ""}${selCls}"
               data-tidx="${i}" style="grid-row:${r};grid-column:${c};"
               title="${esc(t.name)}：${esc(t.desc)}">
            ${!isCorner ? `<div class="tile-bar" style="background:${col};color:#fff;">${houseIcons}</div>` : ""}
            ${ownerP ? `<span class="tile-owner-pip" style="background:${ownerP.color}" title="地主：${esc(ownerP.name)}"></span>` : ""}
            <div class="tile-body">
              <div class="tile-ico">${esc(t.icon || "📍")}</div>
              <div class="tile-name">${esc(t.name)}</div>
              ${t.price > 0 ? `<div class="tile-price">${t.price} ${esc(unit)}</div>` : ""}
            </div>
            <div class="tile-pawns">
              ${pawnsHere.map(pl => `<span class="pawn-dot" style="background:${pl.color}" title="${esc(pl.name)}">${esc(pl.icon)}</span>`).join("")}
            </div>
          </div>`;
      });

      // 中央互動面板
      let actionHtml = "";
      if (state.pendingDice) {
        const [d1, d2] = state.pendingDice;
        actionHtml = `
          <div class="dice-stage">
            <span class="dice-cube">${d1}</span>
            <span class="dice-cube">${d2}</span>
          </div>
          <div class="btn-row" style="justify-content:center;">
            <button class="btn btn-sm btn-yellow" data-pick="${d1}">選走 ${d1} 步</button>
            <button class="btn btn-sm btn-teal" data-pick="${d2}">選走 ${d2} 步</button>
          </div>`;
      } else if (awaitAction && curTile && curTile.type === "prop") {
        const isOwn = state.owners[curP.pos] === curP.idx;
        const btnTxt = isOwn
          ? `🏗️ 升級建築 (${projectData.houseCostBase || 150} ${unit})`
          : `🏷️ 買下【${curTile.name}】(${curTile.price} ${unit})`;
        actionHtml = `
          <div class="btn-row" style="justify-content:center;">
            <button class="btn btn-sm btn-green" data-act="buy">${esc(btnTxt)}</button>
            <button class="btn btn-sm" data-act="pass">略過換下一位</button>
          </div>`;
      } else {
        actionHtml = `
          <div class="btn-row" style="justify-content:center;">
            <button class="btn btn-sm btn-primary" data-act="roll">🎲 ${esc(curP.icon)} ${esc(curP.name)} 擲雙骰</button>
            <button class="btn btn-sm" data-act="reset">↺ 重新開局</button>
          </div>`;
      }

      const playersHtml = state.players.map((pl, idx) => `
        <div class="p-chip${idx === state.turn ? " turn" : ""}">
          <span><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${pl.color};margin-right:4px;"></span>${esc(pl.icon)} ${esc(pl.name)}</span>
          <span style="font-family:var(--font-mono);font-weight:800;">${pl.cash}</span>
        </div>`).join("");

      const centerHtml = `
        <div class="board-center">
          <div>
            <div class="bc-title">${esc(projectData.name)}</div>
            <div class="bc-sub">第 ${Math.min(state.round, state.maxRounds)} / ${state.maxRounds} 回合 · 雙骰擇一試玩模式${editable ? "（點擊任一格可編輯）" : ""}</div>
          </div>
          <div class="player-strip">${playersHtml}</div>
          ${actionHtml}
          <div class="play-log">${state.log.map(l => `<div>${esc(l)}</div>`).join("")}</div>
        </div>`;

      mountEl.innerHTML = `<div class="monopoly-board">${tilesHtml}${centerHtml}</div>`;

      // 綁定事件
      mountEl.querySelectorAll(".board-tile").forEach(el => {
        el.addEventListener("click", () => {
          const i = Number(el.dataset.tidx);
          selectedIdx = i;
          if (opts.onSelectTile) opts.onSelectTile(i);
          if (editable) {
            mountEl.querySelectorAll(".board-tile").forEach(t => t.classList.toggle("selected", Number(t.dataset.tidx) === i));
          }
        });
      });

      const rollBtn = mountEl.querySelector('[data-act="roll"]');
      if (rollBtn) rollBtn.addEventListener("click", rollDice);
      const resetBtn = mountEl.querySelector('[data-act="reset"]');
      if (resetBtn) resetBtn.addEventListener("click", resetGame);
      const buyBtn = mountEl.querySelector('[data-act="buy"]');
      if (buyBtn) buyBtn.addEventListener("click", buyOrUpgradeCurrent);
      const passBtn = mountEl.querySelector('[data-act="pass"]');
      if (passBtn) passBtn.addEventListener("click", () => { nextTurn(); render(); });
      mountEl.querySelectorAll("[data-pick]").forEach(b => {
        b.addEventListener("click", () => moveWithDie(Number(b.dataset.pick)));
      });
    }

    resetGame();
    return {
      refresh(newSelectedIdx) {
        if (typeof newSelectedIdx === "number") selectedIdx = newSelectedIdx;
        render();
      }
    };
  }

  return { mount, COORDS };
})();
