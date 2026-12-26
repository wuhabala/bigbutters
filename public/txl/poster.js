// public/txl/poster.js
// 生成「0.08km 人生鉴定书」分享长图（Canvas 2D 纯前端零依赖）+ 文案拼接

import { STAT_KEYS, STAT_META } from './data/meta.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 4) {
  const chars = [...String(text || '')];
  let line = '';
  let lines = 0;
  for (let i = 0; i < chars.length; i++) {
    const test = line + chars[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      lines += 1;
      if (lines >= maxLines) {
        ctx.fillText(line.slice(0, -1) + '…', x, y);
        return y + lineHeight;
      }
      ctx.fillText(line, x, y);
      line = chars[i];
      y += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

export function buildShareText(state, summary) {
  const chainText = summary.speciesChain.map((s) => `${s.emoji}${s.name}`).join(' → ');
  const roleText =
    state.originRole !== state.role
      ? `${summary.originRole.name} → ${summary.finalRole.name}`
      : summary.finalRole.name;
  const tagLine = summary.tags.length ? summary.tags.slice(0, 6).map((t) => `#${t}`).join(' ') : '#深夜小蓝原住民';
  const topHighlight = summary.highlights.length
    ? `\n高光名场面：「${summary.highlights[summary.highlights.length - 1].text}」`
    : '';

  return [
    `【0.08km 人生鉴定书】`,
    `我刚在《0.08km》刷完 ${state.timeline.length} 回合，活到了 ${state.age} 岁！`,
    `最终称号：${summary.ending.title}（评级 ${summary.grade} / 总分 ${summary.score}）`,
    `物种轨迹：${chainText} ｜ 型号：${roleText}`,
    `五维：天菜 ${state.face} · 名媛 ${state.clout} · 淋力 ${state.diva} · 道心 ${state.san} · 浪值 ${state.wild}`,
    `状态：柜门「${state.closet}」${state.shield ? ` · 防护「${state.shield}」` : ''}`,
    `金句：${summary.ending.quote}${topHighlight}`,
    tagLine,
    `深夜刷新档案，看看你能刷到哪个结局：https://bigbutters.top/txl/`,
  ].join('\n');
}

export function renderCertificateCanvas(state, summary) {
  const W = 900;
  const H = 1380;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const font = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif';

  // 深炭黑霓虹背景
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, '#07090F');
  bgGrad.addColorStop(0.5, '#0D1220');
  bgGrad.addColorStop(1, '#120C1E');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // 顶部与底部霓虹光晕
  const g1 = ctx.createRadialGradient(140, 120, 20, 140, 120, 380);
  g1.addColorStop(0, 'rgba(0, 229, 255, 0.22)');
  g1.addColorStop(1, 'rgba(0, 229, 255, 0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, W, 560);

  const g2 = ctx.createRadialGradient(W - 120, H - 180, 20, W - 120, H - 180, 420);
  g2.addColorStop(0, 'rgba(255, 46, 147, 0.22)');
  g2.addColorStop(1, 'rgba(255, 46, 147, 0)');
  ctx.fillStyle = g2;
  ctx.fillRect(0, H - 640, W, 640);

  // 外边框
  roundRect(ctx, 28, 28, W - 56, H - 56, 32);
  ctx.strokeStyle = summary.ending.accent || '#00E5FF';
  ctx.lineWidth = 3;
  ctx.stroke();

  // 顶部状态条
  const badgeText = '● 0.08km 人生鉴定书';
  ctx.font = `700 20px ${font}`;
  const badgeW = Math.ceil(ctx.measureText(badgeText).width) + 44;
  ctx.fillStyle = 'rgba(0, 229, 255, 0.14)';
  roundRect(ctx, 64, 66, badgeW, 42, 21);
  ctx.fill();
  ctx.fillStyle = '#00E5FF';
  ctx.fillText(badgeText, 86, 94);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#8B9BB4';
  ctx.font = `600 20px ${font}`;
  ctx.fillText(`享年 ${state.age} 岁 · 共 ${state.timeline.length} 回合`, W - 64, 94);
  ctx.textAlign = 'left';

  // 评级印章
  ctx.save();
  ctx.translate(W - 148, 218);
  ctx.rotate(-0.14);
  ctx.strokeStyle = summary.ending.accent || '#FF2E93';
  ctx.lineWidth = 7;
  roundRect(ctx, -64, -64, 128, 128, 22);
  ctx.stroke();
  ctx.fillStyle = 'rgba(9, 11, 16, 0.72)';
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.font = `900 76px ${font}`;
  ctx.fillStyle = summary.ending.accent || '#FF2E93';
  ctx.fillText(summary.grade, 0, 24);
  ctx.font = `700 16px ${font}`;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(`${summary.score} 分`, 0, 50);
  ctx.restore();

  // 主标题
  ctx.textAlign = 'left';
  ctx.font = `700 22px ${font}`;
  ctx.fillStyle = '#FF2E93';
  ctx.fillText(summary.ending.badge || '终局认证', 64, 174);

  ctx.font = `900 48px ${font}`;
  ctx.fillStyle = '#FFFFFF';
  wrapText(ctx, summary.ending.title, 64, 232, W - 260, 58, 2);

  // 物种演变轨迹 + 型号卡片
  roundRect(ctx, 64, 306, W - 128, 112, 22);
  ctx.fillStyle = 'rgba(20, 27, 41, 0.92)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const chainStr = summary.speciesChain.map((s) => `${s.emoji} ${s.name}`).join('  →  ');
  ctx.font = `600 19px ${font}`;
  ctx.fillStyle = '#8B9BB4';
  ctx.fillText('物种轨迹', 92, 344);
  ctx.fillText('型号 / 柜门', 520, 344);

  ctx.font = `800 26px ${font}`;
  ctx.fillStyle = '#00E5FF';
  ctx.fillText(chainStr, 92, 386);

  const roleStr =
    state.originRole !== state.role
      ? `${summary.originRole.name} → ${summary.finalRole.name}`
      : summary.finalRole.name;
  ctx.fillStyle = '#A3FF12';
  ctx.fillText(`${roleStr} · ${state.closet}`, 520, 386);

  // 五维数值条
  let barY = 468;
  ctx.font = `700 22px ${font}`;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('五维属性总览', 64, barY);
  barY += 28;

  for (const key of STAT_KEYS) {
    const meta = STAT_META[key];
    const val = state[key];
    ctx.font = `700 22px ${font}`;
    ctx.fillStyle = '#DCE4F0';
    ctx.fillText(meta.label, 64, barY + 26);

    const bx = 180;
    const bw = W - 320;
    const bh = 22;
    roundRect(ctx, bx, barY + 8, bw, bh, 11);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fill();

    const fw = Math.max(12, Math.round((bw * Math.max(0, Math.min(100, val))) / 100));
    roundRect(ctx, bx, barY + 8, fw, bh, 11);
    ctx.fillStyle = meta.color;
    ctx.fill();

    ctx.textAlign = 'right';
    ctx.font = `800 24px ${font}`;
    ctx.fillStyle = meta.color;
    ctx.fillText(String(val), W - 64, barY + 28);
    ctx.textAlign = 'left';
    barY += 54;
  }

  // 判词摘要框
  const boxY = barY + 20;
  roundRect(ctx, 64, boxY, W - 128, 178, 22);
  ctx.fillStyle = 'rgba(255, 46, 147, 0.08)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 46, 147, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.font = `600 23px ${font}`;
  ctx.fillStyle = '#F2F5FA';
  wrapText(ctx, summary.ending.summary, 94, boxY + 46, W - 188, 36, 4);

  // 金句
  ctx.font = `700 25px ${font}`;
  ctx.fillStyle = '#FFD166';
  wrapText(ctx, summary.ending.quote, 64, boxY + 228, W - 128, 36, 2);

  // 一生高光名场面
  let hlY = boxY + 306;
  ctx.font = `700 20px ${font}`;
  ctx.fillStyle = '#00E5FF';
  ctx.fillText('一生高光名场面', 64, hlY);
  hlY += 32;

  const hls = summary.highlights.length
    ? summary.highlights.slice(-3)
    : [{ age: state.age, text: '平安活到终局，在凌晨一点的小蓝软件里留下传说。' }];
  ctx.font = `500 20px ${font}`;
  ctx.fillStyle = '#C9D3E4';
  for (const h of hls) {
    ctx.fillText(`• [${h.age}岁] ${h.text.slice(0, 34)}${h.text.length > 34 ? '…' : ''}`, 64, hlY);
    hlY += 34;
  }

  // 标签
  let tagX = 64;
  const tagY = H - 152;
  ctx.font = `700 18px ${font}`;
  const displayTags = [
    ...(state.shield ? [`🛡️ ${state.shield}`] : []),
    ...summary.tags.slice(0, 4).map((t) => `#${t}`),
  ];
  for (const tg of displayTags) {
    const tw = ctx.measureText(tg).width + 28;
    if (tagX + tw > W - 64) break;
    roundRect(ctx, tagX, tagY, tw, 36, 18);
    ctx.fillStyle = 'rgba(163, 255, 18, 0.14)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(163, 255, 18, 0.45)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#A3FF12';
    ctx.fillText(tg, tagX + 14, tagY + 24);
    tagX += tw + 12;
  }

  // 页脚水印
  ctx.fillStyle = '#6C7A93';
  ctx.font = `600 18px ${font}`;
  ctx.fillText('《0.08km》 · 深夜刷新档案', 64, H - 64);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#00E5FF';
  ctx.font = `700 19px ${font}`;
  ctx.fillText('bigbutters.top/txl/', W - 64, H - 64);
  ctx.textAlign = 'left';

  return canvas;
}
