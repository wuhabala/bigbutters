// public/txl/app.js
// 《重生之我是gay佬》V1 — 主界面交互控制器

import {
  ACTS,
  ENDINGS,
  MAX_TURNS,
  ROLES,
  SPECIES,
  STAT_KEYS,
  STAT_META,
  computeRunSummary,
  createInitialState,
  drawTalentPool,
  getActForTurn,
  getRoleById,
  getSpeciesById,
  getTalentById,
  loadCodex,
  pickNextEvent,
  previewCheck,
  resetCodex,
  resolveChoice,
  rollRandomBuild,
  saveRunToCodex,
} from './engine.js';
import { SLANG_GLOSSARY, getComboVerdict } from './data/meta.js';
import { buildShareText, renderCertificateCanvas } from './poster.js';

const app = {
  selectedSpeciesId: 'monkey',
  selectedRoleId: 'bottom',
  talentPool: [],
  selectedTalentIds: [],
  state: null,
  currentEvent: null,
  pendingResult: null,
  lastSummary: null,
  glossaryCategory: '全部',
  glossaryQuery: '',
  codex: loadCodex(),
};

const $ = (id) => document.getElementById(id);

function showToast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => el.classList.add('hidden'), 2400);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function setView(viewName) {
  const views = ['setup', 'talents', 'game', 'ending'];
  for (const v of views) {
    $(`view-${v}`).classList.toggle('hidden', v !== viewName);
  }
  $('btn-back-home').classList.toggle('hidden', viewName === 'setup');
  if (viewName !== 'game') {
    $('danger-edge').classList.remove('active');
    $('fx-float-layer').innerHTML = '';
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function refreshCodexBadge() {
  app.codex = loadCodex();
  const unlocked = Object.keys(app.codex.unlockedEndings).length;
  $('codex-count-badge').textContent = `${unlocked}/${ENDINGS.length}`;
}

// ==================== 动效辅助 ====================

function triggerShake() {
  const shell = $('app-shell');
  shell.classList.remove('shake');
  void shell.offsetWidth;
  shell.classList.add('shake');
}

function triggerStamp(text, vfx = 'normal') {
  if (!text) return;
  const overlay = $('stamp-overlay');
  const badge = $('stamp-badge');
  badge.textContent = text;
  badge.className = `stamp-badge vfx-${vfx}`;
  overlay.classList.remove('hidden');
  clearTimeout(triggerStamp._timer);
  triggerStamp._timer = setTimeout(() => overlay.classList.add('hidden'), 980);
}

function spawnFloatingDeltas(delta) {
  const layer = $('fx-float-layer');
  const entries = STAT_KEYS.map((k) => [k, delta?.[k] || 0]).filter(([, v]) => v !== 0);
  entries.forEach(([k, v], idx) => {
    const el = document.createElement('div');
    el.className = 'float-delta';
    const meta = STAT_META[k];
    el.style.color = v > 0 ? (k === 'wild' ? '#FF5E3A' : meta.color) : '#FF2E93';
    el.style.left = `${34 + (idx * 14) % 36}%`;
    el.style.top = `${44 + (idx % 2) * 5}%`;
    el.style.animationDelay = `${idx * 70}ms`;
    el.textContent = `${meta.short} ${v > 0 ? '+' : ''}${v}`;
    layer.appendChild(el);
    setTimeout(() => el.remove(), 1450);
  });
}

function showActBanner(actObj) {
  if (!actObj) return;
  const banner = $('act-banner');
  $('act-banner-roman').textContent = actObj.roman;
  $('act-banner-title').textContent = actObj.name;
  $('act-banner-vibe').textContent = actObj.vibe;
  banner.classList.remove('hidden');
  clearTimeout(showActBanner._timer);
  showActBanner._timer = setTimeout(() => banner.classList.add('hidden'), 1750);
}

// ==================== 视图 1：开局建号 ====================

function renderSpeciesGrid() {
  const grid = $('species-grid');
  grid.innerHTML = SPECIES.map((sp) => {
    const isSel = sp.id === app.selectedSpeciesId;
    const played = app.codex.playedSpecies.includes(sp.id);
    return `
      <button type="button" class="sp-card ${isSel ? 'selected' : ''}" data-species="${sp.id}" aria-pressed="${isSel}">
        <div class="sp-top">
          <span class="sp-name-row">
            <span class="sp-emoji">${sp.emoji}</span>
            <span class="sp-name">${escapeHtml(sp.name)}</span>
          </span>
          ${played ? '<span class="sp-collected-dot" title="已体验过"></span>' : ''}
        </div>
        <div class="sp-tag">${escapeHtml(sp.tag)} <span class="sp-spec">· ${escapeHtml(sp.bodySpec)}</span></div>
        <div class="sp-blurb">${escapeHtml(sp.blurb)}</div>
        <div class="sp-passive">【${escapeHtml(sp.passiveName)}】</div>
      </button>
    `;
  }).join('');

  grid.querySelectorAll('[data-species]').forEach((btn) => {
    btn.addEventListener('click', () => {
      app.selectedSpeciesId = btn.dataset.species;
      renderSetup();
    });
  });
}

function renderRoleGrid() {
  const grid = $('role-grid');
  grid.innerHTML = ROLES.map((ro) => {
    const isSel = ro.id === app.selectedRoleId;
    return `
      <button type="button" class="role-card ${isSel ? 'selected' : ''}" style="--role-color:${ro.color}" data-role="${ro.id}" aria-pressed="${isSel}">
        <div class="role-name">${escapeHtml(ro.name)}</div>
        <span class="role-badge">${escapeHtml(ro.badge)}</span>
        <div class="role-desc">${escapeHtml(ro.desc)}</div>
      </button>
    `;
  }).join('');

  grid.querySelectorAll('[data-role]').forEach((btn) => {
    btn.addEventListener('click', () => {
      app.selectedRoleId = btn.dataset.role;
      renderSetup();
    });
  });
}

function renderVerdictBox() {
  const sp = getSpeciesById(app.selectedSpeciesId);
  const ro = getRoleById(app.selectedRoleId);
  $('species-selected-label').textContent = `当前：${sp.emoji} ${sp.name} × ${ro.name}`;
  $('verdict-passive-chip').textContent = `被动【${sp.passiveName}】`;
  $('verdict-text').textContent = getComboVerdict(sp.id, ro.id);

  const preview = STAT_KEYS.map((k) => {
    const meta = STAT_META[k];
    const val = Math.max(0, Math.min(100, (sp.stats[k] ?? 50) + (ro.statMods[k] || 0)));
    return `
      <div class="pstat">
        <div class="pstat-label">${meta.label}</div>
        <div class="pstat-val" style="color:${meta.color}">${val}</div>
      </div>
    `;
  }).join('');
  $('preview-stats').innerHTML = preview;
}

function renderSetup() {
  refreshCodexBadge();
  renderSpeciesGrid();
  renderRoleGrid();
  renderVerdictBox();
}

function handleRandomBuild() {
  const pick = rollRandomBuild();
  app.selectedSpeciesId = pick.speciesId;
  app.selectedRoleId = pick.roleId;
  renderSetup();
  const sp = getSpeciesById(pick.speciesId);
  const ro = getRoleById(pick.roleId);
  triggerStamp(`${sp.emoji} ${sp.name} × ${ro.name}`, 'awaken');
  showToast(`🎲 随机投胎：${sp.name} × ${ro.name}`);
}

// ==================== 视图 2：15 天赋抽 6 选 3 ====================

function openTalentDraft() {
  app.talentPool = drawTalentPool(6);
  app.selectedTalentIds = [];
  renderTalentDraft();
  setView('talents');
}

function renderTalentDraft() {
  const sp = getSpeciesById(app.selectedSpeciesId);
  const ro = getRoleById(app.selectedRoleId);
  $('talent-combo-line').innerHTML = `
    <span class="combo-pill">${sp.emoji} ${escapeHtml(sp.name)} · ${escapeHtml(sp.tag)}</span>
    <span class="combo-pill role">${escapeHtml(ro.name)} · ${escapeHtml(ro.badge)}</span>
  `;
  $('talent-verdict-recap').textContent = getComboVerdict(sp.id, ro.id);
  $('talent-picked-count').textContent = `已选 ${app.selectedTalentIds.length} / 3`;

  const grid = $('talent-grid');
  grid.innerHTML = app.talentPool.map((t) => {
    const sel = app.selectedTalentIds.includes(t.id);
    return `
      <button type="button" class="talent-card ${sel ? 'selected' : ''}" data-talent="${t.id}" aria-pressed="${sel}">
        <div class="talent-head">
          <span class="talent-title">${t.emoji} ${escapeHtml(t.name)}</span>
          <span class="rarity-tag rarity-${t.rarity}">${t.rarity}</span>
        </div>
        <div class="talent-desc">${escapeHtml(t.desc)}</div>
      </button>
    `;
  }).join('');

  grid.querySelectorAll('[data-talent]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.talent;
      const idx = app.selectedTalentIds.indexOf(id);
      if (idx >= 0) {
        app.selectedTalentIds.splice(idx, 1);
      } else {
        if (app.selectedTalentIds.length >= 3) {
          showToast('最多只能带 3 个天赋哦');
          return;
        }
        app.selectedTalentIds.push(id);
      }
      renderTalentDraft();
    });
  });

  $('btn-start-run').disabled = app.selectedTalentIds.length !== 3;
}

