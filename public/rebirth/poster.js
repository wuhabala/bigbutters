// public/rebirth/poster.js
// High-DPI Canvas PNG settlement poster renderer (zero external fonts/assets)

import { STAT_META, STAT_KEYS } from './engine.js';

const FONT_SANS = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
const FONT_MONO = 'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace';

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

function drawCrown(ctx, x, y, w, h, fill, stroke) {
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
  ctx.strokeStyle = '#FF3B7F';
  ctx.stroke();
  ctx.restore();
}

export function renderPosterCanvas(state, content) {
  const W = 1080;
  const H = 1560;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const ending = content.endingsById.get(state.endingId);
  const era = content.erasById.get(state.eraId);
  const talents = state.talentIds.map((id) => content.talentsById.get(id)).filter(Boolean);
  const tags = state.tags.map((id) => content.tagsById.get(id)).filter(Boolean);

  // Determine poster palette theme (ACT V smoke plaster by default; special dark-gold for hidden SAMO)
  const isDarkPoster = ending.id === 'end_hidden_samo' || ending.id === 'end_burnout_void';
  const bgColor = isDarkPoster ? '#131316' : '#CFCAC0';
  const cardColor = isDarkPoster ? '#1E2026' : '#ECE8DF';
  const cardAlt = isDarkPoster ? '#272A33' : '#DFDAD0';
  const ink = isDarkPoster ? '#F5F1E6' : '#191817';
  const inkMuted = isDarkPoster ? '#B6B1A6' : '#524F49';
  const border = isDarkPoster ? '#F5F1E6' : '#191817';
  const shadow = isDarkPoster ? '#000000' : '#191817';

  // Background
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, W, H);

  // Subtle diagonal neo-expressionist hatch texture
  ctx.strokeStyle = isDarkPoster ? 'rgba(245,241,230,0.035)' : 'rgba(25,24,23,0.04)';
  ctx.lineWidth = 3;
  for (let i = -H; i < W + H; i += 36) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + H, H);
    ctx.stroke();
  }

  // Main collage card frame
  const pad = 54;
  const cw = W - pad * 2;
  const ch = H - pad * 2 - 42;
  ctx.fillStyle = shadow;
  ctx.fillRect(pad + 14, pad + 14, cw, ch);
  ctx.fillStyle = cardColor;
  ctx.fillRect(pad, pad, cw, ch);
  ctx.lineWidth = 7;
  ctx.strokeStyle = border;
  ctx.strokeRect(pad, pad, cw, ch);

  // Top Header: Crown + REBIRTH ARCHIVE + Crossed-out ORDINARY
  drawCrown(ctx, pad + 38, pad + 32, 118, 86, ending.stampBg || '#C5F000', border);

  ctx.fillStyle = ink;
  ctx.font = `900 32px ${FONT_MONO}`;
  ctx.fillText('REBIRTH · ACT V ARCHIVE', pad + 178, pad + 72);

  ctx.fillStyle = inkMuted;
  ctx.font = `800 22px ${FONT_MONO}`;
  ctx.fillText('ORDINARY', pad + 178, pad + 110);
  // Strike-through line on ORDINARY
  ctx.strokeStyle = '#FF3B7F';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(pad + 172, pad + 104);
  ctx.lineTo(pad + 305, pad + 98);
  ctx.stroke();

  ctx.fillStyle = ink;
  ctx.font = `900 34px ${FONT_SANS}`;
  ctx.fillText('©', pad + cw - 76, pad + 78);

  // Divider
  ctx.strokeStyle = border;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(pad + 36, pad + 142);
  ctx.lineTo(pad + cw - 36, pad + 142);
  ctx.stroke();

  // Ending Stamp (tilted) + Grade Box on right
  ctx.save();
  ctx.translate(pad + 44, pad + 188);
  ctx.rotate(-0.04);
  ctx.font = `900 26px ${FONT_MONO}`;
  const stampLabel = ending.hidden ? `★ 隐藏彩蛋 · ${ending.stampText}` : ending.stampText;
  const stampW = Math.max(210, ctx.measureText(stampLabel).width + 46);
  ctx.fillStyle = shadow;
  ctx.fillRect(6, 6, stampW, 56);
  ctx.fillStyle = ending.stampBg || '#FF3B7F';
  ctx.fillRect(0, 0, stampW, 56);
  ctx.lineWidth = 4;
  ctx.strokeStyle = border;
  ctx.strokeRect(0, 0, stampW, 56);
  ctx.fillStyle = ending.stampInk || '#191817';
  ctx.fillText(stampLabel, 22, 38);
  ctx.restore();

  // Grade Box
  const gx = pad + cw - 208;
  const gy = pad + 166;
  ctx.save();
  ctx.translate(gx, gy);
  ctx.rotate(0.035);
  ctx.fillStyle = shadow;
  ctx.fillRect(8, 8, 162, 134);
  ctx.fillStyle = isDarkPoster ? '#FFD21F' : '#C5F000';
  ctx.fillRect(0, 0, 162, 134);
  ctx.lineWidth = 5;
  ctx.strokeStyle = border;
  ctx.strokeRect(0, 0, 162, 134);
  ctx.fillStyle = '#191817';
  ctx.textAlign = 'center';
  ctx.font = `900 66px ${FONT_MONO}`;
  ctx.fillText(state.grade, 81, 76);
  ctx.font = `900 22px ${FONT_MONO}`;
  ctx.fillText(`SCORE ${state.score}`, 81, 114);
  ctx.restore();
  ctx.textAlign = 'left';

  // Ending Title & Subtitle
  ctx.fillStyle = ink;
  ctx.font = `900 54px ${FONT_SANS}`;
  const titleLines = wrapLines(ctx, ending.title, cw - 255, 2);
  let y = pad + 318;
  for (const line of titleLines) {
    ctx.fillText(line, pad + 40, y);
    y += 64;
  }

  ctx.fillStyle = inkMuted;
  ctx.font = `800 22px ${FONT_MONO}`;
  ctx.fillText(ending.subtitle, pad + 40, y - 6);
  y += 34;

  // Life Meta Strip: Age, Era, Turns
  ctx.fillStyle = cardAlt;
  ctx.fillRect(pad + 40, y, cw - 80, 62);
  ctx.lineWidth = 3;
  ctx.strokeStyle = border;
  ctx.strokeRect(pad + 40, y, cw - 80, 62);
  ctx.fillStyle = ink;
  ctx.font = `900 24px ${FONT_SANS}`;
  const metaLine = `享年 ${state.age} 岁  ·  时代「${era?.name || '当代'}」  ·  共历 ${state.chronicle.length} 幕`;
  ctx.fillText(metaLine, pad + 62, y + 40);
  y += 92;

  // 4-Stat Gauges (2x2 grid)
  const statBarW = (cw - 110) / 2;
  const barColors = {
    hp: '#FF3B7F',
    int: '#005BB5',
    wlth: '#E5AA10',
    mind: '#27B89C',
  };
  STAT_KEYS.forEach((k, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const sx = pad + 40 + col * (statBarW + 30);
    const sy = y + row * 82;
    const meta = STAT_META[k];
    const val = state.stats[k];

    ctx.fillStyle = ink;
    ctx.font = `900 24px ${FONT_SANS}`;
    ctx.fillText(`${meta.icon} ${meta.label}`, sx, sy + 24);
    ctx.font = `900 28px ${FONT_MONO}`;
    ctx.textAlign = 'right';
    ctx.fillText(String(val), sx + statBarW, sy + 24);
    ctx.textAlign = 'left';

    // Track
    ctx.fillStyle = cardAlt;
    ctx.fillRect(sx, sy + 36, statBarW, 22);
    ctx.lineWidth = 3;
    ctx.strokeStyle = border;
    ctx.strokeRect(sx, sy + 36, statBarW, 22);

    // Fill
    const pct = Math.max(0, Math.min(1, val / 120));
    ctx.fillStyle = barColors[k];
    ctx.fillRect(sx + 2, sy + 38, Math.max(0, (statBarW - 4) * pct), 18);
  });
  y += 186;

  // Talents + Tags Collage Chips
  ctx.fillStyle = inkMuted;
  ctx.font = `900 20px ${FONT_MONO}`;
  ctx.fillText('BUILD TALENTS & RELIC TAGS // 局内天赋与词条', pad + 40, y);
  y += 18;

  const chips = [
    ...talents.map((t) => ({ label: `★ ${t.name}`, bg: '#005BB5', fg: '#ECE8DF' })),
    ...tags.slice(0, 8).map((t) => ({ label: t.label, bg: '#C5F000', fg: '#191817' })),
  ];
  let cx = pad + 40;
  let cy = y + 36;
  ctx.font = `800 22px ${FONT_SANS}`;
  for (const chip of chips) {
    const tw = ctx.measureText(chip.label).width + 28;
    if (cx + tw > pad + cw - 40) {
      cx = pad + 40;
      cy += 48;
    }
    if (cy > y + 144) break;
    ctx.fillStyle = chip.bg;
    ctx.fillRect(cx, cy - 30, tw, 38);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = border;
    ctx.strokeRect(cx, cy - 30, tw, 38);
    ctx.fillStyle = chip.fg;
    ctx.fillText(chip.label, cx + 14, cy - 3);
    cx += tw + 10;
  }
  y = cy + 32;

  // Key Turning Points (3 highlights)
  ctx.fillStyle = cardAlt;
  const hlH = 190;
  ctx.fillRect(pad + 40, y, cw - 80, hlH);
  ctx.lineWidth = 3;
  ctx.strokeStyle = border;
  ctx.strokeRect(pad + 40, y, cw - 80, hlH);

  ctx.fillStyle = inkMuted;
  ctx.font = `900 20px ${FONT_MONO}`;
  ctx.fillText('KEY TURNING POINTS // 人生关键转折', pad + 62, y + 36);

  const hls =
    state.highlights.length > 0
      ? state.highlights.slice(-3)
      : state.chronicle.slice(0, 3).map((c) => ({ age: c.age, text: `${c.eventTitle} · ${c.choiceLabel}` }));

  ctx.fillStyle = ink;
  ctx.font = `700 23px ${FONT_SANS}`;
  let hy = y + 76;
  for (const h of hls.slice(0, 3)) {
    const line = `[${h.age}岁] ${h.text}`;
    const trimmed = wrapLines(ctx, line, cw - 128, 1)[0];
    ctx.fillText(trimmed, pad + 62, hy);
    hy += 40;
  }
  y += hlH + 26;

  // Epitaph Box
  const epiH = 152;
  ctx.fillStyle = cardAlt;
  ctx.fillRect(pad + 40, y, cw - 80, epiH);
  ctx.fillStyle = ending.stampBg || '#FF3B7F';
  ctx.fillRect(pad + 40, y, 16, epiH);
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = border;
  ctx.strokeRect(pad + 40, y, cw - 80, epiH);

  ctx.fillStyle = inkMuted;
  ctx.font = `900 18px ${FONT_MONO}`;
  ctx.fillText('EPITAPH // 专属墓志铭', pad + 74, y + 34);

  ctx.fillStyle = ink;
  ctx.font = `900 27px ${FONT_SANS}`;
  const epiLines = wrapLines(ctx, `“${ending.epitaph}”`, cw - 144, 3);
  let ey = y + 74;
  for (const line of epiLines) {
    ctx.fillText(line, pad + 74, ey);
    ey += 36;
  }

  // Footer inside card
  const fy = pad + ch - 26;
  ctx.fillStyle = inkMuted;
  ctx.font = `900 20px ${FONT_MONO}`;
  ctx.fillText('© BIGBUTTERS · bigbutters.top/rebirth/', pad + 40, fy);
  ctx.textAlign = 'right';
  ctx.fillText('FIVE-ACT BASQUIAT ROGUELIKE', pad + cw - 40, fy);
  ctx.textAlign = 'left';

  // Bottom 5-Act Palette Strip outside card
  const stripY = H - 46;
  const stripColors = ['#E8DEC8', '#E5AA10', '#131316', '#103A39', '#CFCAC0'];
  const sw = W / 5;
  stripColors.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(i * sw, stripY, sw + 1, 46);
  });
  ctx.strokeStyle = border;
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
