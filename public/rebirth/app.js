// public/rebirth/app.js
// Basquiat 5-Act Rebirth Roguelike — UI Controller & Meta-Progression

import {
  ACTS,
  STAT_META,
  STAT_KEYS,
  indexContent,
  drawRandomEra,
  drawStartingTalents,
  createRunState,
  getAvailableChoices,
  computeChoiceChance,
  resolveChoice,
} from './engine.js';
import { exportPosterPng } from './poster.js';

const META_STORAGE_KEY = 'rebirth_meta_v1';
const PALETTE_STORAGE_KEY = 'rebirth_palette_mode_v1';

const ACT_THEME_COLORS = {
  act1: '#E8DEC8',
  act2: '#E5AA10',
  act3: '#131316',
  act4: '#103A39',
  act5: '#CFCAC0',
};

const RARITY_LABELS = {
  common: '普通',
  rare: '稀有',
  legendary: '传说',
};

let content = null;
let meta = loadMeta();
let paletteMode = loadPaletteMode(); // 'auto' | 'act1'..'act5'
let currentView = 'title'; // 'title' | 'draft' | 'play' | 'ending'
let runState = null;
let lastResolution = null; // outcome displayed before clicking next turn
let newlyUnlockedEnding = false;
let draftState = null; // { era, drawnTalents, selectedIds, rerollsLeft }
let bannerTimer = null;
let toastTimer = null;
let activeCodexTab = 'endings';
let confirmResetArmed = false;

// DOM refs
const elMain = document.getElementById('app-main');
const elTopSub = document.getElementById('topbar-sub');
const elBtnHome = document.getElementById('btn-home');
const elBtnChronicle = document.getElementById('btn-chronicle');
const elBtnCodex = document.getElementById('btn-codex');
const elCodexCounter = document.getElementById('codex-counter');
const elBtnPalette = document.getElementById('btn-palette');
const elPaletteLabel = document.getElementById('palette-btn-label');
const elPaletteMenu = document.getElementById('palette-menu');
const elBtnPaletteClose = document.getElementById('btn-palette-close');
const elActBanner = document.getElementById('act-banner');
const elActBannerRoman = document.getElementById('act-banner-roman');
const elActBannerTitle = document.getElementById('act-banner-title');
const elActBannerSub = document.getElementById('act-banner-sub');
const elActBannerStrike = document.getElementById('act-banner-strike');
const elModalBackdrop = document.getElementById('modal-backdrop');
const elModalTitle = document.getElementById('modal-title');
const elModalBody = document.getElementById('modal-body');
const elBtnModalClose = document.getElementById('btn-modal-close');
const elToast = document.getElementById('toast');
const elMetaThemeColor = document.getElementById('meta-theme-color');

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function defaultMeta() {
  return {
    unlockedEndings: {}, // { [endingId]: { count, firstAt, bestScore } }
    reincarnationPoints: 0,
    totalRuns: 0,
    bestScore: 0,
    bestAge: 0,
    archives: [], // last 12 runs
  };
}

function loadMeta() {
  try {
    const raw = localStorage.getItem(META_STORAGE_KEY);
    if (!raw) return defaultMeta();
    const parsed = JSON.parse(raw);
    return { ...defaultMeta(), ...parsed };
  } catch {
    return defaultMeta();
  }
}

function saveMeta() {
  try {
    localStorage.setItem(META_STORAGE_KEY, JSON.stringify(meta));
  } catch {
    // ignore storage quota errors
  }
}

function loadPaletteMode() {
  try {
    const saved = localStorage.getItem(PALETTE_STORAGE_KEY);
    if (saved && (saved === 'auto' || ACT_THEME_COLORS[saved])) return saved;
  } catch {
    // ignore
  }
  return 'auto';
}

function savePaletteMode(mode) {
  paletteMode = mode;
  try {
    localStorage.setItem(PALETTE_STORAGE_KEY, mode);
  } catch {
    // ignore
  }
  applyPalette();
  updatePaletteMenuUI();
}

function getEffectivePalette() {
  if (paletteMode !== 'auto') return paletteMode;
  if (currentView === 'ending') return 'act5';
  if (currentView === 'play' && runState) {
    return `act${runState.act}`;
  }
  return 'act1';
}

function applyPalette() {
  const effective = getEffectivePalette();
  document.documentElement.setAttribute('data-palette', effective);
  if (elMetaThemeColor && ACT_THEME_COLORS[effective]) {
    elMetaThemeColor.setAttribute('content', ACT_THEME_COLORS[effective]);
  }
  const shortLabels = {
    auto: '自动',
    act1: 'ACT I',
    act2: 'ACT II',
    act3: 'ACT III',
    act4: 'ACT IV',
    act5: 'ACT V',
  };
  elPaletteLabel.textContent = shortLabels[paletteMode] || '自动';
}

function updatePaletteMenuUI() {
  elPaletteMenu.querySelectorAll('.palette-opt').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === paletteMode);
  });
}

function showToast(msg) {
  elToast.textContent = msg;
  elToast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => elToast.classList.remove('show'), 2600);
}