// ==================== 视图 3：局内主循环 ====================

function startRun() {
  app.state = createInitialState({
    speciesId: app.selectedSpeciesId,
    roleId: app.selectedRoleId,
    talentIds: app.selectedTalentIds,
  });
  app.pendingResult = null;
  app.lastSummary = null;
  app.currentEvent = pickNextEvent(app.state);
  setView('game');
  renderHud();
  renderEventCard();
  showActBanner(ACTS[0]);
}

function renderHud() {
  const s = app.state;
  const actObj = getActForTurn(s.turn);
  const sp = getSpeciesById(s.species);
  const ro = getRoleById(s.role);

  $('hud-act').textContent = `${actObj.roman} · 第${actObj.id}幕`;
  $('hud-age').textContent = `${s.age} 岁`;
  $('hud-turn').textContent = `回合 ${Math.min(s.turn, MAX_TURNS)} / ${MAX_TURNS}`;

  const pills = [
    `<span class="st-pill species">${sp.emoji} ${escapeHtml(sp.name)} · ${escapeHtml(ro.name)}</span>`,
    `<span class="st-pill closet">🚪 ${escapeHtml(s.closet)}</span>`,
  ];
  if (s.shield) {
    pills.push(`<span class="st-pill shield">🛡️ ${escapeHtml(s.shield)}</span>`);
  }
  $('hud-status-pills').innerHTML = pills.join('');

  $('hud-stats').innerHTML = STAT_KEYS.map((k) => {
    const meta = STAT_META[k];
    const val = s[k];
    const isWarn = (k === 'san' && val <= 25) || (k === 'wild' && val >= 72);
    return `
      <div class="stat-meter ${isWarn ? 'warn' : ''}">
        <div class="stat-meter-head">
          <span class="stat-meter-label">${meta.short}</span>
          <span class="stat-meter-num" style="color:${meta.color}">${val}</span>
        </div>
        <div class="stat-track">
          <div class="stat-fill" style="width:${val}%;background:${meta.color}"></div>
        </div>
      </div>
    `;
  }).join('');

  const tagsEl = $('hud-tags');
  if (s.tags.length > 0) {
    tagsEl.classList.remove('hidden');
    tagsEl.innerHTML = s.tags.map((t) => `<span class="tag-chip">#${escapeHtml(t)}</span>`).join('');
  } else {
    tagsEl.classList.add('hidden');
    tagsEl.innerHTML = '';
  }

  const danger = s.san <= 25 || s.wild >= 78;
  $('danger-edge').classList.toggle('active', danger);
}

