/* ==========================================================================
   promptlab.js — 3D 列印可列印導向 AI 提示詞產生器 ＋ 經濟平衡計算機
   ========================================================================== */

window.StudioLabs = (() => {
  const PIECE_SPECS = {
    miniature: {
      label: "32mm 玩家角色微縮棋子",
      prefix: "3D printable 32mm tabletop board game miniature of",
      base: "standing firmly with both feet planted on a flat circular beveled 25mm gaming base",
      tip: "🖨️ 建議製程：MSLA 韌性樹脂（0.03mm）或 FDM 0.2mm 噴嘴（0.08mm 層高＋樹狀支撐）。"
    },
    figurine: {
      label: "55mm 起始玩家公仔 / 首領",
      prefix: "3D printable 55mm stylized board game collectible figurine of",
      base: "standing solidly on a thick flat circular 40mm beveled display base",
      tip: "🖨️ 建議製程：FDM 0.4mm 噴嘴（0.12mm 層高＋啞光 PLA）即可直出媲美潮玩公仔質感！"
    },
    building: {
      label: "18–24mm 特色房子 / 旅館建築",
      prefix: "3D printable 20mm miniature board game building piece shaped as",
      base: "with a completely flat solid square bottom, zero thin spires or fragile antennas",
      tip: "🖨️ 建議製程：FDM 0.4mm 滿盤批量列印（免支撐），房子用綠色 PLA、旅館用紅/金色 PLA！"
    },
    coin: {
      label: "Ø26mm 兩階浮雕陣營圓幣 / 代幣",
      prefix: "3D printable circular board game coin token, top-down flat orthographic view, thick raised outer rim and bold deeply embossed",
      base: "2-level stepped flat relief design for crisp layer-swap multicolor 3D printing, completely flat back",
      tip: "🖨️ 建議製程：平放熱床、高度 2.4mm 處設定「換色」印雙色幣，整盤 30 顆只需換料 1 次！"
    },
    meeple2d: {
      label: "18mm 2D 黑白剪影米寶（轉 SVG 拉高）",
      prefix: "Minimalist flat 2D solid #000000 black silhouette icon shaped as a chunky wooden board game meeple of",
      base: "wide flat bottom edge for standing upright, zero internal thin lines, pure solid black on #FFFFFF pure white background, clean vector silhouette for SVG extrusion",
      tip: "🖨️ 建議製程：免用 AI 圖生 3D！將黑圖轉 .SVG 拖入 Tinkercad / Bambu Studio 拉高 10mm，邊緣最銳利！"
    }
  };

  const STYLE_SPECS = {
    campus: {
      label: "校園可愛 Q 版（3 頭身）",
      text: "cute 3-head-tall stylized college chibi proportions, friendly rounded forms, chunky thick accessories tucked close to body"
    },
    taiwan: {
      label: "台灣在地潮玩風（盲盒感）",
      text: "Pop Mart designer vinyl toy proportions, 2.5-head-tall adorable chunky silhouette, bold Taiwanese cultural motif, deeply sculpted eyes and details"
    },
    fantasy: {
      label: "奇幻英雄微縮風（Heroic Scale）",
      text: "chunky heroic tabletop scale proportions, bold simplified armor plates, oversized sturdy weapon held close to torso, deeply carved painter-friendly seams"
    },
    minimal: {
      label: "極簡幾何現代風（免支撐最穩）",
      text: "chunky geometric stylized modern board game wooden toy aesthetic, clean beveled facets, pyramid-like grounded silhouette, all overhangs under 45 degrees"
    }
  };

  const QUICK_IDEAS = [
    { label: "🥽 數媒系 XR 工程師棋子", piece: "miniature", style: "campus", subj: "a cute digital multimedia design student wearing a chunky VR headset on forehead holding a thick 3D cube" },
    { label: "🖨️ 迷你 3D 列印機房子", piece: "building", style: "minimal", subj: "a cute chunky desktop CoreXY 3D printer cube with bold frame and thick filament spool on top" },
    { label: "🐻 台灣黑熊珍奶公仔", piece: "figurine", style: "taiwan", subj: "a cute Formosan black bear with white chest V-mark holding a chunky bubble tea cup" },
    { label: "🛡️ 奇幻聖殿騎士", piece: "miniature", style: "fantasy", subj: "a fantasy paladin knight with thick broadsword and sturdy kite shield" },
    { label: "🗼 迷你台北 101 旅館", piece: "building", style: "minimal", subj: "a chunky stylized Taipei 101 pagoda tower with 4 thick stacked tiers" },
    { label: "🪙 數媒 VR 浮雕創意幣", piece: "coin", style: "minimal", subj: "VR headset and play-button emblem in the center" },
    { label: "🐱 貓咪騎士剪影米寶", piece: "meeple2d", style: "minimal", subj: "a cute cat knight wearing pointed helmet holding a short shield" }
  ];

  function renderPromptLab(mountEl, opts = {}) {
    const onSave = opts.onSave || null;
    mountEl.innerHTML = `
      <div class="card-flat" style="margin-top:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <h4 style="font-size:1rem;">🤖 互動式 3D 列印 AI 提示詞產生器</h4>
          <span class="pill-tag purple">7 要素自動組裝</span>
        </div>

        <div style="margin-bottom:10px;">
          <div style="font-size:0.78rem;font-weight:800;color:var(--muted);margin-bottom:5px;">⚡ 一鍵填入熱門桌遊配件靈感：</div>
          <div class="btn-row" data-role="quickIdeas">
            ${QUICK_IDEAS.map((q, i) => `<button class="btn btn-sm" type="button" data-qidx="${i}">${q.label}</button>`).join("")}
          </div>
        </div>

        <div class="grid-2" style="gap:12px;margin-bottom:12px;">
          <div class="field-group" style="margin-bottom:0;">
            <label>1. 選擇大富翁配件類型</label>
            <select data-role="piece">
              ${Object.entries(PIECE_SPECS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join("")}
            </select>
          </div>
          <div class="field-group" style="margin-bottom:0;">
            <label>2. 選擇視覺比例與風格錨點</label>
            <select data-role="style">
              ${Object.entries(STYLE_SPECS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join("")}
            </select>
          </div>
        </div>

        <div class="grid-2" style="gap:12px;margin-bottom:12px;">
          <div class="field-group" style="margin-bottom:0;">
            <label>3. 主體角色／道具描述（英文最佳，亦可輸入中文關鍵詞）</label>
            <input type="text" data-role="subj" value="a cute Formosan black bear mascot holding a chunky bubble tea cup" />
          </div>
          <div class="field-group" style="margin-bottom:0;">
            <label>4. 結構防斷強化選項</label>
            <select data-role="support">
              <option value="sf">免支撐強化（FDM 友善，所有懸垂 &lt; 45°）</option>
              <option value="painter">塗裝友善強化（深雕溝槽，適合速塗漆上色）</option>
              <option value="turn">三視圖設定表（正／側／背，餵多視圖轉 3D）</option>
            </select>
          </div>
        </div>

        <div class="prompt-output">
          <span class="prompt-label pos">POSITIVE PROMPT（直接複製貼入 Gemini / Midjourney / ChatGPT / Tripo3D）：</span>
          <div class="prompt-text" data-role="posOut"></div>
          <hr style="border:none;border-top:1px dashed #334155;margin:10px 0;" />
          <span class="prompt-label neg">NEGATIVE PROMPT / STRICTLY AVOID（防斷裂與去雜物防雷包）：</span>
          <div class="prompt-text" data-role="negOut" style="color:#fca5a5;"></div>
        </div>

        <div style="margin-top:10px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <span data-role="printTip" style="font-size:0.82rem;font-weight:700;color:var(--green-dark);"></span>
          <div class="btn-row">
            <button type="button" class="btn btn-sm btn-yellow" data-role="copyBtn">📋 複製完整提示詞</button>
            ${onSave ? `<button type="button" class="btn btn-sm btn-primary" data-role="saveBtn">➕ 加入我的企劃清單</button>` : ""}
          </div>
        </div>
      </div>`;

    const selPiece = mountEl.querySelector('[data-role="piece"]');
    const selStyle = mountEl.querySelector('[data-role="style"]');
    const inpSubj = mountEl.querySelector('[data-role="subj"]');
    const selSup = mountEl.querySelector('[data-role="support"]');
    const posOut = mountEl.querySelector('[data-role="posOut"]');
    const negOut = mountEl.querySelector('[data-role="negOut"]');
    const tipOut = mountEl.querySelector('[data-role="printTip"]');

    function generate() {
      const p = PIECE_SPECS[selPiece.value];
      const st = STYLE_SPECS[selStyle.value];
      const subj = inpSubj.value.trim() || "a stylized board game character";
      let extra = "";
      if (selSup.value === "sf") {
        extra = "support-free compact closed silhouette, all overhangs under 45 degrees, weapon and limbs tucked close to torso";
      } else if (selSup.value === "painter") {
        extra = "painter-friendly sculpt with deeply carved armor seams, distinct raised borders and bold cloth folds for wash shading";
      } else {
        extra = "character turnaround sheet showing three orthographic full-body views side by side: FRONT view, SIDE view, and BACK view, consistent proportions, no text labels";
      }

      let pos = "";
      let neg = "thin fragile weapons, floating detached parts, wispy hair strands, translucent smoke, fire, magic glow, dark rim shadows, cluttered background, text, watermark, hollow paper-thin cape";
      if (selPiece.value === "meeple2d") {
        pos = `${p.prefix} ${subj}, ${p.base}`;
        neg = "gray gradients, 3D shading, thin delicate legs, internal fine lines, background texture, text";
      } else if (selPiece.value === "coin") {
        pos = `${p.prefix} ${subj}, ${p.base}, smooth matte light-gray clay sculpt render, pure solid white background, uniform even top lighting`;
        neg = "thin intricate filigree, perspective tilt, text numbers, metallic reflections, dark shadows";
      } else {
        pos = `${p.prefix} ${subj}, ${st.text}, ${extra}, ${p.base}, matte light-gray ZBrush clay sculpt render, deeply carved crisp details, pure solid white studio background, even soft diffused lighting`;
      }
      posOut.textContent = pos;
      negOut.textContent = neg;
      tipOut.textContent = p.tip;
      return { piece: p.label, style: st.label, prompt: pos, neg };
    }

    [selPiece, selStyle, inpSubj, selSup].forEach(el => el.addEventListener("input", generate));
    mountEl.querySelectorAll("[data-qidx]").forEach(btn => {
      btn.addEventListener("click", () => {
        const q = QUICK_IDEAS[Number(btn.dataset.qidx)];
        selPiece.value = q.piece;
        selStyle.value = q.style;
        inpSubj.value = q.subj;
        generate();
      });
    });

    mountEl.querySelector('[data-role="copyBtn"]').addEventListener("click", () => {
      const res = generate();
      const txt = `Prompt:\n${res.prompt}\n\nAvoid / Negative:\n${res.neg}`;
      navigator.clipboard?.writeText(txt).then(() => {
        window.showToast?.("✅ 已複製 AI 提示詞到剪貼簿！");
      }).catch(() => {
        window.showToast?.("請手動選取複製上方提示詞");
      });
    });

    const saveBtn = mountEl.querySelector('[data-role="saveBtn"]');
    if (saveBtn && onSave) {
      saveBtn.addEventListener("click", () => {
        onSave(generate());
      });
    }

    generate();
  }

  // ==================== 經濟數值 ROI 平衡計算機 ====================
  function renderRoiCalculator(mountEl) {
    mountEl.innerHTML = `
      <div class="card-flat" style="margin-top:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <h4 style="font-size:1rem;">🧮 互動式大富翁經濟數值平衡計算機</h4>
          <span class="pill-tag green">即時測出會不會拖戲或秒破產</span>
        </div>
        <div class="roi-grid">
          <div style="display:flex;flex-direction:column;gap:10px;">
            <div>
              <label style="font-size:0.84rem;font-weight:800;">起始資金：<span data-v="cash">1500</span></label>
              <input type="range" min="800" max="3000" step="100" value="1500" data-r="cash" />
            </div>
            <div>
              <label style="font-size:0.84rem;font-weight:800;">中段平均地價：<span data-v="price">260</span></label>
              <input type="range" min="100" max="600" step="20" value="260" data-r="price" />
            </div>
            <div>
              <label style="font-size:0.84rem;font-weight:800;">空地過路費：<span data-v="rent">90</span></label>
              <input type="range" min="10" max="300" step="5" value="90" data-r="rent" />
            </div>
            <div>
              <label style="font-size:0.84rem;font-weight:800;">蓋 1 棟房子成本：<span data-v="hcost">150</span></label>
              <input type="range" min="50" max="400" step="10" value="150" data-r="hcost" />
            </div>
          </div>
          <div class="roi-meter">
            <div class="roi-stat"><span>空地回本次數（買價 ÷ 過路費）</span><b data-o="payback">2.9 次</b></div>
            <div class="roi-stat"><span>開局可連買中段地產數</span><b data-o="afford">5.8 塊</b></div>
            <div class="roi-stat"><span>升滿 Lv.3 旅館過路費（4.5×）</span><b data-o="hotel">405</b></div>
            <div class="roi-stat"><span>佔起始資金比（破產威脅度）</span><b data-o="threat">27%</b></div>
            <div data-o="verdict" style="font-size:0.85rem;font-weight:800;padding:8px 10px;border-radius:10px;border:1.5px solid var(--ink);"></div>
          </div>
        </div>
      </div>`;

    const rCash = mountEl.querySelector('[data-r="cash"]');
    const rPrice = mountEl.querySelector('[data-r="price"]');
    const rRent = mountEl.querySelector('[data-r="rent"]');
    const rHcost = mountEl.querySelector('[data-r="hcost"]');

    function calc() {
      const cash = Number(rCash.value);
      const price = Number(rPrice.value);
      const rent = Number(rRent.value);
      const hcost = Number(rHcost.value);
      mountEl.querySelector('[data-v="cash"]').textContent = cash;
      mountEl.querySelector('[data-v="price"]').textContent = price;
      mountEl.querySelector('[data-v="rent"]').textContent = rent;
      mountEl.querySelector('[data-v="hcost"]').textContent = hcost;

      const payback = price / Math.max(rent, 1);
      const afford = cash / Math.max(price, 1);
      const hotelRent = Math.round(rent * 4.5);
      const threat = Math.round((hotelRent / cash) * 100);

      mountEl.querySelector('[data-o="payback"]').textContent = `${payback.toFixed(1)} 次`;
      mountEl.querySelector('[data-o="afford"]').textContent = `${afford.toFixed(1)} 塊`;
      mountEl.querySelector('[data-o="hotel"]').textContent = `${hotelRent}`;
      mountEl.querySelector('[data-o="threat"]').textContent = `${threat}%`;

      const vEl = mountEl.querySelector('[data-o="verdict"]');
      if (payback > 5.5) {
        vEl.style.background = "#fdf2f0";
        vEl.textContent = "⚠️ 過路費偏低（回本超過 5 次）：玩家容易變成和平散步、不想買地，建議調高過路費至地價 30–35%！";
      } else if (payback < 1.8 || threat > 55) {
        vEl.style.background = "#fbf0c8";
        vEl.textContent = "🔥 殺傷力極高：踩到旅館可能一擊破產！若非重度刺激局，建議把過路費微調回地價 30–35%。";
      } else {
        vEl.style.background = "#d8e5d5";
        vEl.textContent = "✅ 黃金平衡甜區！空地約 2.5–4 次回本、蓋旅館具威脅感又不致一回合暴斃，非常適合 25–35 分鐘快節奏局！";
      }
    }

    [rCash, rPrice, rRent, rHcost].forEach(el => el.addEventListener("input", calc));
    calc();
  }

  return { renderPromptLab, renderRoiCalculator };
})();
