/* ==========================================================================
   export.js — A4 企劃預覽、獨立 HTML、Markdown、Print-and-Play 圖板與 JSON 匯出
   ========================================================================== */

window.StudioExport = (() => {
  function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));
  }

  function downloadFile(filename, content, mime = "text/plain;charset=utf-8") {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function buildProposalInnerHtml(p) {
    const GC = window.STUDIO_DATA.GROUP_COLORS;
    const coords = window.MonopolyBoard.COORDS;

    const boardCells = p.tiles.map((t, i) => {
      const [r, c] = coords[i];
      const isCorner = [0, 5, 10, 15].includes(i);
      const col = GC[t.group] || "#56a8c7";
      return `
        <div style="grid-row:${r};grid-column:${c};border:1.5px solid #233c39;border-radius:6px;background:${isCorner ? "#fbf0c8" : "#fffdf3"};overflow:hidden;display:flex;flex-direction:column;text-align:center;">
          ${!isCorner ? `<div style="height:10px;background:${col};border-bottom:1px solid #233c39;"></div>` : ""}
          <div style="padding:4px 2px;flex:1;display:flex;flex-direction:column;justify-content:center;align-items:center;">
            <div style="font-size:15px;line-height:1.1;">${esc(t.icon)}</div>
            <div style="font-size:10px;font-weight:800;line-height:1.15;color:#233c39;">${esc(t.name)}</div>
            ${t.price > 0 ? `<div style="font-size:9px;color:#53655c;">${t.price} ${esc(p.currencyUnit)}</div>` : ""}
          </div>
        </div>`;
    }).join("");

    return `
      <div style="font-family:'Noto Sans TC','Microsoft JhengHei',sans-serif;color:#233c39;line-height:1.7;">
        <div style="border-bottom:3px solid #233c39;padding-bottom:12px;margin-bottom:18px;">
          <div style="font-size:12px;font-weight:800;color:#25708a;letter-spacing:1px;">CUSTOM MONOPOLY DESIGN DOCUMENT · 客製化主題大富翁企劃書</div>
          <h1 style="font-size:26px;margin:4px 0 6px;">${esc(p.name)}</h1>
          <p style="color:#53655c;margin:0;">${esc(p.tagline)}</p>
          <div style="margin-top:8px;font-size:13px;">
            <strong>適合對象：</strong>${esc(p.targetAudience)} ｜
            <strong>貨幣：</strong>${esc(p.currency)}（${esc(p.currencyUnit)}）｜
            <strong>起始資金：</strong>${p.startCash} ｜
            <strong>過起點獎勵：</strong>+${p.passGoReward} ｜
            <strong>升級房價：</strong>${p.houseCostBase}
          </div>
        </div>

        <h2 style="font-size:17px;border-left:5px solid #25708a;padding-left:10px;margin:18px 0 8px;">一、勝利條件與現代改良規則</h2>
        <p style="margin-bottom:8px;"><strong>勝利／結算條件：</strong>${esc(p.winCondition)}</p>
        <ul style="padding-left:20px;margin-bottom:14px;">
          ${(p.modernRules || []).map(r => `<li>${esc(r)}</li>`).join("")}
        </ul>

        <h2 style="font-size:17px;border-left:5px solid #e88d3a;padding-left:10px;margin:18px 0 8px;">二、玩家角色與專屬主動技能（4 位）</h2>
        <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:14px;">
          <thead><tr style="background:#f5f1d9;">
            <th style="border:1.5px solid #233c39;padding:6px 8px;text-align:left;">角色名稱</th>
            <th style="border:1.5px solid #233c39;padding:6px 8px;text-align:left;">專屬技能</th>
          </tr></thead>
          <tbody>
            ${(p.characters || []).map(c => `<tr>
              <td style="border:1.5px solid #233c39;padding:6px 8px;font-weight:800;">${esc(c.icon)} ${esc(c.name)}</td>
              <td style="border:1.5px solid #233c39;padding:6px 8px;">${esc(c.skill)}</td>
            </tr>`).join("")}
          </tbody>
        </table>

        <h2 style="font-size:17px;border-left:5px solid #25644a;padding-left:10px;margin:18px 0 10px;">三、20 格環狀主題圖板總覽</h2>
        <div style="display:grid;grid-template-columns:repeat(6,1fr);grid-template-rows:repeat(6,74px);gap:4px;background:#233c39;padding:5px;border-radius:12px;max-width:600px;margin:0 auto 14px;">
          ${boardCells}
          <div style="grid-column:2/6;grid-row:2/6;background:#f5f1d9;border-radius:8px;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:12px;text-align:center;">
            <div style="font-size:18px;font-weight:800;">${esc(p.name)}</div>
            <div style="font-size:12px;color:#53655c;margin-top:4px;">20 格精簡快節奏環狀圖板</div>
            <div style="font-size:11px;color:#25708a;margin-top:6px;">起始 ${p.startCash} ${esc(p.currencyUnit)} ｜ 過起點 +${p.passGoReward}</div>
          </div>
        </div>

        <table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:14px;">
          <thead><tr style="background:#f5f1d9;">
            <th style="border:1px solid #233c39;padding:5px;">格號</th>
            <th style="border:1px solid #233c39;padding:5px;text-align:left;">名稱</th>
            <th style="border:1px solid #233c39;padding:5px;">地價 / 過路費</th>
            <th style="border:1px solid #233c39;padding:5px;text-align:left;">主題說明</th>
          </tr></thead>
          <tbody>
            ${p.tiles.map(t => `<tr>
              <td style="border:1px solid #233c39;padding:4px 6px;text-align:center;">${t.idx}</td>
              <td style="border:1px solid #233c39;padding:4px 6px;font-weight:700;">${esc(t.icon)} ${esc(t.name)}</td>
              <td style="border:1px solid #233c39;padding:4px 6px;text-align:center;">${t.price ? `${t.price} / ${t.rent}` : "—"}</td>
              <td style="border:1px solid #233c39;padding:4px 6px;">${esc(t.desc)}</td>
            </tr>`).join("")}
          </tbody>
        </table>

        <h2 style="font-size:17px;border-left:5px solid #6d4c9c;padding-left:10px;margin:18px 0 8px;">四、機會與命運事件卡庫（${(p.events || []).length} 張）</h2>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px;">
          ${(p.events || []).map(e => `
            <div style="border:1.5px solid #233c39;border-radius:8px;padding:8px 10px;background:${e.deck === "機會" ? "#fbf0c8" : "#ebe3f7"};font-size:12.5px;">
              <strong>【${esc(e.deck)}】${esc(e.title)}</strong>（${e.delta >= 0 ? "+" : ""}${e.delta} ${esc(p.currencyUnit)}）<br/>
              <span style="color:#53655c;">${esc(e.effect)}</span>
            </div>`).join("")}
        </div>

        <h2 style="font-size:17px;border-left:5px solid #9c3828;padding-left:10px;margin:18px 0 8px;">五、3D 列印配件 AI 提示詞清冊</h2>
        ${(p.aiPrompts || []).map(ap => `
          <div style="border:1.5px solid #233c39;border-radius:10px;padding:10px 12px;margin-bottom:10px;background:#faf7e8;font-size:12.5px;">
            <div style="font-weight:800;margin-bottom:4px;">🤖 ${esc(ap.piece)} <span style="color:#25708a;">（${esc(ap.style)}）</span></div>
            <div style="font-family:Consolas,monospace;background:#17242a;color:#f1f5f9;padding:8px 10px;border-radius:8px;font-size:11.5px;margin-bottom:4px;"><strong>Prompt:</strong> ${esc(ap.prompt)}</div>
            <div style="font-family:Consolas,monospace;font-size:11px;color:#9c3828;"><strong>Avoid:</strong> ${esc(ap.neg)}</div>
          </div>`).join("")}
      </div>`;
  }

  function exportStandaloneHtml(p) {
    const html = `<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="UTF-8"><title>${esc(p.name)} — 主題大富翁企劃書</title>
    <style>body{max-width:900px;margin:24px auto;padding:0 18px;background:#fff;}@media print{body{margin:0;}}</style>
    </head><body>${buildProposalInnerHtml(p)}</body></html>`;
    downloadFile(`${p.name.replace(/[《》\\/:*?"<>|]/g, "")}_企劃書.html`, html, "text/html;charset=utf-8");
  }

  function exportMarkdown(p) {
    const lines = [
      `# ${p.name} — 客製化主題大富翁企劃書`,
      `> ${p.tagline}`,
      "",
      `- **適合對象**：${p.targetAudience}`,
      `- **貨幣系統**：${p.currency} (${p.currencyUnit})｜起始 ${p.startCash}｜過起點 +${p.passGoReward}｜升級建築 ${p.houseCostBase}`,
      `- **勝利／結算條件**：${p.winCondition}`,
      "",
      "## 一、現代改良規則",
      ...(p.modernRules || []).map(r => `- ${r}`),
      "",
      "## 二、玩家角色與技能",
      "| 角色 | 專屬主動技能 |",
      "| :--- | :--- |",
      ...(p.characters || []).map(c => `| ${c.icon} ${c.name} | ${c.skill} |`),
      "",
      "## 三、20 格環狀圖板配置",
      "| 格號 | 名稱 | 地價 | 過路費 | 說明 |",
      "| :---: | :--- | :---: | :---: | :--- |",
      ...p.tiles.map(t => `| ${t.idx} | ${t.icon} ${t.name} | ${t.price || "-"} | ${t.rent || "-"} | ${t.desc} |`),
      "",
      "## 四、機會與命運事件卡",
      ...(p.events || []).map(e => `- **【${e.deck}】${e.title}**（${e.delta >= 0 ? "+" : ""}${e.delta}）：${e.effect}`),
      "",
      "## 五、3D 列印配件 AI 提示詞",
      ...(p.aiPrompts || []).flatMap(ap => [
        `### ${ap.piece}（${ap.style}）`,
        "```text",
        ap.prompt,
        "```",
        `- Avoid / Negative: \`${ap.neg}\``,
        ""
      ])
    ];
    downloadFile(`${p.name.replace(/[《》\\/:*?"<>|]/g, "")}_企劃書.md`, lines.join("\n"), "text/markdown;charset=utf-8");
  }

  function exportPrintAndPlayBoard(p) {
    const GC = window.STUDIO_DATA.GROUP_COLORS;
    const coords = window.MonopolyBoard.COORDS;
    const cells = p.tiles.map((t, i) => {
      const [r, c] = coords[i];
      const isCorner = [0, 5, 10, 15].includes(i);
      const col = GC[t.group] || "#56a8c7";
      return `
        <div class="cell${isCorner ? " corner" : ""}" style="grid-row:${r};grid-column:${c};">
          ${!isCorner ? `<div class="bar" style="background:${col};"></div>` : ""}
          <div class="inner">
            <div class="ico">${esc(t.icon)}</div>
            <div class="nm">${esc(t.name)}</div>
            ${t.price > 0 ? `<div class="pr">價 ${t.price} / 租 ${t.rent}</div>` : `<div class="pr">${esc(t.desc.slice(0, 16))}</div>`}
          </div>
        </div>`;
    }).join("");

    const html = `<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="UTF-8"><title>${esc(p.name)} — Print & Play 可列印紙本圖板</title>
    <style>
      @page { size: A4 portrait; margin: 10mm; }
      body { font-family: "Microsoft JhengHei", "Noto Sans TC", sans-serif; color: #111; margin: 0; padding: 12px; }
      .bar-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
      .board { display: grid; grid-template-columns: repeat(6, 1fr); grid-template-rows: repeat(6, 108px); gap: 4px; background: #111; padding: 5px; border-radius: 10px; max-width: 740px; margin: 0 auto 18px; }
      .cell { background: #fff; border-radius: 5px; overflow: hidden; display: flex; flex-direction: column; text-align: center; }
      .cell.corner { background: #fbf0c8; }
      .bar { height: 14px; border-bottom: 1.5px solid #111; }
      .inner { flex: 1; padding: 4px; display: flex; flex-direction: column; justify-content: center; align-items: center; }
      .ico { font-size: 20px; }
      .nm { font-size: 12px; font-weight: 800; margin-top: 2px; }
      .pr { font-size: 10px; color: #444; margin-top: 2px; }
      .center { grid-column: 2/6; grid-row: 2/6; background: #faf7e8; border: 2px dashed #555; border-radius: 8px; display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 18px; text-align: center; }
      .cards { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; max-width: 740px; margin: 0 auto; page-break-before: always; }
      .ecard { border: 2px dashed #111; border-radius: 8px; padding: 10px 12px; font-size: 12.5px; }
      @media print { .no-print { display: none; } }
    </style></head><body>
      <div class="bar-top no-print">
        <strong>🗺️ Print-and-Play 紙本試玩套件（第 1 頁為圖板，第 2 頁為可剪裁事件卡）</strong>
        <button onclick="window.print()" style="padding:8px 16px;font-weight:800;cursor:pointer;">🖨️ 立即列印／存 PDF</button>
      </div>
      <div class="board">
        ${cells}
        <div class="center">
          <h1 style="margin:0 0 6px;font-size:24px;">${esc(p.name)}</h1>
          <p style="margin:0 0 10px;font-size:12.5px;color:#444;">${esc(p.tagline)}</p>
          <div style="font-size:12px;background:#fff;border:1.5px solid #111;border-radius:8px;padding:8px 12px;text-align:left;">
            <strong>起始資金：</strong>${p.startCash} ${esc(p.currencyUnit)} ｜ <strong>過起點：</strong>+${p.passGoReward} ｜ <strong>蓋房：</strong>${p.houseCostBase}<br/>
            <strong>改良玩法：</strong>每回合擲 2 顆骰子任選 1 顆步數前進，共玩 12 回合結算總資產！
          </div>
        </div>
      </div>
      <h2 style="max-width:740px;margin:12px auto 8px;font-size:16px;">✂️ 可剪裁事件卡（機會／命運）</h2>
      <div class="cards">
        ${(p.events || []).map(e => `<div class="ecard"><strong>【${esc(e.deck)}】${esc(e.title)}</strong><div style="margin-top:4px;color:#333;">${esc(e.effect)}</div></div>`).join("")}
      </div>
    </body></html>`;
    downloadFile(`${p.name.replace(/[《》\\/:*?"<>|]/g, "")}_PnP紙本圖板.html`, html, "text/html;charset=utf-8");
  }

  // ==================== 純前端零依賴原生 Word (.docx) OOXML 產生器 ====================
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t[n] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function buildStoredZip(entries) {
    // entries: [{ name: string, data: Uint8Array }]
    const enc = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const item of entries) {
      const nameBytes = enc.encode(item.name);
      const data = item.data;
      const crc = crc32(data);
      const size = data.length;

      // Local File Header (30 bytes + name)
      const lh = new ArrayBuffer(30 + nameBytes.length);
      const lv = new DataView(lh);
      lv.setUint32(0, 0x04034B50, true);
      lv.setUint16(4, 20, true);        // version needed 2.0
      lv.setUint16(6, 0x0800, true);    // UTF-8 filename flag
      lv.setUint16(8, 0, true);         // method 0 (Store)
      lv.setUint16(10, 0, true);        // time
      lv.setUint16(12, 0x5821, true);   // date
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      new Uint8Array(lh, 30).set(nameBytes);

      const lhBytes = new Uint8Array(lh);
      localParts.push(lhBytes, data);

      // Central Directory Header (46 bytes + name)
      const ch = new ArrayBuffer(46 + nameBytes.length);
      const cv = new DataView(ch);
      cv.setUint32(0, 0x02014B50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0x5821, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      new Uint8Array(ch, 46).set(nameBytes);
      centralParts.push(new Uint8Array(ch));

      offset += lhBytes.length + size;
    }

    const cdSize = centralParts.reduce((s, a) => s + a.length, 0);
    const eocd = new ArrayBuffer(22);
    const ev = new DataView(eocd);
    ev.setUint32(0, 0x06054B50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    const totalLen = offset + cdSize + 22;
    const out = new Uint8Array(totalLen);
    let pos = 0;
    for (const part of localParts) { out.set(part, pos); pos += part.length; }
    for (const part of centralParts) { out.set(part, pos); pos += part.length; }
    out.set(new Uint8Array(eocd), pos);
    return out;
  }

  function wRun(text, opts = {}) {
    const sz = Math.round((opts.pt || 10.5) * 2);
    const font = opts.mono ? "Consolas" : "Microsoft JhengHei";
    const bold = opts.bold ? "<w:b/><w:bCs/>" : "";
    const color = opts.color ? `<w:color w:val="${opts.color}"/>` : "";
    return `<w:r><w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}" w:eastAsia="${font}" w:cs="${font}"/>${bold}${color}<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/></w:rPr><w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;
  }

  function wPara(runsXml, opts = {}) {
    const before = opts.before ?? 0;
    const after = opts.after ?? 100;
    const line = opts.line ?? 300;
    const shd = opts.fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${opts.fill}"/>` : "";
    const pBdr = opts.leftBar
      ? `<w:pBdr><w:left w:val="single" w:sz="24" w:space="8" w:color="${opts.leftBar}"/></w:pBdr>`
      : (opts.boxBorder ? `<w:pBdr><w:top w:val="single" w:sz="6" w:space="6" w:color="${opts.boxBorder}"/><w:bottom w:val="single" w:sz="6" w:space="6" w:color="${opts.boxBorder}"/><w:left w:val="single" w:sz="18" w:space="8" w:color="${opts.boxBorder}"/><w:right w:val="single" w:sz="6" w:space="6" w:color="${opts.boxBorder}"/></w:pBdr>` : "");
    const jc = opts.align ? `<w:jc w:val="${opts.align}"/>` : "";
    return `<w:p><w:pPr>${pBdr}${shd}<w:spacing w:before="${before}" w:after="${after}" w:line="${line}" w:lineRule="auto"/>${jc}</w:pPr>${runsXml}</w:p>`;
  }

  function wTable(colWidthsDxa, rows, hdrFill = "233C39") {
    const totalW = colWidthsDxa.reduce((a, b) => a + b, 0);
    const grid = colWidthsDxa.map(w => `<w:gridCol w:w="${w}"/>`).join("");
    const trs = rows.map((row, rIdx) => {
      const isHdr = rIdx === 0;
      const fill = isHdr ? hdrFill : (rIdx % 2 === 0 ? "FAF7E8" : "FFFFFF");
      const tcs = row.map((cell, cIdx) => {
        const w = colWidthsDxa[cIdx];
        const txtColor = isHdr ? "FFFFFF" : "233C39";
        const bold = isHdr || cIdx === 0;
        return `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="${fill}"/><w:tcMar><w:top w:w="80" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/><w:left w:w="110" w:type="dxa"/><w:right w:w="110" w:type="dxa"/></w:tcMar><w:vAlign w:val="center"/></w:tcPr>${wPara(wRun(cell, { pt: isHdr ? 10 : 9.5, bold, color: txtColor }), { after: 0, line: 260 })}</w:tc>`;
      }).join("");
      return `<w:tr>${isHdr ? "<w:trPr><w:tblHeader/></w:trPr>" : ""}${trs_safe(tcs)}</w:tr>`;
    }).join("");
    return `<w:tbl><w:tblPr><w:tblW w:w="${totalW}" w:type="dxa"/><w:tblBorders><w:top w:val="single" w:sz="6" w:color="233C39"/><w:bottom w:val="single" w:sz="6" w:color="233C39"/><w:left w:val="single" w:sz="6" w:color="233C39"/><w:right w:val="single" w:sz="6" w:color="233C39"/><w:insideH w:val="single" w:sz="4" w:color="C9CBB6"/><w:insideV w:val="single" w:sz="4" w:color="C9CBB6"/></w:tblBorders></w:tblPr><w:tblGrid>${grid}</w:tblGrid>${trs}</w:tbl>`;
  }
  function trs_safe(s) { return s; }

  function buildDocxBytes(p) {
    const unit = p.currencyUnit || "CP";
    const typeLabel = { prop: "可購地產", go: "起點", chance: "機會格", fate: "命運格", free: "休息格", jail: "暫停/監獄", gotojail: "直入監獄", tax: "稅金帳單" };
    const today = new Date().toISOString().slice(0, 10);

    const bodyParts = [
      wPara(wRun("CUSTOM MONOPOLY DESIGN DOCUMENT · 客製化主題大富翁設計企劃書", { pt: 9.5, bold: true, color: "25708A" }), { after: 60 }),
      wPara(wRun(p.name || "未命名主題大富翁", { pt: 22, bold: true, color: "152624" }), { after: 80, line: 320 }),
      wPara(wRun(p.tagline || "", { pt: 11, color: "53655C" }), { after: 180, fill: "F5F1D9", boxBorder: "233C39" }),

      wTable([2400, 7200], [
        ["企劃基本規格項目", "設定內容"],
        ["適合對象與時長", p.targetAudience || "2–4 人，25–35 分鐘"],
        ["貨幣系統與起始資金", `${p.currency || "主題幣"}（${unit}）｜起始 ${p.startCash} ${unit}｜經過起點 +${p.passGoReward} ${unit}｜升級建築 ${p.houseCostBase} ${unit}`],
        ["勝利與定時結算條件", p.winCondition || ""]
      ], "233C39"),

      wPara(wRun("一、現代改良規則（防拖戲 × 降運氣 × 強互動）", { pt: 14, bold: true, color: "233C39" }), { before: 260, after: 100, leftBar: "25708A" }),
      ...(p.modernRules || []).map(r => wPara(wRun(`•  ${r}`, { pt: 10.5, color: "233C39" }), { after: 70 })),

      wPara(wRun("二、玩家角色與專屬主動技能（4 位）", { pt: 14, bold: true, color: "233C39" }), { before: 240, after: 100, leftBar: "E88D3A" }),
      wTable([2400, 7200], [
        ["角色名稱", "專屬主動技能與策略定位"],
        ...(p.characters || []).map(c => [`${c.icon || ""} ${c.name || ""}`, c.skill || ""])
      ], "25708A"),

      wPara(wRun("三、20 格環狀主題圖板完整規格表", { pt: 14, bold: true, color: "233C39" }), { before: 260, after: 100, leftBar: "25644A" }),
      wTable([700, 2100, 1200, 1400, 4200], [
        ["格號", "格位名稱", "類型", `地價 / 租金`, "主題故事與規則說明"],
        ...(p.tiles || []).map(t => [
          String(t.idx),
          `${t.icon || ""} ${t.name || ""}`,
          typeLabel[t.type] || t.type,
          t.price > 0 ? `${t.price} / ${t.rent} ${unit}` : "—",
          t.desc || ""
        ])
      ], "25644A"),

      wPara(wRun(`四、機會與命運事件卡庫（共 ${(p.events || []).length} 張）`, { pt: 14, bold: true, color: "233C39" }), { before: 260, after: 100, leftBar: "6D4C9C" }),
      wTable([950, 2350, 1200, 5100], [
        ["牌堆", "事件標題", "資金變動", "情境描述與效果"],
        ...(p.events || []).map(e => [
          e.deck || "機會",
          e.title || "",
          `${e.delta >= 0 ? "+" : ""}${e.delta} ${unit}`,
          e.effect || ""
        ])
      ], "6D4C9C"),

      wPara(wRun(`五、3D 列印配件 AI 提示詞清冊（共 ${(p.aiPrompts || []).length} 組）`, { pt: 14, bold: true, color: "233C39" }), { before: 260, after: 100, leftBar: "AC4F29" }),
      ...(p.aiPrompts || []).flatMap((ap, idx) => [
        wPara(wRun(`${idx + 1}. ${ap.piece}（${ap.style}）`, { pt: 11, bold: true, color: "152624" }), { before: 120, after: 50 }),
        wPara(wRun("Prompt: ", { pt: 9.5, bold: true, color: "25644A", mono: true }) + wRun(ap.prompt || "", { pt: 9.2, color: "152624", mono: true }), { after: 40, line: 260, fill: "F1F5F9", boxBorder: "25708A" }),
        wPara(wRun("Avoid / Negative: ", { pt: 9.2, bold: true, color: "9C3828", mono: true }) + wRun(ap.neg || "", { pt: 9, color: "9C3828", mono: true }), { after: 100, line: 250 })
      ]),

      wPara(wRun(`匯出日期：${today} ｜ 由「主題大富翁設計研究室」自動生成（原生 Word .docx 格式）`, { pt: 8.5, color: "53655C" }), { before: 260, after: 0, align: "right" })
    ];

    const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    ${bodyParts.join("\n")}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>`;

    const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault><w:rPr><w:rFonts w:ascii="Microsoft JhengHei" w:hAnsi="Microsoft JhengHei" w:eastAsia="Microsoft JhengHei" w:cs="Microsoft JhengHei"/><w:sz w:val="21"/><w:szCs w:val="21"/></w:rPr></w:rPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
</w:styles>`;

    const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>`;

    const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>`;

    const docRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

    const coreXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <dc:title>${esc(p.name || "客製化主題大富翁企劃書")}</dc:title>
  <dc:creator>主題大富翁設計研究室</dc:creator>
</cp:coreProperties>`;

    const appXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">
  <Application>Microsoft Office Word</Application>
</Properties>`;

    const enc = new TextEncoder();
    return buildStoredZip([
      { name: "[Content_Types].xml", data: enc.encode(contentTypesXml) },
      { name: "_rels/.rels", data: enc.encode(relsXml) },
      { name: "docProps/core.xml", data: enc.encode(coreXml) },
      { name: "docProps/app.xml", data: enc.encode(appXml) },
      { name: "word/document.xml", data: enc.encode(documentXml) },
      { name: "word/styles.xml", data: enc.encode(stylesXml) },
      { name: "word/_rels/document.xml.rels", data: enc.encode(docRelsXml) }
    ]);
  }

  function exportDocx(p) {
    const bytes = buildDocxBytes(p);
    const blob = new Blob([bytes], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(p.name || "主題大富翁").replace(/[《》\\/:*?"<>|]/g, "")}_企劃書.docx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return { buildProposalInnerHtml, exportStandaloneHtml, exportMarkdown, exportPrintAndPlayBoard, exportDocx, buildDocxBytes, downloadFile };
})();