function showActBanner(actObj) {
  if (!actObj) return;
  elActBannerRoman.textContent = `${actObj.roman} · ${actObj.ageRange}`;
  elActBannerTitle.textContent = actObj.name;
  elActBannerSub.textContent = actObj.tagline;
  elActBannerStrike.textContent = actObj.crossedOut;
  elActBanner.classList.add('show');
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => elActBanner.classList.remove('show'), 2400);
}

function getFreeRerollCount() {
  // Base 1 free reroll + 1 extra per 2 reincarnation points (max 5)
  return Math.min(5, 1 + Math.floor((meta.reincarnationPoints || 0) / 2));
}

function updateTopbar() {
  const unlockedCount = Object.keys(meta.unlockedEndings || {}).length;
  const totalEndings = content ? content.endings.length : 24;
  elCodexCounter.textContent = `${unlockedCount}/${totalEndings}`;
  elBtnChronicle.style.display = runState && (currentView === 'play' || currentView === 'ending') ? 'inline-flex' : 'none';

  if (currentView === 'play' && runState) {
    const act = ACTS[runState.act - 1];
    elTopSub.textContent = `${act.roman} · ${runState.age}岁`;
  } else if (currentView === 'ending' && runState) {
    elTopSub.textContent = `ARCHIVE · ${runState.grade}`;
  } else {
    elTopSub.textContent = 'REBIRTH · 5 ACTS';
  }
}

function openModal(title, html) {
  elModalTitle.textContent = title;
  elModalBody.innerHTML = html;
  elModalBackdrop.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  elModalBackdrop.classList.add('hidden');
  document.body.style.overflow = '';
  confirmResetArmed = false;
}

// ==================== DATA LOADING ====================
async function loadGameContent() {
  const files = [
    'eras.json',
    'tags.json',
    'talents.json',
    'endings.json',
    'events-act1.json',
    'events-act2.json',
    'events-act3.json',
    'events-act4.json',
    'events-act5.json',
    'events-blackswan.json',
  ];
  const results = await Promise.all(
    files.map((f) =>
      fetch(`./data/${f}`).then((res) => {
        if (!res.ok) throw new Error(`Failed to load ${f}: ${res.status}`);
        return res.json();
      })
    )
  );
  const [eras, tags, talents, endings, a1, a2, a3, a4, a5, bs] = results;
  return indexContent({
    eras,
    tags,
    talents,
    endings,
    events: [...a1, ...a2, ...a3, ...a4, ...a5, ...bs],
  });
}

// ==================== RENDER: TITLE VIEW ====================
function renderTitle() {
  currentView = 'title';
  lastResolution = null;
  applyPalette();
  updateTopbar();

  const unlockedCount = Object.keys(meta.unlockedEndings).length;
  const totalEndings = content.endings.length;

  elMain.innerHTML = `
    <section class="b-card hero-card">
      <div class="hero-top-meta">
        <span class="stamp">BASQUIAT × ROGUELIKE</span>
        <span class="strike-word">ORDINARY</span>
        <span class="strike-word">稳定</span>
      </div>

      <div class="hero-crown-wrap">
        <svg class="hero-crown-svg" viewBox="0 0 80 64" aria-hidden="true">
          <path d="M8 52 L14 14 L30 34 L40 8 L50 34 L66 14 L72 52 Z" fill="var(--accent-3)" stroke="var(--border)" stroke-width="5" stroke-linejoin="miter"/>
          <line x1="8" y1="59" x2="72" y2="56" stroke="var(--accent-1)" stroke-width="5" stroke-linecap="round"/>
        </svg>
        <div>
          <h1 class="hero-title">人生重开<br/>五幕画布</h1>
        </div>
      </div>

      <p class="hero-subtitle">
        当代中国普通人文字肉鸽：6 大时代剧本 · 36 构筑天赋 · 125 个原创事件 · 14 条跨数十年伏笔链 · 24 种结局与可保存巴斯奎特结算海报。
      </p>

      <div class="five-act-strip" aria-label="人生五幕色板预览">
        <div class="act-swatch-pill" style="background:#E8DEC8;color:#171412;">ACT I<br/>启蒙</div>
        <div class="act-swatch-pill" style="background:#E5AA10;color:#151311;">ACT II<br/>野蛮</div>
        <div class="act-swatch-pill" style="background:#131316;color:#F5F1E6;">ACT III<br/>孤勇</div>
        <div class="act-swatch-pill" style="background:#103A39;color:#F4EFE0;">ACT IV<br/>沉潜</div>
        <div class="act-swatch-pill" style="background:#CFCAC0;color:#191817;">ACT V<br/>加冕</div>
      </div>

      <div class="meta-summary-grid">
        <div class="meta-stat-box">
          <div class="meta-stat-val">${unlockedCount}/${totalEndings}</div>
          <div class="meta-stat-label">已解锁结局</div>
        </div>
        <div class="meta-stat-box">
          <div class="meta-stat-val">${meta.reincarnationPoints}</div>
          <div class="meta-stat-label">轮回点数</div>
        </div>
        <div class="meta-stat-box">
          <div class="meta-stat-val">${meta.bestScore || '—'}</div>
          <div class="meta-stat-label">历史最高分</div>
        </div>
      </div>

      <div class="action-stack">
        <button type="button" class="btn-primary btn-block" id="btn-start-new">
          <span>🎲 开启新的一世（约 2–4 分钟）</span>
        </button>
        <div class="action-row-2">
          <button type="button" class="btn-secondary" id="btn-open-codex">👑 结局图鉴</button>
          <button type="button" class="btn-ghost" id="btn-open-howto">📖 流派与规则</button>
        </div>
      </div>
    </section>
  `;

  document.getElementById('btn-start-new').addEventListener('click', startDraft);
  document.getElementById('btn-open-codex').addEventListener('click', () => openCodexModal('endings'));
  document.getElementById('btn-open-howto').addEventListener('click', openHowToModal);
}

