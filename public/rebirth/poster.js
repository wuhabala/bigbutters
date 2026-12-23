// public/rebirth/poster.js
// High-DPI Canvas PNG settlement poster renderer — 5 Bespoke Life-Artifact Styles
// Styles: disaster | crown | chill | gallery | secret

import { STAT_META, STAT_KEYS } from './engine.js';

const FONT_SANS = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
const FONT_MONO = 'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace';

const STYLE_THEMES = {
  disaster: {
    headerLabel: 'MEDICAL / INCIDENT RECORD // 终局病历档案',
    struckWord: 'STABLE',
    bg: '#121114',
    card: '#1B191E',
    cardAlt: '#262127',
    ink: '#F5EFE6',
    inkMuted: '#B8ACA4',
    border: '#E6322E',
    shadow: '#000000',
    accentA: '#E6322E',
    accentB: '#FFD21F',
    gradeBg: '#E6322E',
    gradeInk: '#F5EFE6',
    hatch: 'rgba(230,50,46,0.06)',
    chipRelicBg: '#E6322E',
    chipRelicFg: '#F5EFE6',
  },
  crown: {
    headerLabel: 'REBIRTH TIMES // 时代加冕封面',
    struckWord: 'ORDINARY',
    bg: '#E5AA10',
    card: '#FAF4E4',
    cardAlt: '#F0E4C4',
    ink: '#151311',
    inkMuted: '#534730',
    border: '#151311',
    shadow: '#151311',
    accentA: '#D92365',
    accentB: '#004FE0',
    gradeBg: '#151311',
    gradeInk: '#FFD21F',
    hatch: 'rgba(21,19,17,0.045)',
    chipRelicBg: '#D92365',
    chipRelicFg: '#FAF4E4',
  },
  chill: {
    headerLabel: 'POSTCARD FROM LIFE // 人生复古明信片',
    struckWord: 'KPI',
    bg: '#103A39',
    card: '#F4EFE0',
    cardAlt: '#E6DFC8',
    ink: '#141918',
    inkMuted: '#475A56',
    border: '#141918',
    shadow: '#071D1C',
    accentA: '#FF5733',
    accentB: '#27B89C',
    gradeBg: '#27B89C',
    gradeInk: '#102B2A',
    hatch: 'rgba(244,239,224,0.045)',
    chipRelicBg: '#103A39',
    chipRelicFg: '#F4DE44',
  },
  gallery: {
    headerLabel: 'MUSEUM WALL LABEL // 美术馆展签档案',
    struckWord: 'TEMPORARY',
    bg: '#CFCAC0',
    card: '#F0ECE3',
    cardAlt: '#E2DDD2',
    ink: '#191817',
    inkMuted: '#57534C',
    border: '#191817',
    shadow: '#191817',
    accentA: '#005BB5',
    accentB: '#FF3B7F',
    gradeBg: '#005BB5',
    gradeInk: '#F0ECE3',
    hatch: 'rgba(25,24,23,0.04)',
    chipRelicBg: '#005BB5',
    chipRelicFg: '#F0ECE3',
  },
  secret: {
    headerLabel: 'HOLOGRAPHIC ORACLE // 隐藏神谕档案',
    struckWord: 'SCRIPT',
    bg: '#0C0C10',
    card: '#16161D',
    cardAlt: '#21222C',
    ink: '#F5F1E6',
    inkMuted: '#B2B5C6',
    border: '#00F0FF',
    shadow: '#FF3B7F',
    accentA: '#FF3B7F',
    accentB: '#C5F000',
    gradeBg: '#C5F000',
    gradeInk: '#111114',
    hatch: 'rgba(0,240,255,0.045)',
    chipRelicBg: '#FF3B7F',
    chipRelicFg: '#F5F1E6',
  },
};

