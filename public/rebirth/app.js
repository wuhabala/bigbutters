// public/rebirth/app.js
// Basquiat 5-Act Rebirth Roguelike V3
// 3-Stage Balatro Tabletop Layout · Bottom Vertical Hand Tray · 4 Game-Grade VFX · 5 Ending Styles · Web Audio SFX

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
  rerollChoice,
  shuffleCurrentEvent,
  pickMarketRelic,
  isDangerEdge,
} from './engine.js';
import { exportPosterPng } from './poster.js';
import { sfx } from './sfx.js';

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
  contract: '禁忌契约',
  relic: '命运筹码',
  cursed: '疯狗赌具',
};

let content = null;
let meta = loadMeta();
let paletteMode = loadPaletteMode(); // 'auto' | 'act1'..'act5'
let currentView = 'title'; // 'title' | 'draft' | 'play' | 'ending'
let runState = null;
let lastResolution = null;
let allInArmed = false;
let isRolling = false;
let newlyUnlockedEnding = false;
let draftState = null;
let bannerTimer = null;
let toastTimer = null;
let activeCodexTab = 'endings';
let confirmResetArmed = false;
let playShellMounted = false;
let hudStatsMounted = false;
let lastRenderedEventId = null;

// V3 Vertical Hand Tray state
let selectedHandCardId = null;
let handAllOpen = false;
let currentHandCards = [];

// Centralized non-blocking FX timer registry (safe cancellation on rapid clicks)
const fxTimers = new Set();
let activeDiceInterval = null;
let activeDiceSkipFn = null;
let activeDealCallback = null;
let p5SlashTimer = null;

// DOM refs
const elAppShell = document.getElementById('app-shell');
const elMain = document.getElementById('app-main');
const elTopSub = document.getElementById('topbar-sub');
const elHudActStamp = document.getElementById('hud-act-stamp');
const elHudActRoman = document.getElementById('hud-act-roman');
const elHudActAge = document.getElementById('hud-act-age');
const elHudActTurn = document.getElementById('hud-act-turn');
const elHudStatsRow = document.getElementById('hud-stats-row');
const elHandDock = document.getElementById('hand-dock');
const elHandDockLabel = document.getElementById('hand-dock-label');
const elHandDockHint = document.getElementById('hand-dock-hint');
const elBtnHandAll = document.getElementById('btn-hand-all');
const elHandScroll = document.getElementById('hand-scroll');
const elHandDetailPop = document.getElementById('hand-detail-pop');
const elHandAllPop = document.getElementById('hand-all-pop');
const elHandDraftActions = document.getElementById('hand-draft-actions');
const elAppFooter = document.getElementById('app-footer');

const elBtnHome = document.getElementById('btn-home');
const elBtnSfx = document.getElementById('btn-sfx');
const elSfxIcon = document.getElementById('sfx-icon');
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
const elDangerVignette = document.getElementById('danger-vignette');
const elPaintSwipe = document.getElementById('paint-swipe');
const elBurstLayer = document.getElementById('fx-burst-layer');
const elFloatLayer = document.getElementById('fx-float-layer');
const elP5SlashLayer = document.getElementById('p5-slash-layer');
const elP5SlashText = document.getElementById('p5-slash-text');
const elDiceOverlay = document.getElementById('dice-stage-overlay');
const elDiceKicker = document.getElementById('dice-stage-kicker');
const elDicePair = document.getElementById('dice-pair');
const elDieTensVal = document.getElementById('die-tens-val');
const elDieOnesVal = document.getElementById('die-ones-val');
const elDiceResult = document.getElementById('dice-stage-result');

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

function scheduleFx(fn, ms) {
  const id = setTimeout(() => {
    fxTimers.delete(id);
    fn();
  }, ms);
  fxTimers.add(id);
  return id;
}

function cancelChainAndFloatFx() {
  for (const id of fxTimers) clearTimeout(id);
  fxTimers.clear();
  if (elHandScroll) {
    elHandScroll.querySelectorAll('.chain-pop, .chain-pop-neg').forEach((el) => {
      el.classList.remove('chain-pop', 'chain-pop-neg');
    });
  }
  if (elHudStatsRow) {
    elHudStatsRow.querySelectorAll('.stat-bump-up, .stat-bump-down').forEach((el) => {
      el.classList.remove('stat-bump-up', 'stat-bump-down');
    });
  }
}

function cancelAllFx() {
  cancelChainAndFloatFx();
  if (activeDiceInterval) {
    clearInterval(activeDiceInterval);
    activeDiceInterval = null;
  }
  activeDiceSkipFn = null;
  activeDealCallback = null;
  isRolling = false;
  if (elDiceOverlay) {
    elDiceOverlay.classList.add('hidden');
  }
  if (elFloatLayer) {
    elFloatLayer.innerHTML = '';
  }
}

function defaultMeta() {
  return {
    unlockedEndings: {},
    reincarnationPoints: 0,
    totalRuns: 0,
    bestScore: 0,
    bestAge: 0,
    archives: [],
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
  } catch {}
}

function loadPaletteMode() {
  try {
    const saved = localStorage.getItem(PALETTE_STORAGE_KEY);
    if (saved && (saved === 'auto' || ACT_THEME_COLORS[saved])) return saved;
  } catch {}
  return 'auto';
}

function savePaletteMode(mode) {
  paletteMode = mode;
  try {
    localStorage.setItem(PALETTE_STORAGE_KEY, mode);
  } catch {}
  applyPalette();
  updatePaletteMenuUI();
}

function getEffectivePalette() {
  if (paletteMode !== 'auto') return paletteMode;
  if (currentView === 'ending') return 'act5';
  if (currentView === 'play' && runState) return `act${runState.act}`;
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

function updateSfxButtonUI() {
  const on = sfx.isEnabled();
  elSfxIcon.textContent = on ? '🔊' : '🔇';
  elBtnSfx.setAttribute('aria-pressed', String(on));
  elBtnSfx.title = on ? '点击静音（已开启 20 组合成音效）' : '点击开启合成音效';
}

function updateDangerVignette() {
  const active = currentView === 'play' && runState && isDangerEdge(runState);
  elDangerVignette?.classList.toggle('active', Boolean(active));
}

function showToast(msg) {
  elToast.textContent = msg;
  elToast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => elToast.classList.remove('show'), 2500);
}

function showActBanner(actObj) {
  if (!actObj) return;
  elActBannerRoman.textContent = `${actObj.roman} · ${actObj.ageRange}`;
  elActBannerTitle.textContent = actObj.name;
  elActBannerSub.textContent = actObj.tagline;
  elActBannerStrike.textContent = actObj.crossedOut;
  elActBanner.classList.add('show');
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => elActBanner.classList.remove('show'), 2300);
}

// ==================== TABLETOP MODE SWITCHER ====================
function setTabletopMode(mode) {
  const isTabletop = mode === 'play' || mode === 'draft';
  document.body.classList.toggle('mode-tabletop', isTabletop);
  elAppShell.classList.toggle('mode-tabletop', isTabletop);

  elHudActStamp.classList.toggle('hidden', mode !== 'play');
  elHudStatsRow.classList.toggle('hidden', mode !== 'play');
  elHandDock.classList.toggle('hidden', !isTabletop);
  elHandDraftActions.classList.toggle('hidden', mode !== 'draft');
  elAppFooter.classList.toggle('hidden', isTabletop);

  // In Play mode, hide codex button from topbar so top HUD remains ultra-clean (SFX, Chronicle, Palette)
  elBtnCodex.style.display = mode === 'play' ? 'none' : 'inline-flex';
}

// ==================== V3 VFX 2: PERSONA 5 DIAGONAL COMIC SLASH ====================
function triggerP5Slash(variant, text) {
  if (!elP5SlashLayer || !elP5SlashText) return;
  sfx.slashBanner(variant);
  if (prefersReducedMotion()) return;

  clearTimeout(p5SlashTimer);
  elP5SlashLayer.classList.remove('active', 'variant-allin', 'variant-blackswan', 'variant-crit', 'variant-busted');
  elP5SlashText.textContent = text;
  elP5SlashLayer.classList.add(`variant-${variant}`);
  void elP5SlashLayer.offsetWidth;
  elP5SlashLayer.classList.add('active');

  p5SlashTimer = setTimeout(() => {
    elP5SlashLayer.classList.remove('active');
  }, 860);
}

// ==================== VFX 5: 3-COLOR BASQUIAT PAINT SWIPE ====================
function triggerPaintSwipe(actObj, onMidpoint) {
  sfx.actTransition(actObj?.num || 2);
  if (!elPaintSwipe || prefersReducedMotion()) {
    if (onMidpoint) onMidpoint();
    return;
  }
  const cols = actObj?.swipeColors || ['#E5AA10', '#D92365', '#004FE0'];
  elPaintSwipe.style.setProperty('--sw1', cols[0]);
  elPaintSwipe.style.setProperty('--sw2', cols[1]);
  elPaintSwipe.style.setProperty('--sw3', cols[2]);
  elPaintSwipe.classList.remove('active');
  void elPaintSwipe.offsetWidth;
  elPaintSwipe.classList.add('active');

  scheduleFx(() => {
    if (onMidpoint) onMidpoint();
  }, 240);

  scheduleFx(() => {
    elPaintSwipe.classList.remove('active');
  }, 680);
}