// ==================== RENDER: DRAFT VIEW ====================
function startDraft() {
  const era = drawRandomEra(content);
  const drawnTalents = drawStartingTalents(content, {
    count: 6,
    reincarnationPoints: meta.reincarnationPoints,
  });
  draftState = {
    era,
    drawnTalents,
    selectedIds: [],
    rerollsLeft: getFreeRerollCount(),
  };
  currentView = 'draft';
  applyPalette();
  updateTopbar();
  renderDraft();
}

function renderDraft() {
  const { era, drawnTalents, selectedIds, rerollsLeft } = draftState;

  const talentCardsHtml = drawnTalents
    .map((tal) => {
      const selected = selectedIds.includes(tal.id);
      return `
        <button type="button" class="talent-card ${selected ? 'selected' : ''}" data-tid="${esc(tal.id)}" aria-pressed="${selected}">
          <div class="talent-top">
            <span class="talent-name">${selected ? '✓ ' : ''}${esc(tal.name)}</span>
            <span class="rarity-pill rarity-${tal.rarity}">${RARITY_LABELS[tal.rarity] || tal.rarity}</span>
          </div>
          <span class="talent-build">${esc(tal.build)}流</span>
          <span class="talent-desc">${esc(tal.desc)}</span>
        </button>
      `;
    })
    .join('');

  elMain.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:12px;">
      <section class="b-card era-card">
        <div class="era-head">
          <span class="stamp stamp-blue">本世时代背景 · ${esc(era.badge)}</span>
          <span class="strike-word">${esc(era.crossedOut)}</span>
        </div>
        <h2 class="era-name">${esc(era.name)}</h2>
        <p class="era-summary">${esc(era.summary)}</p>
        <div class="era-effect">时代修正：${esc(era.effectDesc)}</div>
      </section>

      <section class="b-card" style="display:flex;flex-direction:column;gap:12px;">
        <div class="draft-header">
          <h2 class="draft-title">开局天赋抽卡（6 选 3：已选 ${selectedIds.length}/3）</h2>
          <button type="button" class="btn-ghost" id="btn-reroll" style="min-height:44px;padding:6px 12px;font-size:13px;" ${rerollsLeft <= 0 ? 'disabled' : ''}>
            🔄 免费重抽 (${rerollsLeft})
          </button>
        </div>

        <div class="talent-grid">
          ${talentCardsHtml}
        </div>
      </section>

      <div class="draft-sticky-bar">
        <button type="button" class="btn-ghost" id="btn-draft-back" style="flex:0 0 auto;">返回</button>
        <button type="button" class="btn-primary" id="btn-confirm-draft" style="flex:1;" ${selectedIds.length !== 3 ? 'disabled' : ''}>
          ${selectedIds.length === 3 ? '🚀 踏入第一幕 · 启蒙画布' : `请再选 ${3 - selectedIds.length} 个天赋`}
        </button>
      </div>
    </div>
  `;

  elMain.querySelectorAll('.talent-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.tid;
      const idx = draftState.selectedIds.indexOf(id);
      if (idx !== -1) {
        draftState.selectedIds.splice(idx, 1);
      } else if (draftState.selectedIds.length < 3) {
        draftState.selectedIds.push(id);
      } else {
        showToast('最多选择 3 个天赋，点已选天赋可取消');
        return;
      }
      renderDraft();
    });
  });

  document.getElementById('btn-reroll').addEventListener('click', () => {
    if (draftState.rerollsLeft <= 0) return;
    draftState.rerollsLeft -= 1;
    draftState.selectedIds = [];
    draftState.era = drawRandomEra(content);
    draftState.drawnTalents = drawStartingTalents(content, {
      count: 6,
      reincarnationPoints: meta.reincarnationPoints,
    });
    showToast('已重新抽取时代与 6 个天赋！');
    renderDraft();
  });

  document.getElementById('btn-draft-back').addEventListener('click', renderTitle);
  document.getElementById('btn-confirm-draft').addEventListener('click', () => {
    if (draftState.selectedIds.length !== 3) return;
    beginRun(draftState.era.id, draftState.selectedIds);
  });
}

// ==================== GAMEPLAY ====================
function beginRun(eraId, talentIds) {
  runState = createRunState(content, { eraId, talentIds });
  lastResolution = null;
  newlyUnlockedEnding = false;
  currentView = 'play';
  applyPalette();
  updateTopbar();
  renderPlay();
  showActBanner(ACTS[0]);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function formatRequirementHint(req) {
  if (!req) return '';
  const parts = [];
  if (req.tags) {
    for (const tid of req.tags) {
      const t = content.tagsById.get(tid);
      parts.push(t ? t.label : tid);
    }
  }
  if (req.minStats) {
    for (const [k, v] of Object.entries(req.minStats)) {
      parts.push(`${STAT_META[k]?.label || k}≥${v}`);
    }
  }
  return parts.join(' + ');
}

function renderStatsHud() {
  return `
    <div class="stats-grid" aria-label="当前四维属性">
      ${STAT_KEYS.map((k) => {
        const m = STAT_META[k];
        const val = runState.stats[k];
        const pct = Math.max(0, Math.min(100, Math.round((val / 120) * 100)));
        const lowWarn = (k === 'hp' && val <= 18) || (k === 'mind' && val <= 18) || (k === 'wlth' && val <= 0);
        return `
          <div class="stat-box ${lowWarn ? 'low-warn' : ''}" data-stat="${k}">
            <div class="stat-head">
              <span>${m.icon} ${m.label}</span>
            </div>
            <div class="stat-num">${val}</div>
            <div class="stat-bar"><div class="stat-bar-fill" style="width:${pct}%"></div></div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderBuildStrip() {
  const era = content.erasById.get(runState.eraId);
  const talents = runState.talentIds.map((id) => content.talentsById.get(id)).filter(Boolean);
  const tags = runState.tags.map((id) => content.tagsById.get(id)).filter(Boolean);

  return `
    <div class="build-strip" aria-label="当前时代、天赋与词条">
      <button type="button" class="build-chip build-chip-era" data-tip="${esc(era.name + '：' + era.effectDesc)}">🌐 ${esc(era.name)}</button>
      ${talents
        .map((t) => `<button type="button" class="build-chip" data-tip="${esc('天赋「' + t.name + '」：' + t.desc)}">★ ${esc(t.name)}</button>`)
        .join('')}
      ${tags
        .map((t) => `<button type="button" class="build-chip build-chip-tag" data-tip="${esc(t.label + '：' + t.desc + '（' + t.passiveDesc + '）')}">${esc(t.label)}</button>`)
        .join('')}
    </div>
  `;
}

function renderPlay() {
  const act = ACTS[runState.act - 1];
  const event = content.eventsById.get(runState.currentEventId);
  const totalTurnsDisplay = runState.turn > 17 ? 18 : 17;

  let mainCardHtml = '';
  if (lastResolution) {
    const entry = lastResolution.entry;
    const rollHtml = entry.rollInfo
      ? `
        <div class="roll-banner ${entry.rollInfo.success ? 'roll-win' : 'roll-fail'}">
          <span>🎲 掷骰 ${entry.rollInfo.roll} / 目标 ≤ ${entry.rollInfo.chance}%</span>
          <span>${entry.rollInfo.flipped ? '⚡ 逆天改命翻盘！' : entry.rollInfo.success ? '✓ 检定成功' : '✕ 检定未过'}</span>
        </div>
      `
      : '';

    const deltasHtml = STAT_KEYS.filter((k) => entry.delta[k] !== 0)
      .map((k) => {
        const v = entry.delta[k];
        const sign = v > 0 ? '+' : '';
        return `<span class="delta-pill ${v > 0 ? 'delta-pos' : 'delta-neg'}">${STAT_META[k].icon} ${STAT_META[k].label} ${sign}${v}</span>`;
      })
      .join('');

    const triggersHtml = entry.triggers.length
      ? `
        <div class="trigger-list">
          ${entry.triggers
            .map((tr) => `<div class="trigger-badge">⚡ 触发「${esc(tr.source)}」：${esc(tr.text)}</div>`)
            .join('')}
        </div>
      `
      : '';

    const gainedTagsHtml = entry.gainedTags.length
      ? entry.gainedTags
          .map((tid) => {
            const t = content.tagsById.get(tid);
            return t ? `<div class="tag-gained-badge">🏷️ 获得永久词条 ${esc(t.label)} — ${esc(t.passiveDesc)}</div>` : '';
          })
          .join('')
      : '';

    const frictionHtml = entry.frictionLabel
      ? `<div class="friction-note">※ 本幕已计入现实重力：${esc(entry.frictionLabel)}</div>`
      : '';

    const nextBtnLabel = lastResolution.finished
      ? '👑 揭晓终局结算海报 →'
      : lastResolution.actChanged
      ? `🎨 跨入 ${lastResolution.newAct.roman} · ${lastResolution.newAct.name} →`
      : `进入下一幕（${runState.age} 岁）→`;

    mainCardHtml = `
      <section class="b-card event-card">
        <div class="event-meta-row">
          <span class="stamp">第 ${entry.turn} 幕结算 · ${entry.age} 岁</span>
          <span class="strike-word">${esc(entry.eventTitle)}</span>
        </div>

        <div class="outcome-box">
          ${rollHtml}
          <p class="outcome-text">${esc(entry.outcomeText)}</p>
          ${deltasHtml ? `<div class="delta-row">${deltasHtml}</div>` : ''}
          ${gainedTagsHtml}
          ${triggersHtml}
          ${frictionHtml}
        </div>

        <button type="button" class="btn-primary btn-block" id="btn-next-turn">${esc(nextBtnLabel)}</button>
      </section>
    `;
  } else if (event) {
    const badges = [];
    if (event.blackSwan) badges.push('<span class="stamp stamp-red">⚡ 突发黑天鹅</span>');
    else if (event.chainStep && event.chainStep > 1) badges.push(`<span class="stamp stamp-blue">🔗 伏笔回收 STEP ${event.chainStep}</span>`);
    else if (event.chainStep === 1) badges.push('<span class="stamp">🌱 命运伏笔</span>');
    else badges.push(`<span class="stamp">${act.roman} · 人生切片</span>`);

    const choicesHtml = getAvailableChoices(runState, event)
      .map(({ choice, unlocked }) => {
        if (!unlocked) {
          return `
            <button type="button" class="choice-btn choice-locked" disabled>
              <div class="choice-top-row">
                <span class="choice-label">🔒 ${esc(choice.label)}</span>
                <span class="choice-type-pill">未解锁</span>
              </div>
              <div class="choice-breakdown">
                <span class="choice-breakdown-item">需持有：${esc(formatRequirementHint(choice.req))}</span>
              </div>
            </button>
          `;
        }

        let pillHtml = `<span class="choice-type-pill">${esc(choice.hint || '稳健')}</span>`;
        let breakdownHtml = '';
        let cls = '';

        if (choice.type === 'exclusive') {
          cls = 'choice-exclusive';
          pillHtml = `<span class="choice-type-pill pill-exclusive">★ 专属解锁</span>`;
          breakdownHtml = `<div class="choice-breakdown"><span class="choice-breakdown-item">已满足：${esc(formatRequirementHint(choice.req))}</span></div>`;
        } else if (choice.check) {
          const calc = computeChoiceChance(runState, content, choice);
          const isGamble = choice.type === 'gamble';
          cls = isGamble ? 'choice-gamble' : '';
          pillHtml = `<span class="choice-type-pill ${isGamble ? 'pill-gamble' : 'pill-check'}">${isGamble ? '🔥 赌局' : '🎲 检定'} ${calc.chance}%</span>`;
          breakdownHtml = `
            <div class="choice-breakdown">
              ${calc.breakdown
                .map((b, i) => `<span class="choice-breakdown-item">${esc(b.label)} ${i === 0 ? b.value + '%' : (b.value > 0 ? '+' : '') + b.value + '%'}</span>`)
                .join('')}
            </div>
          `;
        }

        return `
          <button type="button" class="choice-btn ${cls}" data-cid="${esc(choice.id)}">
            <div class="choice-top-row">
              <span class="choice-label">${esc(choice.label)}</span>
              ${pillHtml}
            </div>
            ${breakdownHtml}
          </button>
        `;
      })
      .join('');

    mainCardHtml = `
      <section class="b-card event-card">
        <div class="event-meta-row">
          ${badges.join('')}
          <span class="strike-word">${esc(act.crossedOut)}</span>
        </div>
        <h2 class="event-title">${esc(event.title)}</h2>
        <p class="event-body">${esc(event.text)}</p>
        <div class="choices-list">
          ${choicesHtml}
        </div>
      </section>
    `;
  }

  elMain.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:11px;">
      <div class="act-status-strip">
        <div class="act-pill-left">
          <span class="act-badge">${act.roman}</span>
          <span class="act-name-text">${act.name}</span>
        </div>
        <div class="age-turn-meta">
          <span class="age-chip">${runState.age} 岁</span>
          <span>第 ${runState.turn}/${totalTurnsDisplay} 幕</span>
        </div>
      </div>

      ${renderStatsHud()}
      ${renderBuildStrip()}
      ${mainCardHtml}
    </div>
  `;

  // Bind build chip tooltips
  elMain.querySelectorAll('.build-chip[data-tip]').forEach((btn) => {
    btn.addEventListener('click', () => showToast(btn.dataset.tip));
  });

  // Bind choices or next button
  if (lastResolution) {
    document.getElementById('btn-next-turn').addEventListener('click', () => {
      const wasFinished = lastResolution.finished;
      const actChanged = lastResolution.actChanged;
      const newAct = lastResolution.newAct;
      lastResolution = null;

      if (wasFinished) {
        recordRunToMeta(runState);
        renderEnding();
      } else {
        applyPalette();
        updateTopbar();
        renderPlay();
        if (actChanged && newAct) {
          showActBanner(newAct);
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  } else {
    elMain.querySelectorAll('.choice-btn[data-cid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.dataset.cid;
        lastResolution = resolveChoice(runState, content, cid);
        renderPlay();
      });
    });
  }
}

// ==================== META RECORDING & ENDING VIEW ====================
function recordRunToMeta(state) {
  const ending = content.endingsById.get(state.endingId);
  meta.totalRuns += 1;
  if (state.score > meta.bestScore) meta.bestScore = state.score;
  if (state.age > meta.bestAge) meta.bestAge = state.age;

  const existing = meta.unlockedEndings[state.endingId];
  if (!existing) {
    newlyUnlockedEnding = true;
    meta.unlockedEndings[state.endingId] = {
      count: 1,
      firstAt: new Date().toISOString().slice(0, 10),
      bestScore: state.score,
    };
    meta.reincarnationPoints += ending.hidden ? 2 : 1;
  } else {
    newlyUnlockedEnding = false;
    existing.count += 1;
    if (state.score > existing.bestScore) existing.bestScore = state.score;
  }

  meta.archives.unshift({
    date: new Date().toISOString().slice(0, 10),
    endingId: state.endingId,
    endingTitle: ending.title,
    grade: state.grade,
    score: state.score,
    age: state.age,
    eraName: content.erasById.get(state.eraId)?.name || '',
  });
  meta.archives = meta.archives.slice(0, 12);
  saveMeta();
}

function renderEnding() {
  currentView = 'ending';
  elActBanner.classList.remove('show');
  clearTimeout(bannerTimer);
  applyPalette();
  updateTopbar();

  const ending = content.endingsById.get(runState.endingId);
  const era = content.erasById.get(runState.eraId);
  const tags = runState.tags.map((id) => content.tagsById.get(id)).filter(Boolean);
  const highlights =
    runState.highlights.length > 0
      ? runState.highlights.slice(-3)
      : runState.chronicle.slice(0, 3).map((c) => ({ age: c.age, text: `${c.eventTitle} · ${c.choiceLabel}` }));

  elMain.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:12px;">
      <section class="b-card poster-card">
        <div class="poster-top-bar">
          <div style="display:flex;flex-direction:column;gap:8px;align-items:flex-start;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="poster-stamp-custom" style="background:${esc(ending.stampBg)};color:${esc(ending.stampInk)};">
                ${ending.hidden ? '★ 隐藏彩蛋 · ' : ''}${esc(ending.stampText)}
              </span>
              ${newlyUnlockedEnding ? `<span class="stamp stamp-red">NEW! 轮回点 +${ending.hidden ? 2 : 1}</span>` : ''}
            </div>
            <div>
              <h1 class="poster-ending-title">${esc(ending.title)}</h1>
              <p class="poster-ending-sub">${esc(ending.subtitle)}</p>
            </div>
          </div>

          <div class="poster-grade-box">
            <div class="poster-grade-letter">${esc(runState.grade)}</div>
            <div class="poster-grade-score">SCORE ${runState.score}</div>
          </div>
        </div>

        <div class="era-effect">
          享年 ${runState.age} 岁 · 时代「${esc(era?.name || '')}」 · 共历 ${runState.chronicle.length} 幕 · 回收伏笔 ${runState.chainPayoffs} 次
        </div>

        ${renderStatsHud()}

        <blockquote class="poster-epitaph">“${esc(ending.epitaph)}”</blockquote>
        <p class="poster-desc">${esc(ending.desc)}</p>

        ${
          tags.length > 0
            ? `<div class="build-strip">${tags.map((t) => `<span class="build-chip build-chip-tag">${esc(t.label)}</span>`).join('')}</div>`
            : ''
        }

        <div class="poster-highlights">
          <span class="poster-hl-title">KEY TURNING POINTS // 本世关键转折</span>
          ${highlights.map((h) => `<div class="poster-hl-item">▸ [${h.age}岁] ${esc(h.text)}</div>`).join('')}
        </div>

        <div class="poster-foot">
          <span>© BIGBUTTERS · /rebirth/</span>
          <span class="strike-word">ORDINARY</span>
        </div>
      </section>

      <div class="action-stack">
        <button type="button" class="btn-primary btn-block" id="btn-export-png">
          📷 保存海报图片（Canvas 导出 PNG）
        </button>
        <div class="action-row-2">
          <button type="button" class="btn-secondary" id="btn-ending-chronicle">📜 本世编年史</button>
          <button type="button" class="btn-ghost" id="btn-restart-run">🔁 再重开一世</button>
        </div>
        <button type="button" class="btn-ghost btn-block" id="btn-ending-codex">
          👑 查看结局图鉴（${Object.keys(meta.unlockedEndings).length}/${content.endings.length} · 轮回点 ${meta.reincarnationPoints}）
        </button>
      </div>
    </div>
  `;

  document.getElementById('btn-export-png').addEventListener('click', () => {
    try {
      const { dataUrl, filename } = exportPosterPng(runState, content);
      showToast(`已导出高清 PNG：${filename}`);
      openModal(
        '结算海报 PNG 预览（长按或右键可保存）',
        `
          <img class="poster-preview-img" src="${dataUrl}" alt="人生重开结算海报" />
          <a class="btn-primary btn-block" href="${dataUrl}" download="${esc(filename)}">⬇️ 再次下载 PNG 文件</a>
        `
      );
    } catch (err) {
      console.error(err);
      showToast('导出海报失败，请重试');
    }
  });

  document.getElementById('btn-ending-chronicle').addEventListener('click', openChronicleModal);
  document.getElementById('btn-restart-run').addEventListener('click', startDraft);
  document.getElementById('btn-ending-codex').addEventListener('click', () => openCodexModal('endings'));
}

// ==================== MODALS: CHRONICLE, CODEX, HOW-TO ====================
function openChronicleModal() {
  if (!runState || runState.chronicle.length === 0) {
    openModal('本世编年史', '<p style="margin:0;color:var(--ink-muted);">刚刚启程，尚未写下第一条人生记录。</p>');
    return;
  }

  const itemsHtml = [...runState.chronicle]
    .reverse()
    .map((c) => {
      const deltaText = STAT_KEYS.filter((k) => c.delta[k] !== 0)
        .map((k) => `${STAT_META[k].icon}${c.delta[k] > 0 ? '+' : ''}${c.delta[k]}`)
        .join(' ');
      const rollBadge = c.rollInfo
        ? ` · 🎲 ${c.rollInfo.roll}/${c.rollInfo.chance}% ${c.rollInfo.success ? '成功' : '失败'}`
        : '';
      return `
        <article class="chronicle-item">
          <div class="chronicle-head">
            <span>第 ${c.turn} 幕 · ACT ${c.act} · ${c.age} 岁${c.blackSwan ? ' · ⚡黑天鹅' : ''}</span>
            <span>${esc(deltaText)}</span>
          </div>
          <div class="chronicle-ev">${esc(c.eventTitle)}</div>
          <div class="chronicle-ch">选择：${esc(c.choiceLabel)}${esc(rollBadge)}</div>
          <div class="chronicle-out">${esc(c.outcomeText)}</div>
        </article>
      `;
    })
    .join('');

  openModal(`本世编年史（共 ${runState.chronicle.length} 幕）`, itemsHtml);
}

function openCodexModal(tab = activeCodexTab) {
  activeCodexTab = tab;
  confirmResetArmed = false;
  const unlockedIds = meta.unlockedEndings || {};
  const unlockedCount = Object.keys(unlockedIds).length;

  let bodyInner = '';
  if (tab === 'endings') {
    bodyInner = content.endings
      .map((end) => {
        const rec = unlockedIds[end.id];
        if (rec) {
          return `
            <div class="codex-card">
              <div class="codex-card-top">
                <span class="codex-card-title">${end.hidden ? '★ ' : ''}${esc(end.title)}</span>
                <span class="rarity-pill" style="background:${esc(end.stampBg)};color:${esc(end.stampInk)};border-color:var(--border);">${esc(end.stampText)} ×${rec.count}</span>
              </div>
              <div class="codex-card-desc">“${esc(end.epitaph)}”</div>
              <div class="codex-card-desc" style="font-family:var(--font-mono);">最高分 ${rec.bestScore} · 首次解锁 ${esc(rec.firstAt)}</div>
            </div>
          `;
        }
        return `
          <div class="codex-card locked">
            <div class="codex-card-top">
              <span class="codex-card-title">${end.hidden ? '??? · 隐藏彩蛋结局' : esc(end.title) + '（未解锁）'}</span>
              <span class="rarity-pill">${end.hidden ? 'HIDDEN' : 'LOCKED'}</span>
            </div>
            <div class="codex-card-desc">线索：${esc(end.hint)}</div>
          </div>
        `;
      })
      .join('');
  } else if (tab === 'unlocks') {
    const unlockTalents = content.talents.filter((t) => (t.unlockPoints || 0) > 0);
    bodyInner = `
      <div class="codex-card">
        <div class="codex-card-top">
          <span class="codex-card-title">当前轮回点数：${meta.reincarnationPoints} 点</span>
          <span class="rarity-pill rarity-rare">免费重抽 ×${getFreeRerollCount()}</span>
        </div>
        <div class="codex-card-desc">
          每解锁 1 个普通新结局 +1 轮回点，每解锁 1 个隐藏彩蛋结局 +2 轮回点。每累计 2 点增加 1 次开局免费重抽（上限 5 次），并逐步解锁 4 张隐藏传说天赋！
        </div>
      </div>
      ${unlockTalents
        .map((t) => {
          const unlocked = meta.reincarnationPoints >= t.unlockPoints;
          return `
            <div class="codex-card ${unlocked ? '' : 'locked'}">
              <div class="codex-card-top">
                <span class="codex-card-title">${unlocked ? '✓ ' : '🔒 '}${esc(t.name)}</span>
                <span class="rarity-pill ${unlocked ? 'rarity-legendary' : ''}">需 ${t.unlockPoints} 点</span>
              </div>
              <div class="codex-card-desc">${esc(t.desc)}</div>
            </div>
          `;
        })
        .join('')}
    `;
  } else {
    const archivesHtml =
      meta.archives.length > 0
        ? meta.archives
            .map(
              (a) => `
            <div class="codex-card">
              <div class="codex-card-top">
                <span class="codex-card-title">${esc(a.endingTitle)}</span>
                <span class="rarity-pill rarity-rare">${esc(a.grade)} · ${a.score}分</span>
              </div>
              <div class="codex-card-desc">${esc(a.date)} · 享年 ${a.age} 岁 · ${esc(a.eraName)}</div>
            </div>
          `
            )
            .join('')
        : '<p style="margin:0;color:var(--ink-muted);">尚无人生档案，快去重开第一世吧！</p>';

    bodyInner = `
      <div class="meta-summary-grid">
        <div class="meta-stat-box"><div class="meta-stat-val">${meta.totalRuns}</div><div class="meta-stat-label">累计重开</div></div>
        <div class="meta-stat-box"><div class="meta-stat-val">${meta.bestScore || 0}</div><div class="meta-stat-label">最高分</div></div>
        <div class="meta-stat-box"><div class="meta-stat-val">${meta.bestAge || 0}岁</div><div class="meta-stat-label">最高寿</div></div>
      </div>
      ${archivesHtml}
      <button type="button" class="btn-ghost btn-block" id="btn-reset-save" style="border-color:var(--danger);color:var(--danger);margin-top:6px;">
        🗑️ 重置全部存档（清空图鉴与轮回点数）
      </button>
    `;
  }

  openModal(
    `轮回图鉴 · ${unlockedCount}/${content.endings.length}`,
    `
      <div class="codex-tabs">
        <button type="button" class="codex-tab ${tab === 'endings' ? 'active' : ''}" data-tab="endings">结局 (${unlockedCount}/${content.endings.length})</button>
        <button type="button" class="codex-tab ${tab === 'unlocks' ? 'active' : ''}" data-tab="unlocks">轮回解锁 (${meta.reincarnationPoints})</button>
        <button type="button" class="codex-tab ${tab === 'archives' ? 'active' : ''}" data-tab="archives">人生档案</button>
      </div>
      ${bodyInner}
    `
  );

  elModalBody.querySelectorAll('.codex-tab').forEach((btn) => {
    btn.addEventListener('click', () => openCodexModal(btn.dataset.tab));
  });

  const resetBtn = document.getElementById('btn-reset-save');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (!confirmResetArmed) {
        confirmResetArmed = true;
        resetBtn.textContent = '⚠️ 再次点击确认：彻底清空全部图鉴、档案与轮回点数！';
        resetBtn.style.background = 'var(--accent-1)';
        resetBtn.style.color = 'var(--accent-1-ink)';
        return;
      }
      meta = defaultMeta();
      saveMeta();
      updateTopbar();
      showToast('已重置全部存档与图鉴');
      closeModal();
      if (currentView === 'title') renderTitle();
    });
  }
}

function openHowToModal() {
  openModal(
    '玩法与巴斯奎特五幕说明',
    `
      <div class="codex-card">
        <div class="codex-card-title">🎨 五幕人生平滑变色</div>
        <div class="codex-card-desc">从 0 岁启蒙生帆布、18 岁炽热铬黄、30 岁 SAMO 午夜黑、48 岁氧化铜青到 65+ 岁烟灰石膏归档，界面随你跨入人生新阶段自动变色；右上角随时可手动锁定任意一套色板。</div>
      </div>
      <div class="codex-card">
        <div class="codex-card-title">🧩 四维属性与现实重力</div>
        <div class="codex-card-desc">❤️健康、🧠智识、💰资产、✨心态。成年后每幕会自动承受房租、房贷与岁月代谢；若健康 ≤ 0、心态 ≤ 8 或中年后资产 ≤ -12 会提前触发退场结局。</div>
      </div>
      <div class="codex-card">
        <div class="codex-card-title">🌱 14 条跨时代伏笔链 & 隐藏结局</div>
        <div class="codex-card-desc">少年借条、雨夜橘猫、加密U盘、旧日记本、老机械表、漏光胶片机、深夜面馆、开源补丁……你在前两幕埋下的选择，会在十到三十年后回收，并串联出 4 个隐藏彩蛋结局！</div>
      </div>
    `
  );
}

// ==================== GLOBAL EVENTS & BOOT ====================
function bindGlobalControls() {
  elBtnHome.addEventListener('click', () => {
    elPaletteMenu.classList.add('hidden');
    renderTitle();
  });

  elBtnChronicle.addEventListener('click', () => {
    elPaletteMenu.classList.add('hidden');
    openChronicleModal();
  });

  elBtnCodex.addEventListener('click', () => {
    elPaletteMenu.classList.add('hidden');
    openCodexModal('endings');
  });

  elBtnPalette.addEventListener('click', (e) => {
    e.stopPropagation();
    const isHidden = elPaletteMenu.classList.toggle('hidden');
    elBtnPalette.setAttribute('aria-expanded', String(!isHidden));
    updatePaletteMenuUI();
  });

  elBtnPaletteClose.addEventListener('click', () => {
    elPaletteMenu.classList.add('hidden');
    elBtnPalette.setAttribute('aria-expanded', 'false');
  });

  elPaletteMenu.querySelectorAll('.palette-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      savePaletteMode(btn.dataset.mode);
      elPaletteMenu.classList.add('hidden');
      elBtnPalette.setAttribute('aria-expanded', 'false');
      showToast(btn.dataset.mode === 'auto' ? '已切回「自动随人生变色」' : `已锁定色板：${btn.querySelector('span').textContent}`);
    });
  });

  document.addEventListener('click', (e) => {
    if (!elPaletteMenu.classList.contains('hidden') && !elPaletteMenu.contains(e.target) && e.target !== elBtnPalette) {
      elPaletteMenu.classList.add('hidden');
      elBtnPalette.setAttribute('aria-expanded', 'false');
    }
  });

  elActBanner.addEventListener('click', () => elActBanner.classList.remove('show'));
  elBtnModalClose.addEventListener('click', closeModal);
  elModalBackdrop.addEventListener('click', (e) => {
    if (e.target === elModalBackdrop) closeModal();
  });
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { scope: '/rebirth/' }).catch(() => {});
    });
  }
}

async function boot() {
  bindGlobalControls();
  applyPalette();
  updatePaletteMenuUI();
  registerServiceWorker();

  try {
    content = await loadGameContent();
    renderTitle();
  } catch (err) {
    console.error('Boot failed:', err);
    elMain.innerHTML = `
      <section class="b-card">
        <h2 style="margin-top:0;">画布加载失败</h2>
        <p>${esc(err.message)}</p>
        <button type="button" class="btn-primary" onclick="location.reload()">重新加载</button>
      </section>
    `;
  }
}

boot();