function wrapLines(ctx, text, maxWidth, maxLines = 4) {
  const chars = [...String(text || '')];
  const lines = [];
  let current = '';
  for (const ch of chars) {
    const test = current + ch;
    if (ctx.measureText(test).width > maxWidth && current.length > 0) {
      lines.push(current);
      current = ch;
      if (lines.length >= maxLines) break;
    } else {
      current = test;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  if (lines.length === maxLines && chars.join('').length > lines.join('').length) {
    lines[maxLines - 1] = lines[maxLines - 1].slice(0, -1) + '…';
  }
  return lines;
}

function drawCrown(ctx, x, y, w, h, fill, stroke, underlineColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(w * 0.08, h * 0.85);
  ctx.lineTo(w * 0.14, h * 0.2);
  ctx.lineTo(w * 0.36, h * 0.58);
  ctx.lineTo(w * 0.5, h * 0.06);
  ctx.lineTo(w * 0.64, h * 0.58);
  ctx.lineTo(w * 0.86, h * 0.2);
  ctx.lineTo(w * 0.92, h * 0.85);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.lineJoin = 'miter';
  ctx.strokeStyle = stroke;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(w * 0.06, h * 0.97);
  ctx.lineTo(w * 0.94, h * 0.94);
  ctx.lineWidth = 5;
  ctx.strokeStyle = underlineColor || '#FF3B7F';
  ctx.stroke();
  ctx.restore();
}

function drawEcgFlatline(ctx, x, y, w, h, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 4.5;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  const mid = y + h * 0.58;
  ctx.moveTo(x, mid);
  ctx.lineTo(x + w * 0.14, mid);
  ctx.lineTo(x + w * 0.17, mid - h * 0.24);
  ctx.lineTo(x + w * 0.2, mid + h * 0.22);
  ctx.lineTo(x + w * 0.23, mid - h * 0.52);
  ctx.lineTo(x + w * 0.26, mid + h * 0.36);
  ctx.lineTo(x + w * 0.29, mid);
  ctx.lineTo(x + w * 0.43, mid);
  ctx.lineTo(x + w * 0.455, mid - h * 0.3);
  ctx.lineTo(x + w * 0.48, mid + h * 0.18);
  ctx.lineTo(x + w * 0.51, mid);
  // Flatline!
  ctx.lineTo(x + w, mid);
  ctx.stroke();

  // Glowing end dot
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x + w - 4, mid, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSeaWaves(ctx, x, y, w, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  for (let i = 0; i <= w; i += 28) {
    const px = x + i;
    if (i === 0) ctx.moveTo(px, y);
    else ctx.quadraticCurveTo(px - 14, y - 9, px, y);
  }
  ctx.stroke();
  ctx.restore();
}

function drawPostmark(ctx, cx, cy, r, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(cx, cy, r - 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = `900 15px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ctx.fillText('AIR MAIL', cx, cy - 4);
  ctx.fillText('REBIRTH', cx, cy + 16);
  ctx.restore();
  ctx.textAlign = 'left';
}

export function renderPosterCanvas(state, content) {
  const W = 1080;
  const H = 1600;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const ending = content.endingsById.get(state.endingId);
  const styleKey = ending.cardStyle && STYLE_THEMES[ending.cardStyle] ? ending.cardStyle : 'gallery';
  const th = STYLE_THEMES[styleKey];
  const era = content.erasById.get(state.eraId);
  const talents = state.talentIds.map((id) => content.talentsById.get(id)).filter(Boolean);
  const relics = (state.relicIds || []).map((id) => content.relicsById?.get(id)).filter(Boolean);
  const tags = state.tags.map((id) => content.tagsById.get(id)).filter(Boolean);

  // Background
  ctx.fillStyle = th.bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle diagonal neo-expressionist hatch texture
  ctx.strokeStyle = th.hatch;
  ctx.lineWidth = 3;
  for (let i = -H; i < W + H; i += 34) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + H, H);
    ctx.stroke();
  }

  // Main collage card frame
  const pad = 52;
  const cw = W - pad * 2;
  const ch = H - pad * 2 - 46;

  // Secret holographic triple offset border!
  if (styleKey === 'secret') {
    ctx.strokeStyle = '#C5F000';
    ctx.lineWidth = 5;
    ctx.strokeRect(pad - 10, pad - 10, cw, ch);
    ctx.strokeStyle = '#FF3B7F';
    ctx.lineWidth = 6;
    ctx.strokeRect(pad + 12, pad + 12, cw, ch);
  } else {
    ctx.fillStyle = th.shadow;
    ctx.fillRect(pad + 14, pad + 14, cw, ch);
  }

  ctx.fillStyle = th.card;
  ctx.fillRect(pad, pad, cw, ch);

  // Style-specific frame embellishments
  if (styleKey === 'gallery') {
    // Cobalt museum binding spine
    ctx.fillStyle = '#005BB5';
    ctx.fillRect(pad, pad, 26, ch);
  } else if (styleKey === 'crown') {
    // Double gilded inner frame (TIME cover)
    ctx.strokeStyle = '#E5AA10';
    ctx.lineWidth = 6;
    ctx.strokeRect(pad + 18, pad + 18, cw - 36, ch - 36);
  } else if (styleKey === 'chill') {
    // Dashed vintage postcard inner frame
    ctx.save();
    ctx.setLineDash([12, 8]);
    ctx.strokeStyle = '#27B89C';
    ctx.lineWidth = 4;
    ctx.strokeRect(pad + 20, pad + 20, cw - 40, ch - 40);
    ctx.restore();
  }

  ctx.lineWidth = 7;
  ctx.strokeStyle = th.border;
  ctx.strokeRect(pad, pad, cw, ch);

  const leftPad = styleKey === 'gallery' ? pad + 56 : pad + 42;
  const contentW = styleKey === 'gallery' ? cw - 98 : cw - 84;

  // Top Header
  drawCrown(ctx, leftPad, pad + 34, 110, 80, ending.stampBg || th.accentB, styleKey === 'secret' ? '#F5F1E6' : th.border, th.accentA);

  ctx.fillStyle = th.ink;
  ctx.font = `900 26px ${FONT_MONO}`;
  ctx.fillText(th.headerLabel, leftPad + 132, pad + 72);

  ctx.fillStyle = th.inkMuted;
  ctx.font = `800 22px ${FONT_MONO}`;
  ctx.fillText(th.struckWord, leftPad + 132, pad + 108);
  const struckW = ctx.measureText(th.struckWord).width;
  ctx.strokeStyle = th.accentA;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(leftPad + 126, pad + 102);
  ctx.lineTo(leftPad + 138 + struckW, pad + 96);
  ctx.stroke();

  if (styleKey === 'chill') {
    drawPostmark(ctx, pad + cw - 96, pad + 82, 42, '#FF5733');
  } else if (styleKey === 'gallery') {
    // Museum catalog plaque
    ctx.fillStyle = '#005BB5';
    ctx.fillRect(pad + cw - 200, pad + 42, 152, 46);
    ctx.fillStyle = '#F0ECE3';
    ctx.font = `900 18px ${FONT_MONO}`;
    ctx.fillText(`CAT.${String(state.score).padStart(4, '0')}`, pad + cw - 184, pad + 72);
  } else {
    ctx.fillStyle = th.ink;
    ctx.font = `900 34px ${FONT_SANS}`;
    ctx.fillText('©', pad + cw - 76, pad + 78);
  }

  // Style Divider (ECG for disaster, waves for chill, double line for crown, crisp rule otherwise)
  const divY = pad + 138;
  if (styleKey === 'disaster') {
    drawEcgFlatline(ctx, leftPad, divY - 24, contentW, 56, '#E6322E');
  } else if (styleKey === 'chill') {
    drawSeaWaves(ctx, leftPad, divY + 8, contentW, '#27B89C');
  } else if (styleKey === 'crown') {
    ctx.strokeStyle = th.border;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(leftPad, divY);
    ctx.lineTo(leftPad + contentW, divY);
    ctx.stroke();
    ctx.strokeStyle = '#D92365';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(leftPad, divY + 9);
    ctx.lineTo(leftPad + contentW, divY + 9);
    ctx.stroke();
  } else {
    ctx.strokeStyle = th.border;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(leftPad, divY);
    ctx.lineTo(leftPad + contentW, divY);
    ctx.stroke();
  }

  // Ending Stamp + Grade Box
  ctx.save();
  ctx.translate(leftPad + 4, pad + 186);
  ctx.rotate(styleKey === 'disaster' ? -0.07 : -0.035);
  ctx.font = `900 25px ${FONT_MONO}`;
  const stampLabel = ending.hidden ? `★ 隐藏神谕 · ${ending.stampText}` : ending.stampText;
  const stampW = Math.max(210, ctx.measureText(stampLabel).width + 44);
  ctx.fillStyle = th.shadow;
  ctx.fillRect(6, 6, stampW, 54);
  ctx.fillStyle = ending.stampBg || th.accentA;
  ctx.fillRect(0, 0, stampW, 54);
  ctx.lineWidth = 4;
  ctx.strokeStyle = styleKey === 'secret' ? '#00F0FF' : th.border;
  ctx.strokeRect(0, 0, stampW, 54);
  ctx.fillStyle = ending.stampInk || '#191817';
  ctx.fillText(stampLabel, 20, 36);
  ctx.restore();

  // Grade Box
  const gx = pad + cw - 208;
  const gy = pad + 168;
  ctx.save();
  ctx.translate(gx, gy);
  ctx.rotate(0.035);
  ctx.fillStyle = th.shadow;
  ctx.fillRect(8, 8, 160, 132);
  ctx.fillStyle = th.gradeBg;
  ctx.fillRect(0, 0, 160, 132);
  ctx.lineWidth = 5;
  ctx.strokeStyle = th.border;
  ctx.strokeRect(0, 0, 160, 132);
  ctx.fillStyle = th.gradeInk;
  ctx.textAlign = 'center';
  ctx.font = `900 64px ${FONT_MONO}`;
  ctx.fillText(state.grade, 80, 74);
  ctx.font = `900 21px ${FONT_MONO}`;
  ctx.fillText(`SCORE ${state.score}`, 80, 112);
  ctx.restore();
  ctx.textAlign = 'left';

  // Ending Title & Subtitle
  let y = pad + 314;
  ctx.font = `900 52px ${FONT_SANS}`;
  const titleLines = wrapLines(ctx, ending.title, contentW - 195, 2);
  for (const line of titleLines) {
    if (styleKey === 'secret') {
      ctx.fillStyle = '#00F0FF';
      ctx.fillText(line, leftPad - 3, y);
      ctx.fillStyle = '#FF3B7F';
      ctx.fillText(line, leftPad + 3, y);
    }
    ctx.fillStyle = th.ink;
    ctx.fillText(line, leftPad, y);
    y += 62;
  }

  ctx.fillStyle = th.inkMuted;
  ctx.font = `800 21px ${FONT_MONO}`;
  ctx.fillText(ending.subtitle, leftPad, y - 6);
  y += 32;

  // Life Meta Strip
  ctx.fillStyle = th.cardAlt;
  ctx.fillRect(leftPad, y, contentW, 60);
  ctx.lineWidth = 3;
  ctx.strokeStyle = th.border;
  ctx.strokeRect(leftPad, y, contentW, 60);
  ctx.fillStyle = th.ink;
  ctx.font = `900 22px ${FONT_SANS}`;
  const metaLine = `享年 ${state.age} 岁 · 「${era?.name || '当代'}」 · ${state.chronicle.length} 幕 · 暴击 ${state.critCount || 0} 次`;
  ctx.fillText(metaLine, leftPad + 18, y + 38);
  y += 88;

  // 4-Stat Gauges (2x2 grid)
  const statBarW = (contentW - 28) / 2;
  const barColors = {
    hp: '#FF3B7F',
    int: '#005BB5',
    wlth: '#E5AA10',
    mind: '#27B89C',
  };
  STAT_KEYS.forEach((k, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const sx = leftPad + col * (statBarW + 28);
    const sy = y + row * 80;
    const meta = STAT_META[k];
    const val = state.stats[k];

    ctx.fillStyle = th.ink;
    ctx.font = `900 23px ${FONT_SANS}`;
    ctx.fillText(`${meta.icon} ${meta.label}`, sx, sy + 22);
    ctx.font = `900 27px ${FONT_MONO}`;
    ctx.textAlign = 'right';
    ctx.fillText(String(val), sx + statBarW, sy + 22);
    ctx.textAlign = 'left';

    ctx.fillStyle = th.cardAlt;
    ctx.fillRect(sx, sy + 34, statBarW, 20);
    ctx.lineWidth = 3;
    ctx.strokeStyle = th.border;
    ctx.strokeRect(sx, sy + 34, statBarW, 20);

    const pct = Math.max(0, Math.min(1, val / 120));
    ctx.fillStyle = barColors[k];
    ctx.fillRect(sx + 2, sy + 36, Math.max(0, (statBarW - 4) * pct), 16);
  });
  y += 182;

  // Talents + Relics + Tags Chips
  ctx.fillStyle = th.inkMuted;
  ctx.font = `900 19px ${FONT_MONO}`;
  ctx.fillText('TALENTS, BLACK MARKET RELICS & TAGS // 构筑与筹码', leftPad, y);
  y += 16;

  const chips = [
    ...relics.slice(0, 4).map((r) => ({ label: `🃏 ${r.name}`, bg: th.chipRelicBg, fg: th.chipRelicFg })),
    ...talents.map((t) => ({ label: `★ ${t.name}`, bg: '#005BB5', fg: '#ECE8DF' })),
    ...tags.slice(0, 6).map((t) => ({
      label: t.label,
      bg: t.negative ? '#E6322E' : '#C5F000',
      fg: t.negative ? '#F5F1E6' : '#191817',
    })),
  ];
  let cx = leftPad;
  let cy = y + 36;
  ctx.font = `800 21px ${FONT_SANS}`;
  for (const chip of chips) {
    const tw = ctx.measureText(chip.label).width + 26;
    if (cx + tw > leftPad + contentW) {
      cx = leftPad;
      cy += 46;
    }
    if (cy > y + 140) break;
    ctx.fillStyle = chip.bg;
    ctx.fillRect(cx, cy - 29, tw, 36);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = th.border;
    ctx.strokeRect(cx, cy - 29, tw, 36);
    ctx.fillStyle = chip.fg;
    ctx.fillText(chip.label, cx + 13, cy - 3);
    cx += tw + 9;
  }
  y = cy + 32;

  // Key Turning Points (3 highlights)
  ctx.fillStyle = th.cardAlt;
  const hlH = 186;
  ctx.fillRect(leftPad, y, contentW, hlH);
  ctx.lineWidth = 3;
  ctx.strokeStyle = th.border;
  ctx.strokeRect(leftPad, y, contentW, hlH);

  ctx.fillStyle = th.inkMuted;
  ctx.font = `900 19px ${FONT_MONO}`;
  ctx.fillText('KEY TURNING POINTS // 人生关键转折', leftPad + 20, y + 34);

  const hls =
    state.highlights.length > 0
      ? state.highlights.slice(-3)
      : state.chronicle.slice(0, 3).map((c) => ({ age: c.age, text: `${c.eventTitle} · ${c.choiceLabel}` }));

  ctx.fillStyle = th.ink;
  ctx.font = `700 22px ${FONT_SANS}`;
  let hy = y + 74;
  for (const h of hls.slice(0, 3)) {
    const line = `[${h.age}岁] ${h.text}`;
    const trimmed = wrapLines(ctx, line, contentW - 44, 1)[0];
    ctx.fillText(trimmed, leftPad + 20, hy);
    hy += 38;
  }
  y += hlH + 24;

  // Epitaph Box
  const epiH = 152;
  ctx.fillStyle = th.cardAlt;
  ctx.fillRect(leftPad, y, contentW, epiH);
  ctx.fillStyle = ending.stampBg || th.accentA;
  ctx.fillRect(leftPad, y, 16, epiH);
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = th.border;
  ctx.strokeRect(leftPad, y, contentW, epiH);

  ctx.fillStyle = th.inkMuted;
  ctx.font = `900 18px ${FONT_MONO}`;
  ctx.fillText('EPITAPH // 专属墓志铭', leftPad + 32, y + 34);

  ctx.fillStyle = th.ink;
  ctx.font = `900 26px ${FONT_SANS}`;
  const epiLines = wrapLines(ctx, `“${ending.epitaph}”`, contentW - 58, 3);
  let ey = y + 74;
  for (const line of epiLines) {
    ctx.fillText(line, leftPad + 32, ey);
    ey += 35;
  }

  // Footer inside card
  const fy = pad + ch - 26;
  ctx.fillStyle = th.inkMuted;
  ctx.font = `900 19px ${FONT_MONO}`;
  ctx.fillText('© BIGBUTTERS · bigbutters.top/rebirth/', leftPad, fy);
  ctx.textAlign = 'right';
  ctx.fillText(`STYLE: ${styleKey.toUpperCase()} · REBIRTH V2`, leftPad + contentW, fy);
  ctx.textAlign = 'left';

  // Bottom 5-Act Palette Strip outside card
  const stripY = H - 46;
  const stripColors = ['#E8DEC8', '#E5AA10', '#131316', '#103A39', '#CFCAC0'];
  const sw = W / 5;
  stripColors.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(i * sw, stripY, sw + 1, 46);
  });
  ctx.strokeStyle = th.border;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, stripY);
  ctx.lineTo(W, stripY);
  ctx.stroke();

  return canvas;
}

export function exportPosterPng(state, content) {
  const canvas = renderPosterCanvas(state, content);
  const dataUrl = canvas.toDataURL('image/png');
  const filename = `rebirth-${state.grade}-${state.age}y-${Date.now().toString(36)}.png`;

  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  return { dataUrl, filename };
}