const CAT_AVATAR = {
  landmark: '🔥',
  dungeon: '🌃',
  species: '🧬',
  evolve: '⚡',
  role: '🎭',
  chain: '🕸️',
  wild: '🍸',
  general: '💬',
};

function renderEventCard() {
  const ev = app.currentEvent;
  const meta = ev.meta || {};
  $('ev-avatar-emoji').textContent = CAT_AVATAR[ev.category] || '💬';
  $('ev-distance').textContent = meta.distance || '0.3km';
  $('ev-status').textContent = meta.status || '刚刚活跃';
  $('ev-profile').textContent = meta.profile || '深夜小蓝常驻';

  const badge = $('ev-badge');
  badge.textContent = meta.badge || '圈内日常';
  badge.className = `ev-badge cat-${ev.category || 'general'}`;

  $('ev-location').textContent = meta.location ? `📍 ${meta.location}` : '📍 城市深夜';
  $('ev-title').textContent = ev.title;
  $('ev-body').textContent = ev.body;

  $('result-panel').classList.add('hidden');
  const list = $('choices-list');
  list.classList.remove('hidden');

  list.innerHTML = ev.choices.map((c, idx) => {
    const chk = previewCheck(app.state, c);
    let checkHtml = '';
    if (chk.hasCheck) {
      if (chk.isBypass) {
        checkHtml = `<span class="c-pill bypass">✅ 免检 · ${escapeHtml(chk.bypassLabel)}</span>`;
      } else {
        const cls = chk.chance >= 68 ? 'check-high' : chk.chance >= 45 ? 'check-mid' : 'check-low';
        checkHtml = `<span class="c-pill ${cls}">🎲 ${escapeHtml(chk.statLabel)} ${chk.chance}%</span>`;
      }
    }
    const tagHtml = c.tag ? `<span class="c-pill tag">${escapeHtml(c.tag)}</span>` : '';
    return `
      <button type="button" class="choice-btn" data-choice="${idx}">
        <div class="choice-top-row">
          <div class="choice-label"><span class="choice-key">${idx + 1}</span>${escapeHtml(c.label)}</div>
        </div>
        <div class="choice-meta-row">
          <span class="choice-sub">${escapeHtml(c.sub || '')}</span>
          <span class="choice-badges">${tagHtml}${checkHtml}</span>
        </div>
      </button>
    `;
  }).join('');

  list.querySelectorAll('[data-choice]').forEach((btn) => {
    btn.addEventListener('click', () => handleChoose(Number(btn.dataset.choice)));
  });
}