// ==================== VFX 3: GEOMETRIC OIL-PAINT SHARD BURST ====================
function triggerCritShards(anchorEl) {
  if (!elBurstLayer || prefersReducedMotion()) return;
  const rect = anchorEl?.getBoundingClientRect() || {
    left: window.innerWidth / 2,
    top: window.innerHeight * 0.4,
    width: 0,
    height: 0,
  };
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + Math.min(rect.height / 3, 90);
  const colors = ['#FFD21F', '#FF3B7F', '#00F0FF', '#C5F000', '#D9381E', '#FAF4E4'];

  const frag = document.createDocumentFragment();
  for (let i = 0; i < 18; i++) {
    const shard = document.createElement('span');
    shard.className = 'paint-shard';
    const angle = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.35;
    const dist = 55 + Math.random() * 115;
    const dx = Math.round(Math.cos(angle) * dist);
    const dy = Math.round(Math.sin(angle) * dist - 20);
    const rot = Math.round((Math.random() - 0.5) * 420);
    shard.style.left = `${cx}px`;
    shard.style.top = `${cy}px`;
    shard.style.background = colors[i % colors.length];
    shard.style.width = `${8 + Math.round(Math.random() * 8)}px`;
    shard.style.height = `${8 + Math.round(Math.random() * 8)}px`;
    shard.style.setProperty('--dx', `${dx}px`);
    shard.style.setProperty('--dy', `${dy}px`);
    shard.style.setProperty('--rot', `${rot}deg`);
    frag.appendChild(shard);
  }
  elBurstLayer.appendChild(frag);
  scheduleFx(() => {
    elBurstLayer.innerHTML = '';
  }, 760);
}

// ==================== V3 VFX 4b: FLOATING CARD DELTAS ====================
function spawnCardFloatingDeltas(anchorEl, delta, gainedTags = []) {
  if (!elFloatLayer || prefersReducedMotion()) return;
  const rect = anchorEl?.getBoundingClientRect() || {
    left: window.innerWidth / 2 - 140,
    top: window.innerHeight * 0.3,
    width: 280,
    height: 240,
  };

  const items = [];
  for (const k of STAT_KEYS) {
    const v = delta?.[k] || 0;
    if (v !== 0) {
      items.push({
        text: `${v > 0 ? '+' : ''}${v} ${STAT_META[k].label}`,
        cls: v > 0 ? 'is-pos' : 'is-neg',
      });
    }
  }
  for (const tid of gainedTags || []) {
    const tag = content.tagsById.get(tid);
    if (tag) {
      items.push({
        text: `+${tag.label}`,
        cls: tag.negative ? 'is-curse' : 'is-tag',
      });
    }
  }

  if (items.length === 0) return;

  const baseCx = rect.left + rect.width / 2;
  const baseCy = rect.top + Math.min(rect.height * 0.34, 130);
  const spreadStep = Math.min(84, Math.max(46, Math.floor(rect.width / Math.max(2, items.length + 0.5))));

  items.forEach((item, idx) => {
    scheduleFx(() => {
      const el = document.createElement('div');
      el.className = `fx-card-delta ${item.cls}`;
      const offsetX = (idx - (items.length - 1) / 2) * spreadStep * 0.55;
      const offsetY = (idx % 2) * 18;
      const x = Math.max(66, Math.min(window.innerWidth - 66, baseCx + offsetX));
      const y = Math.max(96, baseCy + offsetY);
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.textContent = item.text;
      elFloatLayer.appendChild(el);
      scheduleFx(() => el.remove(), 960);
    }, idx * 75);
  });
}

// ==================== V3 VFX 1: BALATRO CHAIN TRIGGER POP ====================
function triggerStatBump(statKey, isPositive = true) {
  const box = elHudStatsRow?.querySelector(`.stat-box[data-stat="${statKey}"]`);
  if (!box) return;
  box.classList.remove('stat-bump-up', 'stat-bump-down');
  void box.offsetWidth;
  box.classList.add(isPositive ? 'stat-bump-up' : 'stat-bump-down');
  scheduleFx(() => {
    box.classList.remove('stat-bump-up', 'stat-bump-down');
  }, 400);
}

function ensureHandCardVisibleInTrack(cardEl) {
  if (!elHandScroll || !cardEl) return;
  const trackRect = elHandScroll.getBoundingClientRect();
  const cardRect = cardEl.getBoundingClientRect();
  if (cardRect.left < trackRect.left + 8) {
    elHandScroll.scrollLeft -= trackRect.left - cardRect.left + 14;
  } else if (cardRect.right > trackRect.right - 8) {
    elHandScroll.scrollLeft += cardRect.right - trackRect.right + 14;
  }
}

function spawnChainPopBadge(cardEl, label, cardType, isNegative) {
  if (!elFloatLayer || !cardEl) return;
  const rect = cardEl.getBoundingClientRect();
  const cx = Math.max(46, Math.min(window.innerWidth - 46, rect.left + rect.width / 2));
  const cy = Math.max(70, rect.top - 10);

  const badge = document.createElement('div');
  badge.className = `fx-chain-badge ${isNegative ? 'is-neg' : cardType === 'relic' ? 'is-relic' : ''}`;
  badge.style.left = `${cx}px`;
  badge.style.top = `${cy}px`;
  badge.textContent = label;
  elFloatLayer.appendChild(badge);
  scheduleFx(() => badge.remove(), 760);
}

function runBalatroChainSequence(chainPops = [], delta = {}) {
  // Always bump stats that actually changed on settlement
  for (const k of STAT_KEYS) {
    if (delta?.[k] > 0) triggerStatBump(k, true);
    else if (delta?.[k] < 0) triggerStatBump(k, false);
  }

  if (!chainPops || chainPops.length === 0 || prefersReducedMotion()) return;

  chainPops.forEach((pop, idx) => {
    scheduleFx(() => {
      const cardEl = elHandScroll?.querySelector(`.v-card[data-card-id="${CSS.escape(pop.cardId)}"]`);
      if (cardEl) {
        ensureHandCardVisibleInTrack(cardEl);
        cardEl.classList.remove('chain-pop', 'chain-pop-neg');
        void cardEl.offsetWidth;
        cardEl.classList.add(pop.isNegative ? 'chain-pop-neg' : 'chain-pop');
        spawnChainPopBadge(cardEl, pop.label, pop.cardType, pop.isNegative);
        scheduleFx(() => {
          cardEl.classList.remove('chain-pop', 'chain-pop-neg');
        }, 460);
      }

      // Synchronously bump corresponding top HUD stat boxes
      const statsToBump = pop.statKeys && pop.statKeys.length > 0 ? pop.statKeys : [];
      statsToBump.forEach((sk) => triggerStatBump(sk, !pop.isNegative));

      sfx.chainPop(idx, Boolean(pop.isNegative));
    }, 170 + idx * 220);
  });
}

// ==================== V3 VFX 3: SLAY THE SPIRE CARD DEAL OUT & SLAP ====================
function transitionCardWithDeal(updateFn) {
  const elCard = document.getElementById('play-event-card');
  if (!elCard || prefersReducedMotion()) {
    updateFn();
    return;
  }

  // If a previous deal is mid-flight, settle it immediately without stacking
  if (activeDealCallback) {
    const prev = activeDealCallback;
    activeDealCallback = null;
    prev();
  }

  sfx.cardFlip();
  elCard.classList.remove('fx-deal-in', 'fx-deal-out');
  void elCard.offsetWidth;
  elCard.classList.add('fx-deal-out');

  const completeDeal = () => {
    if (activeDealCallback !== completeDeal) return;
    activeDealCallback = null;
    updateFn();
    elMain.scrollTop = 0;
    const freshCard = document.getElementById('play-event-card');
    if (freshCard) {
      freshCard.classList.remove('fx-deal-out', 'fx-deal-in');
      void freshCard.offsetWidth;
      freshCard.classList.add('fx-deal-in');
      sfx.cardSlap();
      scheduleFx(() => freshCard.classList.remove('fx-deal-in'), 260);
    }
  };
  activeDealCallback = completeDeal;
  scheduleFx(completeDeal, 155);
}

// ==================== TOP HUD STATS (PERSISTENT NODES, ZERO CLS) ====================
function mountHudStatsOnce() {
  if (hudStatsMounted) return;
  elHudStatsRow.innerHTML = STAT_KEYS.map((k) => {
    const m = STAT_META[k];
    return `
      <div class="stat-box" data-stat="${k}">
        <div class="stat-head"><span>${m.icon} ${m.label}</span></div>
        <div class="stat-num" id="hud-stat-val-${k}">0</div>
        <div class="stat-bar"><div class="stat-bar-fill" id="hud-stat-bar-${k}" style="width:0%"></div></div>
      </div>
    `;
  }).join('');
  hudStatsMounted = true;
}

function updateTopHudStats() {
  if (!runState) return;
  mountHudStatsOnce();
  for (const k of STAT_KEYS) {
    const val = runState.stats[k];
    const maxRef = k === 'hp' ? (runState.hpMaxCap || 120) : 120;
    const pct = Math.max(0, Math.min(100, Math.round((val / maxRef) * 100)));
    const lowWarn = (k === 'hp' && val <= 16) || (k === 'mind' && val <= 16) || (k === 'wlth' && val <= 0);
    const box = elHudStatsRow.querySelector(`.stat-box[data-stat="${k}"]`);
    const numEl = document.getElementById(`hud-stat-val-${k}`);
    const barEl = document.getElementById(`hud-stat-bar-${k}`);
    if (numEl) numEl.textContent = String(val);
    if (barEl) barEl.style.width = `${pct}%`;
    if (box) box.classList.toggle('low-warn', lowWarn);
  }
}

