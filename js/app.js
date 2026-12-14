/* ==========================================================================
   app.js — 主題大富翁設計研究室 主控制器（路由、狀態儲存、四視圖渲染）
   ========================================================================== */

(() => {
  const { THEME_PRESETS, CHAPTERS, REVIEW_CHECKLIST, GROUP_COLORS } = window.STUDIO_DATA;
  const STORAGE_KEY = "monopoly_design_studio_v1";

  function deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));
  }

  // Toast 通知
  let toastTimer = null;
  window.showToast = (msg) => {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  };

  // 全域狀態
  function defaultAppState() {
    return {
      project: deepClone(THEME_PRESETS.dmd),
      learnTheme: "dmd",
      learnChId: CHAPTERS[0].id,
      homeDemoTheme: "dmd",
      wsTab: "plan",
      selectedTileIdx: 1,
      quizSolved: {},    // chId -> true
      checklist: {}      // checkId -> true
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultAppState();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultAppState(), parsed);
    } catch {
      return defaultAppState();
    }
  }

  let appState = loadState();
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(appState)); } catch {}
    updateWsProgress();
  }

  let activeDmdGame = null;

  // ==================== 路由切換 ====================
  function navigate(view, sub) {
    if (view !== "play" && activeDmdGame) {
      activeDmdGame.destroy?.();
      activeDmdGame = null;
    }
    document.querySelectorAll(".view-section").forEach(sec => sec.classList.remove("active"));
    const target = document.getElementById(`view-${view}`) || document.getElementById("view-home");
    target.classList.add("active");

    document.querySelectorAll(".site-nav .nav-link").forEach(a => {
      a.classList.toggle("active", a.dataset.nav === view);
    });

    if (view === "play") {
      activeDmdGame = window.DmdPlayableGame.mount(document.getElementById("dmdPlayMount"));
      location.hash = "#play";
    } else if (view === "learn") {
      if (sub && CHAPTERS.some(c => c.id === sub)) appState.learnChId = sub;
      renderLearn();
      location.hash = `#learn/${appState.learnChId}`;
    } else if (view === "workshop") {
      if (sub && ["plan", "board", "cards", "prompts"].includes(sub)) appState.wsTab = sub;
      renderWorkshop();
      location.hash = `#workshop/${appState.wsTab}`;
    } else if (view === "review") {
      renderReview();
      location.hash = "#review";
    } else {
      renderHome();
      location.hash = "#home";
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function initHashRoute() {
    const h = (location.hash || "#home").replace(/^#/, "");
    const [view, sub] = h.split("/");
    if (["home", "play", "learn", "workshop", "review"].includes(view)) {
      navigate(view, sub);
    } else {
      navigate("home");
    }
  }

  // ==================== 視圖一：首頁 ====================
  function renderHome() {
    // 三套完整範本卡片
    const pGrid = document.getElementById("homePresetGrid");
    pGrid.innerHTML = Object.values(THEME_PRESETS).map(pr => `
      <div class="example-card">
        <div class="ex-stripe" style="background:${pr.accent};"></div>
        <div class="ex-head">
          <span class="pill-tag" style="background:${pr.accent}22;color:${pr.accent};border-color:${pr.accent};">${esc(pr.badge)}</span>
          <span style="font-family:var(--font-mono);font-size:0.75rem;font-weight:800;color:var(--muted);">20 格 · 4 角色</span>
        </div>
        <h3 style="font-size:1.15rem;margin-top:2px;">${esc(pr.name)}</h3>
        <p class="ex-meta">${esc(pr.tagline)}</p>
        <div class="ex-tags">
          <span class="pill-tag green">💰 ${esc(pr.currency)}</span>
          <span class="pill-tag teal">🃏 ${pr.events.length} 張事件卡</span>
          <span class="pill-tag purple">🤖 ${pr.aiPrompts.length} 組 3D 提示詞</span>
        </div>
        <div class="btn-row" style="margin-top:8px;">
          ${pr.id === "dmd" ? `<button class="btn btn-sm btn-primary" data-play-dmd="1">🎮 完整線上試玩</button>` : ""}
          <button class="btn btn-sm" data-read-preset="${pr.id}">📖 對照學習</button>
          <button class="btn btn-sm btn-yellow" data-load-preset="${pr.id}">📥 載入工作坊改寫</button>
        </div>
      </div>`).join("");

    pGrid.querySelectorAll("[data-play-dmd]").forEach(b => {
      b.addEventListener("click", () => navigate("play"));
    });

    pGrid.querySelectorAll("[data-read-preset]").forEach(b => {
      b.addEventListener("click", () => {
        appState.learnTheme = b.dataset.readPreset;
        saveState();
        navigate("learn", "theme");
      });
    });
    pGrid.querySelectorAll("[data-load-preset]").forEach(b => {
      b.addEventListener("click", () => openLoadPresetModal(b.dataset.loadPreset));
    });

    // 8 章節總覽網格
    const cGrid = document.getElementById("homeChapterGrid");
    cGrid.innerHTML = CHAPTERS.map(ch => `
      <div class="ch-card" data-goto-ch="${ch.id}">
        <span class="ch-num">MODULE ${ch.num} ${appState.quizSolved[ch.id] ? "✅" : ""}</span>
        <h3>${esc(ch.title)}</h3>
        <p>${esc(ch.short)}</p>
      </div>`).join("");
    cGrid.querySelectorAll("[data-goto-ch]").forEach(card => {
      card.addEventListener("click", () => navigate("learn", card.dataset.gotoCh));
    });

    // 首頁迷你互動試玩圖板
    const demoBtns = document.getElementById("homeDemoThemeBtns");
    demoBtns.innerHTML = Object.values(THEME_PRESETS).map(pr => `
      <button class="btn btn-sm ${appState.homeDemoTheme === pr.id ? "btn-yellow" : ""}" data-demo-theme="${pr.id}">
        ${esc(pr.badge)}：${esc(pr.name)}
      </button>`).join("");

    demoBtns.querySelectorAll("[data-demo-theme]").forEach(btn => {
      btn.addEventListener("click", () => {
        appState.homeDemoTheme = btn.dataset.demoTheme;
        renderHomeDemoBoard();
        demoBtns.querySelectorAll("[data-demo-theme]").forEach(b => {
          b.classList.toggle("btn-yellow", b.dataset.demoTheme === appState.homeDemoTheme);
        });
      });
    });

    renderHomeDemoBoard();
  }

  function renderHomeDemoBoard() {
    const preset = THEME_PRESETS[appState.homeDemoTheme] || THEME_PRESETS.campus;
    const mount = document.getElementById("homeMiniBoardMount");
    window.MonopolyBoard.mount(mount, deepClone(preset), { editable: false });
  }

  // ==================== 視圖二：逐章學習 ====================
  function renderLearn() {
    // Theme selector
    const sel = document.getElementById("learnThemeSelect");
    sel.innerHTML = Object.values(THEME_PRESETS).map(pr =>
      `<option value="${pr.id}" ${pr.id === appState.learnTheme ? "selected" : ""}>${esc(pr.badge)} — ${esc(pr.name)}</option>`
    ).join("");
    sel.onchange = () => {
      appState.learnTheme = sel.value;
      saveState();
      renderLearn();
    };

    const solvedCount = Object.keys(appState.quizSolved).filter(k => appState.quizSolved[k]).length;
    document.getElementById("learnQuizBadge").textContent = `小測驗完成：${solvedCount} / ${CHAPTERS.length} 章`;

    // Sidebar
    const sb = document.getElementById("learnSidebar");
    sb.innerHTML = CHAPTERS.map(ch => `
      <button class="side-btn ${ch.id === appState.learnChId ? "active" : ""}" data-ch="${ch.id}">
        <span><span class="side-dot">${ch.num}</span> ${esc(ch.title)}</span>
        <span>${appState.quizSolved[ch.id] ? "✅" : ""}</span>
      </button>`).join("");
    sb.querySelectorAll("[data-ch]").forEach(b => {
      b.addEventListener("click", () => {
        appState.learnChId = b.dataset.ch;
        saveState();
        location.hash = `#learn/${appState.learnChId}`;
        renderLearn();
      });
    });

    // Main content
    const chIdx = CHAPTERS.findIndex(c => c.id === appState.learnChId);
    const ch = CHAPTERS[chIdx >= 0 ? chIdx : 0];
    const preset = THEME_PRESETS[appState.learnTheme] || THEME_PRESETS.campus;
    const main = document.getElementById("learnMain");

    // 該主題對應該章節的實例預覽
    let themePreviewHtml = "";
    if (ch.id === "theme") {
      themePreviewHtml = `
        <div class="card-yellow" style="margin:14px 0;">
          <strong>🔎 範例對照｜${esc(preset.badge)} ${esc(preset.name)}</strong>
          <p style="font-size:0.88rem;margin-top:6px;"><strong>一句話定位：</strong>${esc(preset.tagline)}</p>
          <p style="font-size:0.88rem;margin-top:4px;"><strong>貨幣與經濟：</strong>${esc(preset.currency)}（${esc(preset.currencyUnit)}），起始 ${preset.startCash}，過起點 +${preset.passGoReward}</p>
          <p style="font-size:0.88rem;margin-top:4px;"><strong>勝利結算：</strong>${esc(preset.winCondition)}</p>
        </div>`;
    } else if (ch.id === "mechanics") {
      themePreviewHtml = `
        <div class="card-yellow" style="margin:14px 0;">
          <strong>🔎 範例對照｜${esc(preset.name)} 的 4 位非對稱角色技能</strong>
          <div class="grid-2" style="gap:8px;margin-top:8px;">
            ${preset.characters.map(c => `<div style="background:#fff;border:1.5px solid var(--ink);border-radius:10px;padding:8px 10px;font-size:0.84rem;"><strong>${esc(c.icon)} ${esc(c.name)}</strong><br/><span style="color:var(--muted);">${esc(c.skill)}</span></div>`).join("")}
          </div>
        </div>`;
    } else if (ch.id === "board") {
      themePreviewHtml = `
        <div class="card-yellow" style="margin:14px 0;">
          <strong>🔎 範例對照｜${esc(preset.name)} 20 格關鍵地段節錄</strong>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">
            ${preset.tiles.map(t => `<span class="pill-tag" style="background:#fff;">${t.idx}. ${esc(t.icon)}${esc(t.name)}${t.price ? ` (${t.price})` : ""}</span>`).join("")}
          </div>
        </div>`;
    } else if (ch.id === "events") {
      themePreviewHtml = `
        <div class="card-yellow" style="margin:14px 0;">
          <strong>🔎 範例對照｜${esc(preset.name)} 精選機會／命運卡</strong>
          <div class="grid-2" style="gap:8px;margin-top:8px;">
            ${preset.events.slice(0, 4).map(e => `<div style="background:#fff;border:1.5px solid var(--ink);border-radius:10px;padding:8px 10px;font-size:0.84rem;"><strong>【${esc(e.deck)}】${esc(e.title)}</strong><br/><span style="color:var(--muted);">${esc(e.effect)}</span></div>`).join("")}
          </div>
        </div>`;
    } else if (ch.id === "ai-prompts") {
      const sample = preset.aiPrompts[0];
      themePreviewHtml = `
        <div class="card-yellow" style="margin:14px 0;">
          <strong>🔎 範例對照｜${esc(preset.name)} 專屬 3D 提示詞（${esc(sample.piece)}）</strong>
          <div class="prompt-output" style="margin-top:8px;font-size:0.8rem;">
            <span class="prompt-label pos">PROMPT:</span>${esc(sample.prompt)}
          </div>
        </div>`;
    }

    const mediaVideoHtml = (ch.media || ch.video) ? `
      <div class="${ch.media && ch.video ? "grid-2" : ""}" style="margin:16px 0;">
        ${ch.media ? `
          <div class="media-card">
            <img src="${ch.media.img}" alt="${esc(ch.media.cap)}" />
            <div class="media-cap">📷 ${esc(ch.media.cap)}</div>
          </div>` : ""}
        ${ch.video ? `
          <div class="yt-box" data-ytid="${ch.video.id}">
            <div class="yt-thumb" onclick="window.playLearnYT(this, '${ch.video.id}')">
              <img src="https://i.ytimg.com/vi/${ch.video.id}/hqdefault.jpg" alt="${esc(ch.video.title)}" />
              <div class="yt-play">▶</div>
            </div>
            <div class="yt-info">
              <h4>🎬 ${esc(ch.video.title)}</h4>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <span style="font-size:0.78rem;color:var(--muted);">📺 ${esc(ch.video.ch)}</span>
                <a class="btn btn-sm" href="https://www.youtube.com/watch?v=${ch.video.id}" target="_blank" rel="noopener">YouTube 開啟 ↗</a>
              </div>
            </div>
          </div>` : ""}
      </div>` : "";

    const prevCh = CHAPTERS[chIdx - 1];
    const nextCh = CHAPTERS[chIdx + 1];

    main.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:6px;">
        <span class="pill-tag teal">MODULE ${ch.num} / 08</span>
        <button class="btn btn-sm btn-yellow" id="btnJumpWs">✍️ 去工作坊實作這章</button>
      </div>
      <h2 style="font-size:1.5rem;margin-bottom:6px;">${esc(ch.title)}</h2>
      <p style="color:var(--muted);margin-bottom:12px;">${esc(ch.summary)}</p>

      <div class="formula-banner"><strong>${esc(ch.formula)}</strong></div>

      <ul style="padding-left:20px;margin:12px 0;font-size:0.93rem;">
        ${ch.principles.map(p => `<li style="margin-bottom:6px;">${esc(p)}</li>`).join("")}
      </ul>

      <div class="ng-ok-grid">
        <div class="box-ng"><h4>❌ NG 常見寫法（容易踩雷）</h4><p style="font-size:0.86rem;">${esc(ch.ng)}</p></div>
        <div class="box-ok"><h4>✅ OK 專業改寫（好做又好玩）</h4><p style="font-size:0.86rem;">${esc(ch.ok)}</p></div>
      </div>

      ${themePreviewHtml}
      ${mediaVideoHtml}
      <div id="learnInteractiveMount"></div>

      <div class="quiz-box">
        <div style="font-weight:800;font-size:0.95rem;">🧠 隨堂理解小測驗</div>
        <p style="font-size:0.9rem;margin-top:4px;">${esc(ch.quiz.q)}</p>
        <div class="quiz-opts">
          ${ch.quiz.opts.map((o, idx) => `<button class="quiz-opt" data-qopt="${idx}">${String.fromCharCode(65 + idx)}. ${esc(o)}</button>`).join("")}
        </div>
        <div class="quiz-fb" id="learnQuizFb"></div>
      </div>

      <div class="btn-row" style="justify-content:space-between;margin-top:20px;padding-top:14px;border-top:2px dashed var(--line);">
        ${prevCh ? `<button class="btn btn-sm" id="btnPrevCh">◀ 上一章：${esc(prevCh.title)}</button>` : `<span></span>`}
        ${nextCh ? `<button class="btn btn-sm btn-primary" id="btnNextCh">下一章：${esc(nextCh.title)} ▶</button>` : `<button class="btn btn-sm btn-yellow" id="btnGoWsEnd">🎲 前往我的大富翁工作坊 ▶</button>`}
      </div>`;

    // 掛載互動實驗室
    const labMount = document.getElementById("learnInteractiveMount");
    if (ch.interactive === "roi") window.StudioLabs.renderRoiCalculator(labMount);
    if (ch.interactive === "promptlab") {
      window.StudioLabs.renderPromptLab(labMount, {
        onSave: (item) => {
          appState.project.aiPrompts = appState.project.aiPrompts || [];
          appState.project.aiPrompts.push(item);
          saveState();
          window.showToast("✅ 已儲存至你的工作坊「AI 3D 提示詞清冊」！");
        }
      });
    }

    // 測驗互動
    main.querySelectorAll("[data-qopt]").forEach(btn => {
      btn.addEventListener("click", () => {
        const picked = Number(btn.dataset.qopt);
        const fb = document.getElementById("learnQuizFb");
        main.querySelectorAll("[data-qopt]").forEach((b, i) => {
          b.classList.remove("correct", "wrong");
          if (i === ch.quiz.ans) b.classList.add("correct");
          else if (i === picked) b.classList.add("wrong");
        });
        if (picked === ch.quiz.ans) {
          fb.style.color = "var(--green-dark)";
          fb.textContent = "✅ " + ch.quiz.explain;
          appState.quizSolved[ch.id] = true;
          saveState();
          const sc = Object.keys(appState.quizSolved).filter(k => appState.quizSolved[k]).length;
          document.getElementById("learnQuizBadge").textContent = `小測驗完成：${sc} / ${CHAPTERS.length} 章`;
        } else {
          fb.style.color = "var(--pink-dark)";
          fb.textContent = "❌ 再想一下！正確答案已用綠色標示：" + ch.quiz.explain;
        }
      });
    });

    document.getElementById("btnJumpWs").onclick = () => {
      const map = { theme: "plan", mechanics: "plan", board: "board", economy: "plan", events: "cards", "ai-prompts": "prompts", printing: "prompts", playtest: "board" };
      navigate("workshop", map[ch.id] || "plan");
    };
    if (prevCh) document.getElementById("btnPrevCh").onclick = () => navigate("learn", prevCh.id);
    if (nextCh) document.getElementById("btnNextCh").onclick = () => navigate("learn", nextCh.id);
    const goEnd = document.getElementById("btnGoWsEnd");
    if (goEnd) goEnd.onclick = () => navigate("workshop", "plan");
  }

  window.playLearnYT = (el, vid) => {
    el.innerHTML = `<iframe class="yt-iframe" src="https://www.youtube-nocookie.com/embed/${vid}?autoplay=1&rel=0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  };

  // ==================== 視圖三：我的大富翁工作坊 ====================
  function updateWsProgress() {
    const p = appState.project;
    let score = 0, total = 8;
    if (p.name && p.name.trim()) score++;
    if (p.tagline && p.tagline.trim()) score++;
    if (p.winCondition && p.winCondition.trim()) score++;
    if ((p.characters || []).length >= 4) score++;
    if ((p.tiles || []).length === 20) score++;
    if ((p.events || []).length >= 6) score++;
    if ((p.aiPrompts || []).length >= 2) score++;
    if ((p.modernRules || []).length >= 2) score++;
    const pct = Math.round((score / total) * 100);
    const txt = document.getElementById("wsProgressText");
    const bar = document.getElementById("wsProgressBar");
    if (txt) txt.textContent = `專案完成度：${score} / ${total} 大項（${pct}%）· 已自動儲存本機`;
    if (bar) bar.style.width = `${pct}%`;
  }

  function renderWorkshop() {
    const sel = document.getElementById("wsPresetSelect");
    sel.innerHTML = Object.values(THEME_PRESETS).map(pr =>
      `<option value="${pr.id}">${esc(pr.badge)} — ${esc(pr.name)}</option>`
    ).join("");
    updateWsProgress();

    document.querySelectorAll(".ws-tab").forEach(t => {
      t.classList.toggle("active", t.dataset.wstab === appState.wsTab);
      t.onclick = () => {
        appState.wsTab = t.dataset.wstab;
        location.hash = `#workshop/${appState.wsTab}`;
        renderWorkshop();
      };
    });

    const box = document.getElementById("wsContainer");
    if (appState.wsTab === "plan") renderWsPlan(box);
    else if (appState.wsTab === "board") renderWsBoard(box);
    else if (appState.wsTab === "cards") renderWsCards(box);
    else renderWsPrompts(box);
  }

  function renderWsPlan(box) {
    const p = appState.project;
    box.innerHTML = `
      <div class="card">
        <h3 style="margin-bottom:14px;">📝 主題定位、經濟數值與 4 位玩家角色</h3>
        <div class="grid-2">
          <div class="field-group">
            <label>遊戲名稱</label>
            <input type="text" id="fName" value="${esc(p.name)}" />
          </div>
          <div class="field-group">
            <label>適合對象與單局時間</label>
            <input type="text" id="fAudience" value="${esc(p.targetAudience)}" />
          </div>
        </div>
        <div class="field-group">
          <label>一句話主題賣點（Tagline）</label>
          <input type="text" id="fTagline" value="${esc(p.tagline)}" />
        </div>

        <div class="grid-3" style="margin-bottom:14px;">
          <div class="field-group" style="margin-bottom:0;">
            <label>主題貨幣名稱 / 單位</label>
            <div style="display:flex;gap:6px;">
              <input type="text" id="fCurrency" value="${esc(p.currency)}" placeholder="學分幣" />
              <input type="text" id="fUnit" value="${esc(p.currencyUnit)}" style="width:90px;" placeholder="CP" />
            </div>
          </div>
          <div class="field-group" style="margin-bottom:0;">
            <label>起始資金 / 過起點獎勵</label>
            <div style="display:flex;gap:6px;">
              <input type="number" id="fStartCash" value="${p.startCash}" />
              <input type="number" id="fPassGo" value="${p.passGoReward}" />
            </div>
          </div>
          <div class="field-group" style="margin-bottom:0;">
            <label>蓋 1 棟房子升級費</label>
            <input type="number" id="fHouseCost" value="${p.houseCostBase}" />
          </div>
        </div>

        <div class="field-group">
          <label>勝利與定時結算條件（防拖戲關鍵！）</label>
          <textarea id="fWin">${esc(p.winCondition)}</textarea>
        </div>

        <div class="field-group">
          <label>現代改良規則（每行一條）</label>
          <textarea id="fRules">${esc((p.modernRules || []).join("\n"))}</textarea>
        </div>

        <h3 style="margin:20px 0 10px;">🎭 4 位玩家角色與專屬主動技能</h3>
        <div class="grid-2" id="wsCharGrid">
          ${(p.characters || []).map((c, i) => `
            <div class="card-flat" data-cidx="${i}">
              <div style="display:flex;gap:8px;margin-bottom:8px;">
                <input type="text" data-cf="icon" value="${esc(c.icon)}" style="width:62px;text-align:center;" title="代表符號" />
                <input type="text" data-cf="name" value="${esc(c.name)}" placeholder="角色名稱" />
                <input type="color" data-cf="color" value="${c.color || "#25708a"}" style="width:48px;height:40px;padding:2px;" title="玩家代表色" />
              </div>
              <input type="text" data-cf="skill" value="${esc(c.skill)}" placeholder="專屬主動技能（限次或條件觸發）" />
            </div>`).join("")}
        </div>
      </div>`;

    const bind = (id, key, isNum = false) => {
      document.getElementById(id).addEventListener("input", e => {
        p[key] = isNum ? Number(e.target.value) : e.target.value;
        saveState();
      });
    };
    bind("fName", "name");
    bind("fAudience", "targetAudience");
    bind("fTagline", "tagline");
    bind("fCurrency", "currency");
    bind("fUnit", "currencyUnit");
    bind("fStartCash", "startCash", true);
    bind("fPassGo", "passGoReward", true);
    bind("fHouseCost", "houseCostBase", true);
    bind("fWin", "winCondition");
    document.getElementById("fRules").addEventListener("input", e => {
      p.modernRules = e.target.value.split("\n").map(s => s.trim()).filter(Boolean);
      saveState();
    });

    box.querySelectorAll("[data-cidx]").forEach(card => {
      const idx = Number(card.dataset.cidx);
      card.querySelectorAll("[data-cf]").forEach(inp => {
        inp.addEventListener("input", () => {
          p.characters[idx][inp.dataset.cf] = inp.value;
          saveState();
        });
      });
    });
  }

  function renderWsBoard(box) {
    box.innerHTML = `
      <div class="board-studio-wrap">
        <div id="wsBoardMount"></div>
        <aside class="card" id="wsTileEditor"></aside>
      </div>`;

    let boardCtrl = null;
    function renderTileEditor(idx) {
      appState.selectedTileIdx = idx;
      const t = appState.project.tiles[idx];
      const ed = document.getElementById("wsTileEditor");
      const groupOpts = Object.keys(GROUP_COLORS).map(g =>
        `<option value="${g}" ${t.group === g ? "selected" : ""}>${g}</option>`
      ).join("");
      const typeOpts = [
        ["prop", "可購地產（可買地蓋房）"],
        ["go", "起點格（經過領獎勵）"],
        ["chance", "機會格（抽機會卡）"],
        ["fate", "命運格（抽命運卡）"],
        ["free", "免費休息格（領小獎）"],
        ["jail", "監獄／塞車格"],
        ["gotojail", "直入監獄格"],
        ["tax", "稅金／帳單格"]
      ].map(([v, l]) => `<option value="${v}" ${t.type === v ? "selected" : ""}>${l}</option>`).join("");

      ed.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3 style="font-size:1.08rem;">✏️ 編輯第 ${idx} 格</h3>
          <span class="pill-tag">點左側任一格切換</span>
        </div>
        <div class="field-group">
          <label>格位名稱 &amp; 圖示 Emoji</label>
          <div style="display:flex;gap:8px;">
            <input type="text" id="teIcon" value="${esc(t.icon)}" style="width:66px;text-align:center;" />
            <input type="text" id="teName" value="${esc(t.name)}" />
          </div>
        </div>
        <div class="grid-2" style="gap:10px;">
          <div class="field-group">
            <label>格位機能類型</label>
            <select id="teType">${typeOpts}</select>
          </div>
          <div class="field-group">
            <label>色帶群組</label>
            <select id="teGroup">${groupOpts}</select>
          </div>
        </div>
        <div class="grid-2" style="gap:10px;">
          <div class="field-group">
            <label>售價 / 罰金</label>
            <input type="number" id="tePrice" value="${t.price}" />
          </div>
          <div class="field-group">
            <label>空地過路費</label>
            <input type="number" id="teRent" value="${t.rent}" />
          </div>
        </div>
        <div class="field-group">
          <label>主題故事與規則說明</label>
          <textarea id="teDesc" style="min-height:70px;">${esc(t.desc)}</textarea>
        </div>
        <div class="card-yellow" style="font-size:0.82rem;">
          💡 修改後會<strong>即時同步左側互動圖板</strong>！你可以立刻點中央「🎲 擲雙骰」實際試玩自己改好的地段與過路費！
        </div>`;

      const sync = () => {
        t.icon = document.getElementById("teIcon").value;
        t.name = document.getElementById("teName").value;
        t.type = document.getElementById("teType").value;
        t.group = document.getElementById("teGroup").value;
        t.price = Number(document.getElementById("tePrice").value) || 0;
        t.rent = Number(document.getElementById("teRent").value) || 0;
        t.desc = document.getElementById("teDesc").value;
        saveState();
        if (boardCtrl) boardCtrl.refresh(idx);
      };
      ["teIcon", "teName", "teType", "teGroup", "tePrice", "teRent", "teDesc"].forEach(id => {
        document.getElementById(id).addEventListener("input", sync);
      });
    }

    boardCtrl = window.MonopolyBoard.mount(
      document.getElementById("wsBoardMount"),
      appState.project,
      { editable: true, selectedTileIdx: appState.selectedTileIdx, onSelectTile: renderTileEditor }
    );
    renderTileEditor(appState.selectedTileIdx);
  }

  function renderWsCards(box) {
    const p = appState.project;
    box.innerHTML = `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <div>
            <h3>🃏 機會／命運事件卡編輯器（共 ${(p.events || []).length} 張）</h3>
            <p style="font-size:0.84rem;color:var(--muted);">新增或改寫卡片後，互動圖板擲骰踩到機會／命運格會立刻抽到你寫的卡！</p>
          </div>
          <button class="btn btn-sm btn-yellow" id="btnAddCard">➕ 新增一張事件卡</button>
        </div>
        <div class="grid-2" id="wsCardsList">
          ${(p.events || []).map((ev, i) => `
            <div class="card-flat" data-eidx="${i}" style="background:${ev.deck === "機會" ? "var(--yellow-soft)" : "var(--purple-soft)"};">
              <div style="display:flex;gap:8px;margin-bottom:8px;align-items:center;">
                <select data-ef="deck" style="width:92px;">
                  <option value="機會" ${ev.deck === "機會" ? "selected" : ""}>機會</option>
                  <option value="命運" ${ev.deck === "命運" ? "selected" : ""}>命運</option>
                </select>
                <input type="text" data-ef="title" value="${esc(ev.title)}" placeholder="事件標題" />
                <button class="btn btn-sm btn-pink" data-edel="${i}" title="刪除卡片">✕</button>
              </div>
              <div style="display:flex;gap:8px;margin-bottom:8px;align-items:center;">
                <span style="font-size:0.8rem;font-weight:800;white-space:nowrap;">資金變動 (+/-)：</span>
                <input type="number" data-ef="delta" value="${ev.delta}" style="width:110px;" />
              </div>
              <textarea data-ef="effect" style="min-height:60px;" placeholder="情境描述與規則效果">${esc(ev.effect)}</textarea>
            </div>`).join("")}
        </div>
      </div>`;

    document.getElementById("btnAddCard").onclick = () => {
      p.events.push({ deck: "機會", title: "新主題事件卡", effect: "輸入有趣的主題故事與資金或技能效果！", delta: 150 });
      saveState();
      renderWsCards(box);
      window.showToast("➕ 已新增一張事件卡！");
    };
    box.querySelectorAll("[data-edel]").forEach(btn => {
      btn.onclick = () => {
        p.events.splice(Number(btn.dataset.edel), 1);
        saveState();
        renderWsCards(box);
      };
    });
    box.querySelectorAll("[data-eidx]").forEach(card => {
      const idx = Number(card.dataset.eidx);
      card.querySelectorAll("[data-ef]").forEach(inp => {
        inp.addEventListener("input", () => {
          const k = inp.dataset.ef;
          p.events[idx][k] = k === "delta" ? (Number(inp.value) || 0) : inp.value;
          saveState();
        });
      });
    });
  }

  function renderWsPrompts(box) {
    const p = appState.project;
    box.innerHTML = `
      <div class="card" style="margin-bottom:18px;">
        <h3>🤖 AI 3D 列印提示詞工作台（玩家角色 × 房子旅館 × 代表物）</h3>
        <p style="font-size:0.86rem;color:var(--muted);">使用下方 7 要素產生器組裝可列印提示詞，按「➕ 加入我的企劃清單」即可納入交件報告！</p>
        <div id="wsPromptLabMount"></div>
      </div>
      <div class="card">
        <h3 style="margin-bottom:12px;">📋 我的專案 3D 配件提示詞清冊（共 ${(p.aiPrompts || []).length} 組）</h3>
        <div id="wsSavedPrompts" style="display:flex;flex-direction:column;gap:12px;">
          ${(p.aiPrompts || []).map((ap, i) => `
            <div class="card-flat">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                <div><strong>${esc(ap.piece)}</strong> <span class="pill-tag teal">${esc(ap.style)}</span></div>
                <div class="btn-row">
                  <button class="btn btn-sm btn-yellow" data-cp="${i}">📋 複製</button>
                  <button class="btn btn-sm btn-pink" data-dp="${i}">🗑 刪除</button>
                </div>
              </div>
              <div class="prompt-output" style="font-size:0.8rem;">
                <span class="prompt-label pos">PROMPT:</span><div class="prompt-text">${esc(ap.prompt)}</div>
                <div style="margin-top:6px;color:#fca5a5;"><strong>AVOID:</strong> ${esc(ap.neg)}</div>
              </div>
            </div>`).join("") || `<p style="color:var(--muted);">目前尚未儲存提示詞，請在上方產生器點擊「➕ 加入我的企劃清單」。</p>`}
        </div>
      </div>`;

    window.StudioLabs.renderPromptLab(document.getElementById("wsPromptLabMount"), {
      onSave: (item) => {
        p.aiPrompts = p.aiPrompts || [];
        p.aiPrompts.push(item);
        saveState();
        renderWsPrompts(box);
        window.showToast("✅ 已加入專案 3D 提示詞清冊！");
      }
    });

    box.querySelectorAll("[data-cp]").forEach(btn => {
      btn.onclick = () => {
        const ap = p.aiPrompts[Number(btn.dataset.cp)];
        navigator.clipboard?.writeText(`Prompt:\n${ap.prompt}\n\nAvoid:\n${ap.neg}`);
        window.showToast("✅ 已複製提示詞！");
      };
    });
    box.querySelectorAll("[data-dp]").forEach(btn => {
      btn.onclick = () => {
        p.aiPrompts.splice(Number(btn.dataset.dp), 1);
        saveState();
        renderWsPrompts(box);
      };
    });
  }

  // ==================== 視圖四：交件檢查與匯出 ====================
  function renderReview() {
    const list = document.getElementById("reviewChecklist");
    list.innerHTML = REVIEW_CHECKLIST.map(item => {
      const checked = !!appState.checklist[item.id];
      return `
        <label class="check-item ${checked ? "checked" : ""}">
          <input type="checkbox" data-cid="${item.id}" ${checked ? "checked" : ""} />
          <span style="font-size:0.89rem;">${esc(item.text)}</span>
        </label>`;
    }).join("");

    const updateCount = () => {
      const cnt = REVIEW_CHECKLIST.filter(i => appState.checklist[i.id]).length;
      document.getElementById("reviewCheckCount").textContent = `${cnt} / ${REVIEW_CHECKLIST.length} 項已確認`;
    };
    updateCount();

    list.querySelectorAll("[data-cid]").forEach(cb => {
      cb.onchange = () => {
        appState.checklist[cb.dataset.cid] = cb.checked;
        cb.closest(".check-item").classList.toggle("checked", cb.checked);
        saveState();
        updateCount();
      };
    });
  }

  // ==================== 彈窗與全域按鈕 ====================
  let pendingPresetId = null;
  function openLoadPresetModal(presetId) {
    pendingPresetId = presetId;
    const pr = THEME_PRESETS[presetId];
    document.getElementById("loadPresetDesc").innerHTML =
      `確定要將 <strong>${esc(pr.badge)} ${esc(pr.name)}</strong> 的完整 20 格圖板、4 位角色、事件卡與 AI 提示詞載入工作坊嗎？（這會覆蓋目前的本機草稿，建議先備份 JSON）`;
    document.getElementById("loadPresetDialog").showModal();
  }

  function openPreviewModal() {
    document.getElementById("previewContent").innerHTML = window.StudioExport.buildProposalInnerHtml(appState.project);
    document.getElementById("previewDialog").showModal();
  }

  // 全域導覽與事件綁定
  document.querySelectorAll("[data-nav]").forEach(el => {
    el.addEventListener("click", e => {
      e.preventDefault();
      navigate(el.dataset.nav);
    });
  });

  document.getElementById("btnWsLoadPreset").onclick = () => openLoadPresetModal(document.getElementById("wsPresetSelect").value);
  document.getElementById("btnWsPreview").onclick = openPreviewModal;
  document.getElementById("btnRevPreview").onclick = openPreviewModal;
  document.getElementById("btnRevExportDocx").onclick = () => { window.StudioExport.exportDocx(appState.project); window.showToast("📘 已下載原生 Word（.docx）企劃書！"); };
  document.getElementById("btnModalExportDocx").onclick = () => { window.StudioExport.exportDocx(appState.project); window.showToast("📘 已下載原生 Word（.docx）企劃書！"); };
  document.getElementById("btnRevExportHtml").onclick = () => { window.StudioExport.exportStandaloneHtml(appState.project); window.showToast("🌐 已下載獨立 HTML 企劃報告！"); };
  document.getElementById("btnModalExportHtml").onclick = () => { window.StudioExport.exportStandaloneHtml(appState.project); window.showToast("🌐 已下載獨立 HTML 企劃報告！"); };
  document.getElementById("btnRevExportMd").onclick = () => { window.StudioExport.exportMarkdown(appState.project); window.showToast("📝 已下載 Markdown 企劃書！"); };
  document.getElementById("btnRevPrintBoard").onclick = () => { window.StudioExport.exportPrintAndPlayBoard(appState.project); window.showToast("🗺️ 已下載 Print-and-Play 可列印紙本圖板！"); };
  document.getElementById("btnModalPrint").onclick = () => window.print();
  document.getElementById("btnClosePreview").onclick = () => document.getElementById("previewDialog").close();

  document.getElementById("btnCancelLoadPreset").onclick = () => document.getElementById("loadPresetDialog").close();
  document.getElementById("btnConfirmLoadPreset").onclick = () => {
    if (pendingPresetId && THEME_PRESETS[pendingPresetId]) {
      appState.project = deepClone(THEME_PRESETS[pendingPresetId]);
      appState.selectedTileIdx = 1;
      saveState();
      document.getElementById("loadPresetDialog").close();
      navigate("workshop", "board");
      window.showToast(`📥 已載入 ${THEME_PRESETS[pendingPresetId].name}！立即試玩或改寫！`);
    }
  };

  document.getElementById("btnExportJSON").onclick = () => {
    window.StudioExport.downloadFile("monopoly_studio_backup.json", JSON.stringify(appState.project, null, 2), "application/json;charset=utf-8");
    window.showToast("💾 已下載 JSON 專案備份！");
  };
  document.getElementById("btnImportJSON").onclick = () => document.getElementById("importJsonInput").click();
  document.getElementById("importJsonInput").onchange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result);
        if (!imported.tiles || imported.tiles.length !== 20) throw new Error("格式不符");
        appState.project = imported;
        saveState();
        navigate("workshop", "board");
        window.showToast("📂 成功匯入專案 JSON！");
      } catch {
        window.showToast("❌ JSON 格式錯誤，請確認為本網站匯出之備份檔。");
      }
    };
    reader.readAsText(file, "utf-8");
    e.target.value = "";
  };

  document.getElementById("btnResetAll").onclick = () => {
    if (!confirm("確定要重設本機草稿、測驗與檢核紀錄嗎？")) return;
    localStorage.removeItem(STORAGE_KEY);
    appState = defaultAppState();
    navigate("home");
    window.showToast("🗑 已重設為數位多媒體設計系專屬範本");
  };

  document.getElementById("btnOpenStorageInfo").onclick = () => document.getElementById("storageDialog").showModal();
  document.getElementById("btnCloseStorage").onclick = () => document.getElementById("storageDialog").close();

  window.addEventListener("hashchange", initHashRoute);
  initHashRoute();
})();