function handleChoose(choiceIndex) {
  if (app.pendingResult || !app.currentEvent) return;
  const result = resolveChoice(app.state, app.currentEvent, choiceIndex);
  app.pendingResult = result;

  renderHud();
  spawnFloatingDeltas(result.delta);

  if (result.vfx === 'disaster' || result.vfx === 'clash' || result.outcome === 'fail') {
    triggerShake();
  }
  if (result.evolution) {
    triggerStamp(`🧬 进化：${result.evolution.from.name} → ${result.evolution.to.name}`, 'evolve');
  } else if (result.roleChange) {
    triggerStamp(`✨ 觉醒：${result.roleChange.to.name}`, 'awaken');
  } else if (result.stamp) {
    triggerStamp(result.stamp, result.vfx);
  }

  $('choices-list').classList.add('hidden');
  const panel = $('result-panel');
  panel.classList.remove('hidden');

  const outcomeLabels = {
    crit: '⚡ 大暴击',
    bypass: '✅ 被动免检直通',
    success: '✨ 结算成功',
    fail: '💀 检定翻车',
  };
  const pill = $('result-outcome-pill');
  pill.textContent = outcomeLabels[result.outcome] || '结算完成';
  pill.className = `result-outcome-pill outcome-${result.outcome}`;

  if (result.roll != null && result.preview?.hasCheck && !result.preview.isBypass) {
    const bonusTxt = result.preview.bonusBreakdown?.length ? `（${result.preview.bonusBreakdown.join('、')}）` : '';
    $('result-roll').textContent = `掷出 ${result.roll} / 目标 ≤ ${result.preview.chance}% ${bonusTxt}`;
  } else if (result.preview?.isBypass) {
    $('result-roll').textContent = result.preview.bypassLabel;
  } else {
    $('result-roll').textContent = '无检定 · 剧情推进';
  }

  $('result-text').textContent = result.text;

  const deltaChips = STAT_KEYS.map((k) => {
    const v = result.delta?.[k] || 0;
    if (!v) return '';
    const meta = STAT_META[k];
    const cls = k === 'wild' && v > 0 ? 'wild-pos' : v > 0 ? 'pos' : 'neg';
    return `<span class="delta-chip ${cls}">${meta.label} ${v > 0 ? '+' : ''}${v}</span>`;
  }).filter(Boolean);

  if (result.shieldChanged) {
    deltaChips.push(`<span class="delta-chip pos">🛡️ 获得 ${escapeHtml(result.shieldChanged)}</span>`);
  }
  if (result.closetChanged) {
    deltaChips.push(`<span class="delta-chip pos">🚪 柜门变更：${escapeHtml(result.closetChanged)}</span>`);
  }
  for (const t of result.addedTags || []) {
    deltaChips.push(`<span class="delta-chip pos">🏷️ #${escapeHtml(t)}</span>`);
  }
  $('result-deltas').innerHTML = deltaChips.join('');

  const specialEl = $('result-special');
  if (result.evolution) {
    specialEl.className = 'special-callout';
    specialEl.textContent = `🧬 物种变异达成！${result.evolution.from.emoji}${result.evolution.from.name} → ${result.evolution.to.emoji}${result.evolution.to.name}（被动更新为【${result.evolution.to.passiveName}】）`;
    specialEl.classList.remove('hidden');
  } else if (result.roleChange) {
    specialEl.className = 'special-callout role';
    specialEl.textContent = `✨ 觉醒定型！你的型号由「${result.roleChange.from.name}」正式确定为「${result.roleChange.to.name}」！`;
    specialEl.classList.remove('hidden');
  } else {
    specialEl.classList.add('hidden');
  }

  $('btn-next-turn').textContent = result.ending
    ? (result.isEarlyEnding ? '道心归零 · 查看人生鉴定书 →' : '抵达 45 岁 · 领取人生鉴定书 →')
    : '下一回合 →';
}