function buildStaticStatsGridHtml() {
  return STAT_KEYS.map((k) => {
    const m = STAT_META[k];
    const val = runState.stats[k];
    const maxRef = k === 'hp' ? (runState.hpMaxCap || 120) : 120;
    const pct = Math.max(0, Math.min(100, Math.round((val / maxRef) * 100)));
    const lowWarn = (k === 'hp' && val <= 16) || (k === 'mind' && val <= 16) || (k === 'wlth' && val <= 0);
    return `
      <div class="stat-box ${lowWarn ? 'low-warn' : ''}" data-stat="${k}">
        <div class="stat-head"><span>${m.icon} ${m.label}</span></div>
        <div class="stat-num">${val}</div>
        <div class="stat-bar"><div class="stat-bar-fill" style="width:${pct}%"></div></div>
      </div>
    `;
  }).join('');
}

// ==================== BOTTOM VERTICAL HAND TRAY ENGINE ====================
function stripTagHash(label) {
  return String(label || '').replace(/^#/, '').replace(/\s+/g, '');
}

function buildPlayHandCards() {
  if (!runState) return [];
  const triggeredSet = new Set(lastResolution?.entry?.triggeredCardIds || []);
  const cards = [];

  // 1. ☠ Negative Curses (highest priority)
  const negTags = runState.tags
    .map((id) => content.tagsById.get(id))
    .filter((t) => t && t.negative);
  for (const t of negTags) {
    cards.push({
      id: t.id,
      type: 'curse',
      icon: '☠',
      shortName: stripTagHash(t.label),
      fullName: t.label,
      catLabel: '☠ 负面诅咒',
      badge: '每幕触发/绝境联动',
      desc: t.desc,
      rule: t.passiveDesc,
      risk: '部分高风险事件会因本诅咒解锁「⚡ 绝境破局」选项',
      triggered: triggeredSet.has(t.id),
      activeNote: triggeredSet.has(t.id) ? '⚡ 本幕已触发' : '☠ 缠身中',
    });
  }

  // 2. ⏳ Active Contracts (countdown urgency)
  for (const c of runState.contracts || []) {
    cards.push({
      id: `ctr_${c.id}`,
      type: 'contract',
      icon: '⏳',
      shortName: `${c.name}${c.turnsLeft}`,
      fullName: `${c.name}（剩 ${c.turnsLeft} 幕）`,
      catLabel: '⏳ 对赌契约',
      badge: `剩 ${c.turnsLeft} 幕验收`,
      desc: `黑市签署的限时对赌协议，剩余 ${c.turnsLeft} 幕到期查账。`,
      rule: `到期资产 ≥ ${c.targetWlth} 免还并额外奖励心态 +10、资产 +6`,
      risk: `若到期资产不足 ${c.targetWlth}，强制罚没并挂上负面诅咒！`,
      triggered: false,
      activeNote: `⏳ 倒计时 ${c.turnsLeft} 幕`,
    });
  }

  // 3. 🃏 Black Market Relics
  const relics = (runState.relicIds || [])
    .map((id) => content.relicsById?.get(id))
    .filter(Boolean);
  for (const r of relics) {
    cards.push({
      id: r.id,
      type: 'relic',
      icon: '🃏',
      shortName: r.name,
      fullName: r.name,
      catLabel: `🃏 ${r.badge || '黑市筹码'}`,
      badge: RARITY_LABELS[r.rarity] || '黑市筹码',
      desc: `“${r.flavor}”`,
      rule: `✓ ${r.effectDesc}`,
      risk: `⚠ ${r.riskDesc}`,
      triggered: triggeredSet.has(r.id),
      activeNote: triggeredSet.has(r.id) ? '⚡ 本幕已触发' : '✓ 规则生效中',
    });
  }

  // 4. ★ Starting Talents
  const talents = runState.talentIds
    .map((id) => content.talentsById.get(id))
    .filter(Boolean);
  for (const t of talents) {
    cards.push({
      id: t.id,
      type: 'talent',
      icon: '★',
      shortName: t.name,
      fullName: t.name,
      catLabel: `★ 天赋 · ${t.build}流`,
      badge: RARITY_LABELS[t.rarity] || t.rarity,
      desc: t.desc,
      rule: `本局常驻天赋（${t.build}流核心联动）`,
      risk: '',
      triggered: triggeredSet.has(t.id),
      activeNote: triggeredSet.has(t.id) ? '⚡ 本幕已触发' : '✓ 常驻生效',
    });
  }

  // 5. # In-Run Positive Tags
  const posTags = runState.tags
    .map((id) => content.tagsById.get(id))
    .filter((t) => t && !t.negative);
  for (const t of posTags) {
    cards.push({
      id: t.id,
      type: 'tag',
      icon: '#',
      shortName: stripTagHash(t.label),
      fullName: t.label,
      catLabel: '# 局内词条',
      badge: t.category === 'chain' ? '伏笔词条' : '永久特质',
      desc: t.desc,
      rule: t.passiveDesc,
      risk: '',
      triggered: triggeredSet.has(t.id),
      activeNote: triggeredSet.has(t.id) ? '⚡ 本幕已触发' : '✓ 词条生效',
    });
  }

  // 6. 🌐 Era Background Card
  const era = content.erasById.get(runState.eraId);
  if (era) {
    cards.push({
      id: era.id,
      type: 'era',
      icon: '🌐',
      shortName: era.name,
      fullName: `时代背景：${era.name}`,
      catLabel: `🌐 ${era.badge}`,
      badge: '全世环境',
      desc: era.summary,
      rule: `时代修正：${era.effectDesc}`,
      risk: '',
      triggered: triggeredSet.has(era.id),
      activeNote: triggeredSet.has(era.id) ? '⚡ 本幕已触发' : '✓ 时代常驻',
    });
  }

  return cards;
}

function buildDraftHandCards() {
  if (!draftState) return [];
  const cards = [];
  const selectedTalents = draftState.selectedIds
    .map((id) => content.talentsById.get(id))
    .filter(Boolean);

  for (const t of selectedTalents) {
    cards.push({
      id: t.id,
      type: 'talent',
      icon: '★',
      shortName: t.name,
      fullName: t.name,
      catLabel: `★ 已选天赋 · ${t.build}流`,
      badge: RARITY_LABELS[t.rarity] || t.rarity,
      desc: t.desc,
      rule: '开局带入本世牌组（可在上方再次点击取消）',
      risk: '',
      triggered: false,
      activeNote: '✓ 已入选',
    });
  }

  const era = draftState.era;
  if (era) {
    cards.push({
      id: era.id,
      type: 'era',
      icon: '🌐',
      shortName: era.name,
      fullName: `时代背景：${era.name}`,
      catLabel: `🌐 ${era.badge}`,
      badge: '本世时代',
      desc: era.summary,
      rule: `时代修正：${era.effectDesc}`,
      risk: '',
      triggered: false,
      activeNote: '✓ 已锁定',
    });
  }
  return cards;
}

function closeHandPopups() {
  selectedHandCardId = null;
  handAllOpen = false;
  elHandDetailPop?.classList.add('hidden');
  elHandAllPop?.classList.add('hidden');
  elBtnHandAll?.classList.remove('active');
  elBtnHandAll?.setAttribute('aria-expanded', 'false');
  elHandScroll?.querySelectorAll('.v-card.selected').forEach((el) => el.classList.remove('selected'));
}

function renderHandDetailPopup(card) {
  if (!card) {
    elHandDetailPop.classList.add('hidden');
    return;
  }
  elHandDetailPop.className = `hand-detail-pop detail-${card.type}`;
  elHandDetailPop.innerHTML = `
    <div class="detail-pop-top">
      <div class="detail-pop-badges">
        <span class="detail-cat-stamp detail-cat-${card.type}">${esc(card.catLabel)}</span>
        <span class="detail-status-pill ${card.triggered ? 'is-active' : ''}">${esc(card.activeNote)}</span>
      </div>
      <button type="button" class="detail-close-btn" id="btn-detail-close" aria-label="收起详情">✕</button>
    </div>
    <h3 class="detail-pop-title">${esc(card.icon)} ${esc(card.fullName)}</h3>
    <p class="detail-pop-desc">${esc(card.desc)}</p>
    ${card.rule ? `<div class="detail-pop-rule">${esc(card.rule)}</div>` : ''}
    ${card.risk ? `<div class="detail-pop-risk">${esc(card.risk)}</div>` : ''}
  `;
  elHandDetailPop.classList.remove('hidden');
  document.getElementById('btn-detail-close')?.addEventListener('click', (e) => {
    e.stopPropagation();
    sfx.click();
    closeHandPopups();
  });
}

function renderHandAllPopup() {
  if (!handAllOpen) {
    elHandAllPop.classList.add('hidden');
    elBtnHandAll.classList.remove('active');
    elBtnHandAll.setAttribute('aria-expanded', 'false');
    return;
  }

  const groups = [
    { key: 'curse', title: '☠ 负面诅咒' },
    { key: 'contract', title: '⏳ 进行中对赌' },
    { key: 'relic', title: '🃏 命运黑市筹码' },
    { key: 'talent', title: '★ 开局天赋' },
    { key: 'tag', title: '# 局内词条' },
    { key: 'era', title: '🌐 时代背景' },
  ];

  const groupsHtml = groups
    .map((g) => {
      const list = currentHandCards.filter((c) => c.type === g.key);
      if (list.length === 0) return '';
      return `
        <div>
          <div class="hand-all-group-title">${g.title} (${list.length})</div>
          <div style="display:flex;flex-direction:column;gap:5px;">
            ${list
              .map(
                (c) => `
              <button type="button" class="hand-all-item ${c.type === 'curse' ? 'is-curse' : ''}" data-pick-id="${esc(c.id)}">
                <div class="hand-all-item-top">
                  <span>${esc(c.icon)} ${esc(c.fullName)}</span>
                  <span class="detail-status-pill ${c.triggered ? 'is-active' : ''}">${esc(c.activeNote)}</span>
                </div>
                <div class="hand-all-item-desc">${esc(c.rule || c.desc)}</div>
              </button>
            `
              )
              .join('')}
          </div>
        </div>
      `;
    })
    .join('');

  elHandAllPop.innerHTML = `
    <div class="hand-all-head">
      <span>🎒 本世完整构筑盘点（${currentHandCards.length} 张）</span>
      <button type="button" class="detail-close-btn" id="btn-hand-all-close" aria-label="收起全部清单">✕</button>
    </div>
    <div class="hand-all-body">
      ${groupsHtml || '<div class="hand-all-item-desc">尚未选取手牌。</div>'}
    </div>
  `;

  elHandAllPop.classList.remove('hidden');
  elBtnHandAll.classList.add('active');
  elBtnHandAll.setAttribute('aria-expanded', 'true');

  document.getElementById('btn-hand-all-close')?.addEventListener('click', (e) => {
    e.stopPropagation();
    sfx.click();
    closeHandPopups();
  });

  elHandAllPop.querySelectorAll('.hand-all-item[data-pick-id]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.pickId;
      handAllOpen = false;
      elHandAllPop.classList.add('hidden');
      elBtnHandAll.classList.remove('active');
      elBtnHandAll.setAttribute('aria-expanded', 'false');
      selectHandCard(id);
    });
  });
}

function selectHandCard(cardId) {
  const card = currentHandCards.find((c) => c.id === cardId);
  if (!card) return;
  if (selectedHandCardId === cardId) {
    sfx.click();
    closeHandPopups();
    return;
  }
  handAllOpen = false;
  elHandAllPop.classList.add('hidden');
  elBtnHandAll.classList.remove('active');
  elBtnHandAll.setAttribute('aria-expanded', 'false');

  selectedHandCardId = cardId;
  sfx.cardFlip();

  elHandScroll.querySelectorAll('.v-card[data-card-id]').forEach((btn) => {
    const match = btn.dataset.cardId === cardId;
    btn.classList.toggle('selected', match);
    btn.setAttribute('aria-pressed', String(match));
    if (match) ensureHandCardVisibleInTrack(btn);
  });

  renderHandDetailPopup(card);
}

function renderHandDock(mode = 'play') {
  currentHandCards = mode === 'draft' ? buildDraftHandCards() : buildPlayHandCards();

  // Keep selected card valid if still in hand
  if (selectedHandCardId && !currentHandCards.some((c) => c.id === selectedHandCardId)) {
    selectedHandCardId = null;
    elHandDetailPop.classList.add('hidden');
  }

  const totalCount = currentHandCards.length;
  elHandDockLabel.textContent = mode === 'draft' ? `🎒 待入牌组 (${draftState?.selectedIds.length || 0}/3天赋)` : `🎒 本世构筑手牌`;
  elHandDockHint.textContent = mode === 'draft' ? '点牌预览' : totalCount > 8 ? '左右滑动 · 点牌抽出' : '点牌抽出看规则';
  elBtnHandAll.textContent = `全部 (${totalCount})`;

  // Density tier for crisp overlapping on 390px mobile
  elHandScroll.classList.remove('hand-density-loose', 'hand-density-medium', 'hand-density-tight');
  if (totalCount >= 13) elHandScroll.classList.add('hand-density-tight');
  else if (totalCount >= 9) elHandScroll.classList.add('hand-density-medium');
  else elHandScroll.classList.add('hand-density-loose');

  const cardsHtml = currentHandCards
    .map((c) => {
      const isSelected = selectedHandCardId === c.id;
      const cleanName = String(c.shortName || '').replace(/\s+/g, '');
      const sizeCls = cleanName.length >= 7 ? 'is-xlong' : cleanName.length >= 6 ? 'is-long' : '';
      return `
        <button
          type="button"
          role="listitem"
          class="v-card v-card-${c.type} ${isSelected ? 'selected' : ''} ${c.triggered ? 'was-triggered' : ''}"
          data-card-id="${esc(c.id)}"
          data-card-type="${esc(c.type)}"
          aria-pressed="${isSelected}"
          title="${esc(c.fullName)}"
        >
          <span class="v-card-ico" aria-hidden="true">${esc(c.icon)}</span>
          <span class="v-card-name ${sizeCls}">${esc(cleanName)}</span>
        </button>
      `;
    })
    .join('');

  let emptySlotsHtml = '';
  if (mode === 'draft' && draftState) {
    const emptyNeeded = Math.max(0, 3 - draftState.selectedIds.length);
    for (let i = 0; i < emptyNeeded; i++) {
      emptySlotsHtml += `
        <div class="v-card v-card-empty" aria-hidden="true">
          <span class="v-card-ico">＋</span>
          <span class="v-card-name">待选天赋</span>
        </div>
      `;
    }
  }

  elHandScroll.innerHTML = cardsHtml + emptySlotsHtml;

  elHandScroll.querySelectorAll('.v-card[data-card-id]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      selectHandCard(btn.dataset.cardId);
    });
  });

  if (selectedHandCardId) {
    const selected = currentHandCards.find((c) => c.id === selectedHandCardId);
    if (selected) renderHandDetailPopup(selected);
  }
  if (handAllOpen) {
    renderHandAllPopup();
  }
}

// ==================== TOPBAR & MODALS ====================
function getFreeRerollCount() {
  return Math.min(5, 1 + Math.floor((meta.reincarnationPoints || 0) / 2));
}

function updateTopbar() {
  const unlockedCount = Object.keys(meta.unlockedEndings || {}).length;
  const totalEndings = content ? content.endings.length : 24;
  elCodexCounter.textContent = `${unlockedCount}/${totalEndings}`;
  elBtnChronicle.style.display = runState && (currentView === 'play' || currentView === 'ending') ? 'inline-flex' : 'none';

  if (currentView === 'play' && runState) {
    const act = ACTS[runState.act - 1];
    const totalTurnsDisplay = runState.turn > 17 ? 18 : 17;
    elTopSub.textContent = act.name;
    elHudActRoman.textContent = act.roman;
    elHudActAge.textContent = `${runState.age}岁`;
    elHudActTurn.textContent = `${runState.turn}/${totalTurnsDisplay}`;
  } else if (currentView === 'draft') {
    elTopSub.textContent = '开局抽卡';
  } else if (currentView === 'ending' && runState) {
    elTopSub.textContent = `ARCHIVE · ${runState.grade}`;
  } else {
    elTopSub.textContent = 'REBIRTH · V3';
  }
}

function openModal(title, html) {
  closeHandPopups();
  sfx.cardFlip();
  elModalTitle.textContent = title;
  elModalBody.innerHTML = html;
  elModalBackdrop.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  elModalBackdrop.classList.add('hidden');
  if (!document.body.classList.contains('mode-tabletop')) {
    document.body.style.overflow = '';
  }
  confirmResetArmed = false;
}