function handleNextTurn() {
  if (!app.pendingResult) return;
  const res = app.pendingResult;
  app.pendingResult = null;

  if (res.ending) {
    finishRun();
    return;
  }

  if (res.actChanged) {
    showActBanner(res.actChanged);
  }
  app.currentEvent = pickNextEvent(app.state);
  renderHud();
  renderEventCard();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ==================== 视图 4：结局鉴定书 ====================

function finishRun() {
  const summary = computeRunSummary(app.state);
  app.lastSummary = summary;
  const { isNewEnding } = saveRunToCodex(app.state, summary);
  refreshCodexBadge();

  $('cert-card').style.setProperty('--cert-accent', summary.ending.accent || '#00E5FF');
  $('cert-badge').textContent = summary.ending.badge;
  $('cert-new-badge').classList.toggle('hidden', !isNewEnding);
  $('cert-title').textContent = summary.ending.title;
  $('cert-grade').textContent = summary.grade;
  $('cert-score').textContent = `${summary.score} 分`;

  const chainStr = summary.speciesChain.map((s) => `${s.emoji} ${s.name}`).join(' → ');
  $('cert-species-chain').textContent = chainStr;

  const roleStr =
    app.state.originRole !== app.state.role
      ? `${summary.originRole.name} → ${summary.finalRole.name}`
      : summary.finalRole.name;
  $('cert-role-status').textContent = `${roleStr} · ${app.state.closet}${app.state.shield ? ` · ${app.state.shield}` : ''}`;

  $('cert-stats').innerHTML = STAT_KEYS.map((k) => {
    const meta = STAT_META[k];
    return `
      <div class="pstat">
        <div class="pstat-label">${meta.label}</div>
        <div class="pstat-val" style="color:${meta.color}">${app.state[k]}</div>
      </div>
    `;
  }).join('');

  $('cert-summary').textContent = summary.ending.summary;
  $('cert-quote').textContent = summary.ending.quote;

  const hlList = $('cert-highlights');
  if (summary.highlights.length > 0) {
    $('cert-highlights-wrap').classList.remove('hidden');
    hlList.innerHTML = summary.highlights
      .map((h) => `<li><strong>[${h.age}岁]</strong> ${escapeHtml(h.text)}</li>`)
      .join('');
  } else {
    $('cert-highlights-wrap').classList.add('hidden');
    hlList.innerHTML = '';
  }

  const tagsEl = $('cert-tags');
  const tagChips = [
    ...(app.state.shield ? [`🛡️ ${app.state.shield}`] : []),
    ...summary.tags.map((t) => `#${t}`),
  ];
  tagsEl.innerHTML = tagChips.map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`).join('');

  setView('ending');
  triggerStamp(`评级 ${summary.grade} · ${summary.ending.title}`, summary.grade === 'S' ? 'evolve' : 'normal');
}

async function copyShareText() {
  if (!app.state || !app.lastSummary) return;
  const text = buildShareText(app.state, app.lastSummary);
  try {
    await navigator.clipboard.writeText(text);
    showToast('✅ 分享文案已复制，快发群里炫耀/求安慰！');
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast('✅ 分享文案已复制！');
  }
}

function openPosterModal() {
  if (!app.state || !app.lastSummary) return;
  const canvas = renderCertificateCanvas(app.state, app.lastSummary);
  const dataUrl = canvas.toDataURL('image/png');
  $('poster-preview-img').src = dataUrl;
  const dl = $('btn-download-poster');
  dl.href = dataUrl;
  dl.download = `txl-life-${app.lastSummary.ending.id}.png`;
  openModal('modal-poster');
}

// ==================== 弹窗逻辑 ====================

function openModal(id) {
  $(id).classList.remove('hidden');
}

function closeModal(id) {
  $(id).classList.add('hidden');
}

function renderGlossary() {
  const cats = ['全部', ...new Set(SLANG_GLOSSARY.map((g) => g.cat))];
  const filters = $('glossary-filters');
  filters.innerHTML = cats
    .map(
      (c) =>
        `<button type="button" class="filter-chip ${c === app.glossaryCategory ? 'active' : ''}" data-gcat="${escapeHtml(c)}">${escapeHtml(c)}</button>`
    )
    .join('');

  filters.querySelectorAll('[data-gcat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      app.glossaryCategory = btn.dataset.gcat;
      renderGlossary();
    });
  });

  const q = app.glossaryQuery.trim().toLowerCase();
  const items = SLANG_GLOSSARY.filter((g) => {
    if (app.glossaryCategory !== '全部' && g.cat !== app.glossaryCategory) return false;
    if (!q) return true;
    return (
      g.term.toLowerCase().includes(q) ||
      g.def.toLowerCase().includes(q) ||
      g.cat.toLowerCase().includes(q)
    );
  });

  $('glossary-list').innerHTML = items.length
    ? items
        .map(
          (g) => `
          <div class="glossary-item">
            <div class="glossary-term-row">
              <span class="glossary-term">${escapeHtml(g.term)}</span>
              <span class="glossary-cat">${escapeHtml(g.cat)}</span>
            </div>
            <div class="glossary-def">${escapeHtml(g.def)}</div>
          </div>
        `
        )
        .join('')
    : `<div style="grid-column:1/-1;color:var(--text-muted);text-align:center;padding:24px 0;">没搜到这个黑话，换个关键词试试？</div>`;
}

function renderCodex() {
  const c = loadCodex();
  app.codex = c;
  const endUnlocked = Object.keys(c.unlockedEndings).length;

  $('codex-summary').innerHTML = `
    <div class="codex-stat">
      <div class="codex-stat-num">${c.totalRuns}</div>
      <div class="codex-stat-label">累计重开局数</div>
    </div>
    <div class="codex-stat">
      <div class="codex-stat-num">${endUnlocked}/${ENDINGS.length}</div>
      <div class="codex-stat-label">已解锁结局</div>
    </div>
    <div class="codex-stat">
      <div class="codex-stat-num">${c.bestScore}</div>
      <div class="codex-stat-label">历史最高分</div>
    </div>
  `;

  $('codex-end-progress').textContent = `${endUnlocked}/${ENDINGS.length}`;
  $('codex-endings').innerHTML = ENDINGS.map((e) => {
    const rec = c.unlockedEndings[e.id];
    return `
      <div class="codex-end-card ${rec ? 'unlocked' : ''}">
        <div class="codex-end-title">${rec ? `🏆 ${escapeHtml(e.title)}` : '🔒 未解锁结局'}</div>
        <div class="codex-end-sub">${rec ? `评级 ${e.grade} · 达成 ${rec.count} 次 · 最高 ${rec.bestScore} 分` : escapeHtml(e.badge)}</div>
      </div>
    `;
  }).join('');

  $('codex-sp-progress').textContent = `${c.playedSpecies.length}/${SPECIES.length}`;
  $('codex-species').innerHTML = SPECIES.map((sp) => {
    const played = c.playedSpecies.includes(sp.id);
    const evolved = c.evolvedSpecies.includes(sp.id);
    return `<span class="codex-sp-pill ${played ? 'played' : ''} ${evolved ? 'evolved' : ''}">${sp.emoji} ${escapeHtml(sp.name)}${evolved ? ' ✨' : ''}</span>`;
  }).join('');

  $('codex-role-progress').textContent = `${c.playedRoles.length}/${ROLES.length}`;
  $('codex-roles').innerHTML = ROLES.map((ro) => {
    const played = c.playedRoles.includes(ro.id);
    return `<span class="codex-sp-pill ${played ? 'played' : ''}">${escapeHtml(ro.name)}</span>`;
  }).join('');
}

// ==================== 事件绑定与初始化 ====================

function bindEvents() {
  $('btn-random-hero').addEventListener('click', handleRandomBuild);
  $('btn-random-roll').addEventListener('click', handleRandomBuild);
  $('btn-random-bottom').addEventListener('click', handleRandomBuild);
  $('btn-to-talents').addEventListener('click', openTalentDraft);

  $('btn-reroll-talents').addEventListener('click', () => {
    app.talentPool = drawTalentPool(6);
    app.selectedTalentIds = [];
    renderTalentDraft();
  });
  $('btn-talent-back').addEventListener('click', () => setView('setup'));
  $('btn-talent-auto').addEventListener('click', () => {
    const poolIds = app.talentPool.map((t) => t.id);
    for (let i = poolIds.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [poolIds[i], poolIds[j]] = [poolIds[j], poolIds[i]];
    }
    app.selectedTalentIds = poolIds.slice(0, 3);
    renderTalentDraft();
  });
  $('btn-start-run').addEventListener('click', startRun);

  $('btn-next-turn').addEventListener('click', handleNextTurn);
  $('btn-back-home').addEventListener('click', () => {
    app.pendingResult = null;
    renderSetup();
    setView('setup');
  });

  $('btn-gen-poster').addEventListener('click', openPosterModal);
  $('btn-copy-share').addEventListener('click', copyShareText);
  $('btn-poster-copy').addEventListener('click', copyShareText);
  $('btn-ending-codex').addEventListener('click', () => {
    renderCodex();
    openModal('modal-codex');
  });
  $('btn-play-again').addEventListener('click', () => {
    renderSetup();
    setView('setup');
  });

  $('btn-open-glossary').addEventListener('click', () => {
    renderGlossary();
    openModal('modal-glossary');
  });
  $('glossary-search').addEventListener('input', (e) => {
    app.glossaryQuery = e.target.value;
    renderGlossary();
  });

  $('btn-open-codex').addEventListener('click', () => {
    renderCodex();
    openModal('modal-codex');
  });
  $('btn-reset-codex').addEventListener('click', () => {
    resetCodex();
    refreshCodexBadge();
    renderCodex();
    renderSetup();
    showToast('本地图鉴存档已清空');
  });

  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.close));
  });
  document.querySelectorAll('.modal-backdrop').forEach((bd) => {
    bd.addEventListener('click', (e) => {
      if (e.target === bd) closeModal(bd.id);
    });
  });
  $('act-banner').addEventListener('click', () => {
    clearTimeout(showActBanner._timer);
    $('act-banner').classList.add('hidden');
  });

  // 键盘快捷操作
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop:not(.hidden)').forEach((m) => m.classList.add('hidden'));
      return;
    }
    const activeTag = document.activeElement?.tagName;
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;
    if (!$('view-game').classList.contains('hidden')) {
      if (!app.pendingResult && ['1', '2', '3'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (app.currentEvent?.choices?.[idx]) {
          handleChoose(idx);
        }
      } else if (app.pendingResult && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleNextTurn();
      }
    }
  });
}

// 启动
bindEvents();
renderSetup();
setView('setup');