// ==================== DATA LOADING ====================
async function loadGameContent() {
  const files = [
    'eras.json',
    'tags.json',
    'talents.json',
    'relics.json',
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
  const [eras, tags, talents, relics, endings, a1, a2, a3, a4, a5, bs] = results;
  return indexContent({
    eras,
    tags,
    talents,
    relics,
    endings,
    events: [...a1, ...a2, ...a3, ...a4, ...a5, ...bs],
  });
}

// ==================== RENDER: TITLE VIEW ====================
function renderTitle() {
  cancelAllFx();
  closeHandPopups();
  currentView = 'title';
  playShellMounted = false;
  lastResolution = null;
  allInArmed = false;
  isRolling = false;
  setTabletopMode('none');
  applyPalette();
  updateTopbar();
  updateDangerVignette();

  const unlockedCount = Object.keys(meta.unlockedEndings).length;
  const totalEndings = content.endings.length;

  elMain.innerHTML = `
    <section class="b-card hero-card">
      <div class="hero-top-meta">
        <span class="stamp">BASQUIAT × TABLETOP V3</span>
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
        V3 实体牌桌高爽版：底部竖排手牌托盘点选抽出 · 小丑牌连锁计分弹跳 · P5 漫画斜切冲屏 · 实体甩卡拍桌换幕 · 双骰砸桌爆数飘字。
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
          <button type="button" class="btn-ghost" id="btn-open-howto">📖 V3 牌桌指南</button>
        </div>
      </div>
    </section>
  `;

  document.getElementById('btn-start-new').addEventListener('click', () => {
    sfx.click();
    startDraft();
  });
  document.getElementById('btn-open-codex').addEventListener('click', () => openCodexModal('endings'));
  document.getElementById('btn-open-howto').addEventListener('click', openHowToModal);
}

// ==================== RENDER: DRAFT VIEW (3-STAGE TABLETOP) ====================
function startDraft() {
  cancelAllFx();
  closeHandPopups();
  playShellMounted = false;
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
  setTabletopMode('draft');
  applyPalette();
  updateTopbar();
  updateDangerVignette();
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
    <div class="draft-stage-wrap">
      <section class="b-card era-card">
        <div class="era-head">
          <span class="stamp stamp-blue">本世时代背景 · ${esc(era.badge)}</span>
          <span class="strike-word">${esc(era.crossedOut)}</span>
        </div>
        <h2 class="era-name">${esc(era.name)}</h2>
        <p class="era-summary">${esc(era.summary)}</p>
        <div class="era-effect">时代修正：${esc(era.effectDesc)}</div>
      </section>

      <section class="b-card" style="display:flex;flex-direction:column;gap:9px;padding:12px;">
        <div class="draft-header">
          <h2 class="draft-title">开局天赋抽卡（6 选 3：已选 ${selectedIds.length}/3）</h2>
          <button type="button" class="btn-ghost" id="btn-reroll" style="min-height:36px;padding:4px 10px;font-size:12px;" ${rerollsLeft <= 0 ? 'disabled' : ''}>
            🔄 免费重抽 (${rerollsLeft})
          </button>
        </div>

        <div class="talent-grid">
          ${talentCardsHtml}
        </div>
      </section>
    </div>
  `;

  // Render live Draft vertical hand + confirm strip in Bottom Dock
  renderHandDock('draft');
  elHandDraftActions.innerHTML = `
    <button type="button" class="btn-ghost" id="btn-draft-back" style="flex:0 0 auto;">返回</button>
    <button type="button" class="btn-primary" id="btn-confirm-draft" style="flex:1;" ${selectedIds.length !== 3 ? 'disabled' : ''}>
      ${selectedIds.length === 3 ? '🚀 踏入第一幕 · 启蒙画布' : `请再选 ${3 - selectedIds.length} 个天赋入牌`}
    </button>
  `;

  elMain.querySelectorAll('.talent-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      closeHandPopups();
      const id = btn.dataset.tid;
      const idx = draftState.selectedIds.indexOf(id);
      if (idx !== -1) {
        draftState.selectedIds.splice(idx, 1);
        sfx.click();
      } else if (draftState.selectedIds.length < 3) {
        draftState.selectedIds.push(id);
        sfx.talentPick(draftState.selectedIds.length);
      } else {
        showToast('最多选择 3 个天赋，点已选天赋可取消');
        return;
      }
      renderDraft();
    });
  });

  document.getElementById('btn-reroll').addEventListener('click', () => {
    if (draftState.rerollsLeft <= 0) return;
    closeHandPopups();
    sfx.shuffle();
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

  document.getElementById('btn-draft-back').addEventListener('click', () => {
    sfx.click();
    renderTitle();
  });
  document.getElementById('btn-confirm-draft').addEventListener('click', () => {
    if (draftState.selectedIds.length !== 3) return;
    sfx.actTransition(1);
    beginRun(draftState.era.id, draftState.selectedIds);
  });
}

// ==================== GAMEPLAY (V3 3-STAGE TABLETOP SHELL) ====================
function beginRun(eraId, talentIds) {
  cancelAllFx();
  closeHandPopups();
  runState = createRunState(content, { eraId, talentIds });
  lastResolution = null;
  allInArmed = false;
  isRolling = false;
  newlyUnlockedEnding = false;
  playShellMounted = false;
  lastRenderedEventId = null;
  currentView = 'play';
  setTabletopMode('play');
  applyPalette();
  updateTopbar();
  updateTopHudStats();
  updateDangerVignette();
  renderPlay();
  showActBanner(ACTS[0]);
  elMain.scrollTop = 0;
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
  if (req.tagsAny) {
    parts.push(
      req.tagsAny
        .map((tid) => content.tagsById.get(tid)?.label || tid)
        .slice(0, 2)
        .join('/')
    );
  }
  if (req.minStats) {
    for (const [k, v] of Object.entries(req.minStats)) {
      parts.push(`${STAT_META[k]?.label || k}≥${v}`);
    }
  }
  if (req.maxStats) {
    for (const [k, v] of Object.entries(req.maxStats)) {
      parts.push(`${STAT_META[k]?.label || k}≤${v}`);
    }
  }
  return parts.join(' + ');
}

function formatDeltaCompact(delta, mult = 1) {
  if (!delta) return '';
  return STAT_KEYS.filter((k) => delta[k])
    .map((k) => {
      const v = Math.round(delta[k] * mult);
      return `${STAT_META[k].icon}${v > 0 ? '+' : ''}${v}`;
    })
    .join(' ');
}

function mountPlayShell() {
  elMain.innerHTML = `
    <div class="play-stage-wrap">
      <div class="tactics-bar" id="play-tactics-bar" aria-label="局内主动战术">
        <button type="button" class="tactic-btn" id="btn-tactic-allin">
          <span>🔥 梭哈×2</span>
          <span class="tactic-count" id="cnt-allin">2</span>
        </button>
        <button type="button" class="tactic-btn" id="btn-tactic-reroll">
          <span>🎲 改命</span>
          <span class="tactic-count" id="cnt-reroll">2</span>
        </button>
        <button type="button" class="tactic-btn" id="btn-tactic-shuffle">
          <span>🃏 换牌</span>
          <span class="tactic-count" id="cnt-shuffle">1</span>
        </button>
      </div>

      <div class="stage-card-slot">
        <section class="b-card event-card event-card-stable" id="play-event-card"></section>
      </div>
    </div>
  `;

  document.getElementById('btn-tactic-allin').addEventListener('click', () => {
    closeHandPopups();
    if (isRolling || lastResolution || runState.pendingMarket) return;
    if ((runState.tactics?.allIn || 0) <= 0) {
      showToast('本局 🔥梭哈加注 次数已用完（暴击或黑市可补充）');
      return;
    }
    allInArmed = !allInArmed;
    if (allInArmed) {
      sfx.allIn();
      triggerP5Slash('allin', '🔥 ALL-IN!! // 孤注一掷 🔥');
      showToast('🔥 梭哈已开启！本次检定正收益 ×2，失败惩罚也 ×2！');
    } else {
      sfx.click();
      showToast('已收起梭哈筹码');
    }
    renderPlay();
  });

  document.getElementById('btn-tactic-reroll').addEventListener('click', () => {
    closeHandPopups();
    if (isRolling) return;
    if (lastResolution?.canReroll) {
      executeReroll();
      return;
    }
    sfx.click();
    showToast(`剩余 ${runState.tactics?.reroll || 0} 次 🎲不服改命：掷骰失败/大失败时可耗 1 点心态当场重掷！`);
  });

  document.getElementById('btn-tactic-shuffle').addEventListener('click', () => {
    closeHandPopups();
    if (isRolling || lastResolution || runState.pendingMarket) return;
    const res = shuffleCurrentEvent(runState, content);
    if (!res.ok) {
      showToast(res.reason);
      return;
    }
    cancelChainAndFloatFx();
    sfx.shuffle();
    allInArmed = false;
    lastRenderedEventId = null;
    showToast(`🃏 ${res.buffText}`);
    transitionCardWithDeal(() => {
      renderPlay();
    });
  });

  playShellMounted = true;
}

function renderPlay() {
  if (!playShellMounted) {
    mountPlayShell();
  }

  const act = ACTS[runState.act - 1];

  // 1. Update locked-height Top Fixed HUD (0px layout shift!)
  updateTopbar();
  updateTopHudStats();

  // 2. Update Bottom Fixed Vertical Hand Tray (0px layout shift!)
  renderHandDock('play');

  // 3. Update Tactics Bar
  const inDecision = !lastResolution && !runState.pendingMarket && !isRolling;
  const btnAllIn = document.getElementById('btn-tactic-allin');
  const btnReroll = document.getElementById('btn-tactic-reroll');
  const btnShuffle = document.getElementById('btn-tactic-shuffle');

  document.getElementById('cnt-allin').textContent = String(runState.tactics?.allIn || 0);
  document.getElementById('cnt-reroll').textContent = String(runState.tactics?.reroll || 0);
  document.getElementById('cnt-shuffle').textContent = String(runState.tactics?.shuffle || 0);

  btnAllIn.classList.toggle('armed', Boolean(allInArmed && inDecision));
  btnAllIn.disabled = !inDecision || (runState.tactics?.allIn || 0) <= 0;
  btnReroll.classList.toggle('armed', Boolean(lastResolution?.canReroll));
  btnReroll.disabled = isRolling || (!lastResolution?.canReroll && (runState.tactics?.reroll || 0) <= 0);
  btnShuffle.disabled = !inDecision || (runState.tactics?.shuffle || 0) <= 0;

  updateDangerVignette();

  // 4. Render Middle Main Stage Card
  const elCard = document.getElementById('play-event-card');
  elCard.classList.remove('fx-blackswan', 'fx-foreshadow', 'fx-crit-pop', 'fx-busted-shake');

  if (runState.pendingMarket && !lastResolution) {
    renderBlackMarketInCard(elCard);
    return;
  }

  if (lastResolution) {
    renderOutcomeInCard(elCard, lastResolution);
    return;
  }

  const event = content.eventsById.get(runState.currentEventId);
  if (event) {
    renderEventInCard(elCard, act, event);
  }
}

function renderBlackMarketInCard(elCard) {
  const offers = (runState.pendingMarket.offers || [])
    .map((id) => content.relicsById?.get(id))
    .filter(Boolean);
  const toAct = ACTS[(runState.pendingMarket.toAct || runState.act) - 1];

  elCard.innerHTML = `
    <div class="event-stage">
      <div class="market-head">
        <div class="event-meta-row">
          <span class="stamp stamp-red">BLACK MARKET // 命运黑市</span>
          <span class="strike-word">循规蹈矩</span>
        </div>
        <h2 class="market-title">跨入「${esc(toAct?.name || '')}」前的禁忌交易</h2>
        <p class="market-sub">挑一张改写命运规则的黑市筹码入牌，或选择稳健休整跳过。</p>
      </div>

      <div class="market-cards">
        ${offers
          .map(
            (rel) => `
          <button type="button" class="relic-card relic-${esc(rel.rarity)}" data-rid="${esc(rel.id)}">
            <div class="relic-top">
              <span class="relic-name">🃏 ${esc(rel.name)}</span>
              <span class="rarity-pill rarity-${rel.rarity === 'contract' ? 'legendary' : rel.rarity === 'cursed' ? 'rare' : 'common'}">${esc(rel.badge || RARITY_LABELS[rel.rarity])}</span>
            </div>
            <div class="relic-flavor">“${esc(rel.flavor)}”</div>
            <div class="relic-effect">✓ ${esc(rel.effectDesc)}</div>
            <div class="relic-risk">⚠ ${esc(rel.riskDesc)}</div>
          </button>
        `
          )
          .join('')}

        <button type="button" class="choice-btn" id="btn-market-skip">
          <div class="choice-top-row">
            <span class="choice-label">🍵 稳健休整跳过黑市（不签禁忌契约）</span>
            <span class="choice-type-pill">保底回血</span>
          </div>
          <div class="choice-breakdown">
            <span class="choice-breakdown-item">❤️ 健康 +6</span>
            <span class="choice-breakdown-item">✨ 心态 +5</span>
            <span class="choice-breakdown-item">🎲 改命 +1</span>
          </div>
        </button>
      </div>
    </div>
  `;

  elCard.querySelectorAll('.relic-card[data-rid]').forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      closeHandPopups();
      const rid = btn.dataset.rid;
      const res = pickMarketRelic(runState, content, rid);
      sfx.talentPick(idx + 1);
      showToast(res.resultText);
      lastRenderedEventId = null;
      transitionCardWithDeal(() => {
        renderPlay();
        spawnCardFloatingDeltas(document.getElementById('play-event-card'), res.delta, []);
        for (const k of STAT_KEYS) {
          if (res.delta?.[k] > 0) triggerStatBump(k, true);
          else if (res.delta?.[k] < 0) triggerStatBump(k, false);
        }
      });
    });
  });

  document.getElementById('btn-market-skip').addEventListener('click', () => {
    closeHandPopups();
    const res = pickMarketRelic(runState, content, null);
    showToast(res.resultText);
    lastRenderedEventId = null;
    transitionCardWithDeal(() => {
      renderPlay();
      spawnCardFloatingDeltas(document.getElementById('play-event-card'), res.delta, []);
      for (const k of STAT_KEYS) {
        if (res.delta?.[k] > 0) triggerStatBump(k, true);
      }
    });
  });
}

function renderEventInCard(elCard, act, event) {
  const isFreshEvent = lastRenderedEventId !== event.id;
  lastRenderedEventId = event.id;

  const isBlackSwan = Boolean(event.blackSwan);
  const isForeshadow = Boolean(!isBlackSwan && event.chainStep && event.chainStep > 1);

  if (isBlackSwan) {
    elCard.classList.add('fx-blackswan');
    if (isFreshEvent) {
      sfx.blackSwan();
      triggerP5Slash('blackswan', '⚠ BLACK SWAN // 黑天鹅来袭 ⚠');
    }
  } else if (isForeshadow) {
    elCard.classList.add('fx-foreshadow');
    if (isFreshEvent) sfx.foreshadow();
  }

  const topFxHtml = isBlackSwan
    ? `<div class="bs-hazard-tape"><span>⚠ BLACK SWAN // 黑天鹅突发事件</span></div>`
    : isForeshadow
    ? `<div class="foreshadow-ribbon">↺ 跨幕伏笔已回收 · STEP ${event.chainStep}</div>`
    : '';

  const badges = [];
  if (isBlackSwan) badges.push('<span class="stamp stamp-red">⚡ 突发黑天鹅</span>');
  else if (isForeshadow) badges.push(`<span class="stamp stamp-blue">🔗 伏笔回收 STEP ${event.chainStep}</span>`);
  else if (event.chainStep === 1) badges.push('<span class="stamp">🌱 命运伏笔</span>');
  else badges.push(`<span class="stamp">${act.roman} · 人生切片</span>`);

  const choicesData = getAvailableChoices(runState, event);
  const choicesHtml = choicesData
    .map(({ choice, unlocked }) => {
      if (!unlocked && choice.type === 'desperate' && choicesData.filter((x) => x.unlocked || x.choice.type !== 'desperate').length >= 4) {
        return '';
      }

      if (!unlocked) {
        return `
          <button type="button" class="choice-btn choice-locked" disabled>
            <div class="choice-top-row">
              <span class="choice-label">🔒 ${esc(choice.label)}</span>
              <span class="choice-type-pill">未解锁</span>
            </div>
            <div class="choice-breakdown">
              <span class="choice-breakdown-item">需满足：${esc(formatRequirementHint(choice.req))}</span>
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
        const isDesp = choice.type === 'desperate';
        cls = isDesp ? 'choice-desperate' : isGamble ? 'choice-gamble' : '';
        if (allInArmed) cls += ' allin-preview';

        const pillCls = isDesp ? 'pill-desperate' : isGamble ? 'pill-gamble' : 'pill-check';
        const pillPrefix = isDesp ? '⚡ 绝境' : isGamble ? '🔥 赌局' : '🎲 检定';
        pillHtml = `<span class="choice-type-pill ${pillCls}">${pillPrefix} ${calc.chance}%</span>`;

        const allInBadge = allInArmed
          ? `<span class="allin-tag-inline">🔥 梭哈×2 胜:${esc(formatDeltaCompact(choice.success?.delta, 2) || '加倍')} / 败:${esc(formatDeltaCompact(choice.fail?.delta, 1.8) || '重罚')}</span>`
          : `<span class="choice-breakdown-item">暴击≤${calc.critThreshold}</span>${calc.bustedThreshold <= 100 ? `<span class="choice-breakdown-item">翻车≥${calc.bustedThreshold}</span>` : '<span class="choice-breakdown-item">免疫翻车</span>'}`;

        breakdownHtml = `
          <div class="choice-breakdown">
            ${allInBadge}
            ${calc.breakdown
              .slice(0, 3)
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

  elCard.innerHTML = `
    ${topFxHtml}
    <div class="event-stage">
      <div class="event-meta-row">
        ${badges.join('')}
        <span class="strike-word">${esc(act.crossedOut)}</span>
      </div>
      <h2 class="event-title">${esc(event.title)}</h2>
      <p class="event-body">${esc(event.text)}</p>
      <div class="choices-list">
        ${choicesHtml}
      </div>
    </div>
  `;

  elCard.querySelectorAll('.choice-btn[data-cid]').forEach((btn) => {
    btn.addEventListener('click', () => {
      closeHandPopups();
      if (isRolling) return;
      const cid = btn.dataset.cid;
      const ch = event.choices.find((c) => c.id === cid);
      if (ch?.check) {
        runDiceSequenceAndResolve(ch, allInArmed);
      } else {
        cancelChainAndFloatFx();
        sfx.click();
        allInArmed = false;
        lastResolution = resolveChoice(runState, content, cid);
        renderPlay();
        const card = document.getElementById('play-event-card');
        spawnCardFloatingDeltas(card, lastResolution.entry.delta, lastResolution.entry.gainedTags);
        runBalatroChainSequence(lastResolution.entry.chainPops, lastResolution.entry.delta);
        if (lastResolution.enteredDanger) {
          scheduleFx(() => sfx.dangerBeat(), 200);
        }
      }
    });
  });
}

// ==================== V3 VFX 4: DISCO ELYSIUM PHYSICAL TWIN DICE BOUNCE ====================
function splitRollToTwinDice(roll) {
  const r = Math.max(1, Math.min(100, Math.round(roll)));
  if (r === 100) return { tens: '00', ones: '0' };
  const t = Math.floor(r / 10) * 10;
  const o = r % 10;
  return { tens: String(t).padStart(2, '0'), ones: String(o) };
}

function runDiceSequenceAndResolve(choice, useAllIn, customExec = null) {
  cancelChainAndFloatFx();
  const calc = computeChoiceChance(runState, content, choice);

  const settleOutcomeUI = () => {
    isRolling = false;
    allInArmed = false;
    activeDiceSkipFn = null;
    elDiceOverlay.classList.add('hidden');

    const entry = lastResolution?.entry;
    const tier = entry?.rollInfo?.tier;

    renderPlay();
    const freshCard = document.getElementById('play-event-card');
    spawnCardFloatingDeltas(freshCard, entry?.delta, entry?.gainedTags);

    if (tier === 'crit') {
      sfx.crit();
      triggerP5Slash('crit', '🔥 CRITICAL!! // 命运暴击 🔥');
      triggerCritShards(freshCard);
    } else if (tier === 'busted') {
      sfx.busted();
      triggerP5Slash('busted', '💀 BUSTED!! // 当场大翻车 💀');
    } else if (tier === 'success') {
      sfx.success();
    } else {
      sfx.fail();
    }

    runBalatroChainSequence(entry?.chainPops || [], entry?.delta || {});

    if (lastResolution?.enteredDanger) {
      scheduleFx(() => sfx.dangerBeat(), 240);
    }
  };

  const executeResolutionOnce = () => {
    if (customExec) {
      customExec();
    } else {
      lastResolution = resolveChoice(runState, content, choice.id, { allIn: useAllIn });
    }
  };

  if (prefersReducedMotion()) {
    executeResolutionOnce();
    settleOutcomeUI();
    return;
  }

  isRolling = true;
  elDiceKicker.textContent = useAllIn ? '🔥 梭哈双骰砸桌中…' : '🎲 命运双骰砸桌中…';
  elDiceKicker.classList.toggle('is-allin', Boolean(useAllIn));
  elDiceResult.className = 'dice-stage-result';
  elDiceResult.textContent = `目标线 ≤ ${calc.chance}% · 暴击 ≤ ${calc.critThreshold} · ${calc.bustedThreshold <= 100 ? `翻车 ≥ ${calc.bustedThreshold}` : '免疫翻车'}`;
  elDicePair.classList.remove('rolling', 'landed');
  elDiceOverlay.classList.remove('hidden');
  void elDicePair.offsetWidth;
  elDicePair.classList.add('rolling');

  let resolved = false;
  let settled = false;

  const landNow = (instant = false) => {
    if (activeDiceInterval) {
      clearInterval(activeDiceInterval);
      activeDiceInterval = null;
    }
    if (!resolved) {
      resolved = true;
      executeResolutionOnce();
    }
    if (instant) {
      if (!settled) {
        settled = true;
        settleOutcomeUI();
      }
      return;
    }

    const ri = lastResolution?.entry?.rollInfo;
    const split = splitRollToTwinDice(ri?.roll || 50);
    elDieTensVal.textContent = split.tens;
    elDieOnesVal.textContent = split.ones;
    elDicePair.classList.remove('rolling');
    void elDicePair.offsetWidth;
    elDicePair.classList.add('landed');
    sfx.diceLand();

    const tierLabel = {
      crit: '🔥 CRITICAL 暴击!',
      success: ri?.flipped ? '⚡ 逆天翻盘!' : '✓ SUCCESS 检定过关',
      fail: '✕ FAIL 检定未过',
      busted: '💀 BUSTED 灾难翻车!',
    }[ri?.tier || 'fail'];

    elDiceResult.className = `dice-stage-result tier-${ri?.tier || 'fail'}`;
    elDiceResult.textContent = `${split.tens} + ${split.ones} = ${ri?.roll} / 目标 ≤ ${ri?.chance}% · ${tierLabel}`;

    scheduleFx(() => {
      if (!settled) {
        settled = true;
        settleOutcomeUI();
      }
    }, 260);
  };

  activeDiceSkipFn = () => landNow(true);

  let step = 0;
  const totalSteps = 8;
  activeDiceInterval = setInterval(() => {
    step++;
    const fakeTens = String(Math.floor(Math.random() * 10) * 10).padStart(2, '0');
    const fakeOnes = String(Math.floor(Math.random() * 10));
    elDieTensVal.textContent = fakeTens;
    elDieOnesVal.textContent = fakeOnes;
    sfx.diceTick(step);
    if (step >= totalSteps) {
      landNow(false);
    }
  }, 52);
}

function executeReroll() {
  if (!lastResolution?.canReroll || isRolling) return;
  closeHandPopups();
  const snap = lastResolution.preChoiceSnapshot;
  const cid = lastResolution.choiceId;
  const wasAllIn = lastResolution.allInActive;
  const ev = content.eventsById.get(snap.currentEventId);
  const ch = ev?.choices.find((c) => c.id === cid);
  const elCard = document.getElementById('play-event-card');
  if (!ev || !ch || !elCard) return;

  sfx.reroll();
  runDiceSequenceAndResolve(ch, wasAllIn, () => {
    const { state: nextState, resolution } = rerollChoice(snap, content, cid, { allIn: wasAllIn });
    runState = nextState;
    lastResolution = resolution;
  });
}

function renderOutcomeInCard(elCard, resolution) {
  const entry = resolution.entry;
  const ri = entry.rollInfo;

  if (ri?.tier === 'crit') elCard.classList.add('fx-crit-pop');
  else if (ri?.tier === 'busted') elCard.classList.add('fx-busted-shake');

  let rollHtml = '';
  if (ri) {
    const tierMeta = {
      crit: { cls: 'roll-crit', stamp: 'CRITICAL!' },
      success: { cls: 'roll-win', stamp: ri.flipped ? 'FLIPPED!' : 'SUCCESS' },
      fail: { cls: 'roll-fail', stamp: 'FAIL' },
      busted: { cls: 'roll-busted', stamp: 'BUSTED!' },
    }[ri.tier || (ri.success ? 'success' : 'fail')];

    const split = splitRollToTwinDice(ri.roll);
    rollHtml = `
      <div class="roll-banner ${tierMeta.cls}">
        <span>
          <span class="mini-dice-pair" aria-hidden="true">
            <span class="mini-die mini-die-tens">${split.tens}</span>
            <span class="mini-die mini-die-ones">${split.ones}</span>
          </span>
          <strong>${ri.roll}</strong> / 目标 ≤ ${ri.chance}%${ri.allIn ? ' · 🔥梭哈×2' : ''}
        </span>
        <span class="roll-tier-stamp">${tierMeta.stamp}</span>
      </div>
    `;
  }

  const deltasHtml = STAT_KEYS.filter((k) => entry.delta[k] !== 0)
    .map((k) => {
      const v = entry.delta[k];
      const sign = v > 0 ? '+' : '';
      return `<span class="delta-pill ${v > 0 ? 'delta-pos' : 'delta-neg'}">${STAT_META[k].icon} ${STAT_META[k].label} ${sign}${v}</span>`;
    })
    .join('');

  const gainedTagsHtml = (entry.gainedTags || [])
    .map((tid) => {
      const t = content.tagsById.get(tid);
      if (!t) return '';
      if (t.negative) {
        return `<div class="tag-curse-badge">☠ 染上负面诅咒 ${esc(t.label)} — ${esc(t.passiveDesc)}</div>`;
      }
      return `<div class="tag-gained-badge">🏷️ 入牌新词条 ${esc(t.label)} — ${esc(t.passiveDesc)}</div>`;
    })
    .join('');

  const removedTagsHtml = (entry.removedTags || [])
    .map((tid) => {
      const t = content.tagsById.get(tid);
      return t ? `<div class="tag-gained-badge">✨ 已净化负面词条 ${esc(t.label)}！</div>` : '';
    })
    .join('');

  const triggersHtml = entry.triggers.length
    ? `
      <div class="trigger-list">
        ${entry.triggers
          .map((tr) => `<div class="trigger-badge">⚡ ${esc(tr.source)}：${esc(tr.text)}</div>`)
          .join('')}
      </div>
    `
    : '';

  const frictionHtml = entry.frictionLabel
    ? `<div class="friction-note">※ 本幕已计入现实重力：${esc(entry.frictionLabel)}</div>`
    : '';

  const rerollBtnHtml = resolution.canReroll
    ? `
      <button type="button" class="btn-reroll-action" id="btn-outcome-reroll">
        🎲 耗 1 点心态 · 不服改命重掷！（剩余 ${resolution.preChoiceSnapshot.tactics.reroll} 次）
      </button>
    `
    : '';

  const nextBtnLabel = resolution.finished
    ? '👑 揭晓终局结算海报 →'
    : resolution.actChanged
    ? `🎨 跨入 ${resolution.newAct.roman} · ${resolution.newAct.name}（命运黑市）→`
    : `进入下一幕（${runState.age} 岁）→`;

  elCard.innerHTML = `
    <div class="event-stage">
      <div class="event-meta-row">
        <span class="stamp">第 ${entry.turn} 幕结算 · ${entry.age} 岁</span>
        <span class="strike-word">${esc(entry.eventTitle)}</span>
      </div>

      <div class="outcome-box">
        ${rollHtml}
        <p class="outcome-text">${esc(entry.outcomeText)}</p>
        ${deltasHtml ? `<div class="delta-row">${deltasHtml}</div>` : ''}
        ${gainedTagsHtml}
        ${removedTagsHtml}
        ${triggersHtml}
        ${frictionHtml}
      </div>

      ${rerollBtnHtml}
      <button type="button" class="btn-primary btn-block" id="btn-next-turn">${esc(nextBtnLabel)}</button>
    </div>
  `;

  const rrBtn = document.getElementById('btn-outcome-reroll');
  if (rrBtn) {
    rrBtn.addEventListener('click', executeReroll);
  }

  document.getElementById('btn-next-turn').addEventListener('click', () => {
    closeHandPopups();
    cancelChainAndFloatFx();
    const wasFinished = resolution.finished;
    const actChanged = resolution.actChanged;
    const newAct = resolution.newAct;
    const hasMarket = Boolean(runState.pendingMarket);
    lastResolution = null;
    allInArmed = false;

    if (wasFinished) {
      recordRunToMeta(runState);
      renderEnding();
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      return;
    }

    if (actChanged && newAct) {
      triggerPaintSwipe(newAct, () => {
        applyPalette();
        updateTopbar();
        renderPlay();
        elMain.scrollTop = 0;
        const freshCard = document.getElementById('play-event-card');
        if (freshCard && !prefersReducedMotion()) {
          freshCard.classList.add('fx-deal-in');
          scheduleFx(() => freshCard.classList.remove('fx-deal-in'), 260);
        }
        showActBanner(newAct);
        if (hasMarket) {
          scheduleFx(() => sfx.marketOpen(), 180);
        }
      });
    } else {
      transitionCardWithDeal(() => {
        applyPalette();
        updateTopbar();
        renderPlay();
      });
    }
  });
}

// ==================== META RECORDING & 5-STYLE ENDING VIEW ====================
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

function renderEndingStyleHeader(ending) {
  const style = ending.cardStyle || 'gallery';
  if (style === 'disaster') {
    return `
      <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:10.5px;font-weight:900;color:#E6322E;">
        <span>MEDICAL / DEFAULT CHART</span>
        <span>STATUS: FLATLINE</span>
      </div>
      <svg class="ecg-strip" viewBox="0 0 420 40" preserveAspectRatio="none" aria-hidden="true">
        <polyline class="ecg-line" points="0,24 52,24 62,14 70,32 80,5 90,36 100,24 150,24 160,12 169,30 178,24 420,24" />
      </svg>
    `;
  }
  if (style === 'crown') {
    return `<div class="crown-masthead">👑 REBIRTH TIMES · PERSON OF THE ERA · 时代加冕特刊</div>`;
  }
  if (style === 'chill') {
    return `
      <div class="chill-postcard-head">
        <span>🌊 POSTCARD FROM LIFE // 人生明信片</span>
        <span class="postmark-badge">AIR MAIL</span>
      </div>
    `;
  }
  if (style === 'gallery') {
    return `
      <div class="gallery-plaque">
        <span>🏛 MUSEUM ARCHIVE // 永久馆藏展签</span>
        <span>CAT. NO. ${String(runState.score).padStart(4, '0')}</span>
      </div>
    `;
  }
  if (style === 'secret') {
    return `<div class="secret-oracle-bar">✦ HOLOGRAPHIC ORACLE // 隐藏神谕已触发 ✦</div>`;
  }
  return '';
}

function renderEnding() {
  cancelAllFx();
  closeHandPopups();
  currentView = 'ending';
  playShellMounted = false;
  elActBanner.classList.remove('show');
  clearTimeout(bannerTimer);
  setTabletopMode('none');
  applyPalette();
  updateTopbar();
  updateDangerVignette();

  const ending = content.endingsById.get(runState.endingId);
  const styleKey = ending.cardStyle || 'gallery';
  sfx.ending(styleKey);

  const era = content.erasById.get(runState.eraId);
  const relics = (runState.relicIds || []).map((id) => content.relicsById?.get(id)).filter(Boolean);
  const tags = runState.tags.map((id) => content.tagsById.get(id)).filter(Boolean);
  const highlights =
    runState.highlights.length > 0
      ? runState.highlights.slice(-3)
      : runState.chronicle.slice(0, 3).map((c) => ({ age: c.age, text: `${c.eventTitle} · ${c.choiceLabel}` }));

  elMain.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:12px;">
      <section class="b-card poster-card style-${esc(styleKey)}" data-card-style="${esc(styleKey)}">
        ${renderEndingStyleHeader(ending)}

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
          享年 ${runState.age} 岁 · 时代「${esc(era?.name || '')}」 · ${runState.chronicle.length} 幕 · 暴击 ${runState.critCount || 0} 次 · 筹码 ${relics.length} 张
        </div>

        <div class="stats-grid" aria-label="终局四维属性">${buildStaticStatsGridHtml()}</div>

        <blockquote class="poster-epitaph">“${esc(ending.epitaph)}”</blockquote>
        <p class="poster-desc">${esc(ending.desc)}</p>

        ${
          relics.length > 0 || tags.length > 0
            ? `<div class="build-strip">
                ${relics.map((r) => `<span class="build-chip build-chip-relic">🃏 ${esc(r.name)}</span>`).join('')}
                ${tags.map((t) => `<span class="build-chip ${t.negative ? 'build-chip-curse' : 'build-chip-tag'}">${esc(t.label)}</span>`).join('')}
              </div>`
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
          📷 保存专属风格海报 PNG（${esc(styleKey.toUpperCase())}）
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
  document.getElementById('btn-restart-run').addEventListener('click', () => {
    sfx.click();
    startDraft();
  });
  document.getElementById('btn-ending-codex').addEventListener('click', () => openCodexModal('endings'));
}

// ==================== MODALS: CHRONICLE, CODEX, HOW-TO ====================
function openChronicleModal() {
  if (!runState || runState.chronicle.length === 0) {
    openModal('本世编年史', '<p style="margin:0;color:var(--ink-muted);">刚刚启程，尚未写下第一条人生记录。</p>');
    return;
  }

  const tierText = { crit: 'CRITICAL暴击', success: '成功', fail: '失败', busted: 'BUSTED翻车' };
  const itemsHtml = [...runState.chronicle]
    .reverse()
    .map((c) => {
      const deltaText = STAT_KEYS.filter((k) => c.delta[k] !== 0)
        .map((k) => `${STAT_META[k].icon}${c.delta[k] > 0 ? '+' : ''}${c.delta[k]}`)
        .join(' ');
      const rollBadge = c.rollInfo
        ? ` · 🎲 ${c.rollInfo.roll}/${c.rollInfo.chance}% ${tierText[c.rollInfo.tier] || (c.rollInfo.success ? '成功' : '失败')}${c.rollInfo.allIn ? ' [梭哈×2]' : ''}`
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
              <div class="codex-card-desc" style="font-family:var(--font-mono);">最高分 ${rec.bestScore} · 风格 ${(end.cardStyle || 'gallery').toUpperCase()} · 首次解锁 ${esc(rec.firstAt)}</div>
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
        sfx.click();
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
    'V3 牌桌指南：竖排手牌 × 四大游戏级动效',
    `
      <div class="codex-card">
        <div class="codex-card-title">🎒 底部竖排手牌托盘（Balatro 牌桌美学）</div>
        <div class="codex-card-desc">你的 <strong>☠ 负面诅咒 > 🃏 黑市筹码 > ★ 天赋 > # 局内词条</strong> 全部化作底部实体竖排手牌。点任意一张牌向上抽出并在正上方浮出详情卡（零位移不挤舞台），点右上角 <strong>全部 (N)</strong> 一键盘点全部构筑！</div>
      </div>
      <div class="codex-card">
        <div class="codex-card-title">🃏 连锁计分弹跳 + 🎲 双骰砸桌爆数</div>
        <div class="codex-card-desc">检定时两颗巴斯奎特粗框骰子砸桌落位，属性与词条从卡面爆散飘字；命中的筹码、天赋与词条在底部依次向上弹跳亮起并伴随升调音效，顶部四维同步跳数！</div>
      </div>
      <div class="codex-card">
        <div class="codex-card-title">⚡ 漫画斜切冲屏 + 🎴 甩卡拍桌换幕</div>
        <div class="codex-card-desc">开启 <strong>🔥 梭哈×2</strong>、遭遇 <strong>⚡ 黑天鹅</strong> 或掷出 <strong>🔥 CRITICAL / 💀 BUSTED</strong> 时触发斜切漫画横幅；换幕与 <strong>🃏 换牌重抽</strong> 带实体甩飞与拍桌落位动效。</div>
      </div>
      <div class="codex-card">
        <div class="codex-card-title">👑 24 结局 · 5 套人生器物海报 · 20 组合成音效</div>
        <div class="codex-card-desc">完整保留 125 事件、18 黑市筹码、36 天赋与 5 套专属结局视觉（病历心电图 / 时代封面 / 复古明信片 / 美术馆展签 / 全息神谕），支持高清 PNG 导出与纯离线游玩。</div>
      </div>
    `
  );
}

// ==================== GLOBAL EVENTS & BOOT ====================
function bindGlobalControls() {
  sfx.bindAutoUnlock();
  updateSfxButtonUI();

  elBtnHome.addEventListener('click', () => {
    sfx.click();
    elPaletteMenu.classList.add('hidden');
    renderTitle();
  });

  elBtnSfx.addEventListener('click', () => {
    const on = sfx.toggle();
    updateSfxButtonUI();
    showToast(on ? '🔊 已开启 20 组巴斯奎特合成音效' : '🔇 已静音');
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
    sfx.click();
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
      sfx.click();
      savePaletteMode(btn.dataset.mode);
      elPaletteMenu.classList.add('hidden');
      elBtnPalette.setAttribute('aria-expanded', 'false');
      showToast(btn.dataset.mode === 'auto' ? '已切回「自动随人生变色」' : `已锁定色板：${btn.querySelector('span').textContent}`);
    });
  });

  // Hand Tray "全部 (N)" quick inventory toggle
  elBtnHandAll.addEventListener('click', (e) => {
    e.stopPropagation();
    sfx.click();
    if (handAllOpen) {
      closeHandPopups();
    } else {
      selectedHandCardId = null;
      elHandDetailPop.classList.add('hidden');
      elHandScroll.querySelectorAll('.v-card.selected').forEach((el) => el.classList.remove('selected'));
      handAllOpen = true;
      renderHandAllPopup();
    }
  });

  // Clicking on the twin dice overlay skips straight to landed outcome for fast players
  elDiceOverlay.addEventListener('click', () => {
    if (activeDiceSkipFn) activeDiceSkipFn();
  });

  // Clicking outside palette menu or hand detail popups dismisses them cleanly
  document.addEventListener('click', (e) => {
    if (!elPaletteMenu.classList.contains('hidden') && !elPaletteMenu.contains(e.target) && e.target !== elBtnPalette) {
      elPaletteMenu.classList.add('hidden');
      elBtnPalette.setAttribute('aria-expanded', 'false');
    }
    if ((selectedHandCardId || handAllOpen) && !elHandDock.contains(e.target)) {
      closeHandPopups();
    }
  });

  elActBanner.addEventListener('click', () => elActBanner.classList.remove('show'));
  elBtnModalClose.addEventListener('click', () => {
    sfx.click();
    closeModal();
  });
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
