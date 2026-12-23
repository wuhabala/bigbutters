(() => {
  'use strict';

  const STORAGE_KEY = 'bigbutters_soup_state_v1';
  const DATA_URL = './data/soups.json';
  const TIMER_DEFAULT_SECONDS = 300; // 05:00 recess timer

  const STUDENT_FILTERS = ['全部', '12岁', '15岁', '18岁'];
  const GENERAL_FILTERS = ['全部', '清汤', '红汤', '黑汤', '暖汤', '脑洞'];

  const DIFFICULTY_CYCLE = [
    { key: 'all', full: '全部', short: '全', label: '★全部' },
    { key: 'easy', full: '1-2', short: '1-2', label: '★1-2' },
    { key: 'medium', full: '3', short: '3', label: '★3' },
    { key: 'hard', full: '4-5', short: '4-5', label: '★4-5' },
  ];

  function isValidDifficultyKey(val) {
    return DIFFICULTY_CYCLE.some((d) => d.key === val);
  }

  function getDifficultyMeta(key) {
    return DIFFICULTY_CYCLE.find((d) => d.key === key) || DIFFICULTY_CYCLE[0];
  }

  function matchesDifficulty(soup, diffKey) {
    if (!diffKey || diffKey === 'all') return true;
    const d = Number(soup?.difficulty || 0);
    if (diffKey === 'easy') return d <= 2;
    if (diffKey === 'medium') return d === 3;
    if (diffKey === 'hard') return d >= 4;
    return true;
  }

  // Display-layer model abbreviations (keeps underlying JSON intact)
  const MODEL_SHORT_MAP = {
    'GPT-6.3-Astra': 'Astra 6.3',
    'Claude Opus 5.5': 'Opus 5.5',
    'Gemini Neon': 'Neon',
  };

  function formatModelShort(model) {
    const raw = String(model || '').trim();
    if (MODEL_SHORT_MAP[raw]) return MODEL_SHORT_MAP[raw];
    const lower = raw.toLowerCase();
    if (lower.includes('astra')) return 'Astra 6.3';
    if (lower.includes('opus')) return 'Opus 5.5';
    if (lower.includes('neon')) return 'Neon';
    return raw;
  }

  function formatCrowns(crowns) {
    const n = Number(crowns);
    if (!Number.isFinite(n) || n < 1) return '';
    return '👑'.repeat(Math.min(3, Math.round(n)));
  }

  // Color tokens per badge for vivid neo-expressionist color-coding
  const ACCENT_MAP = {
    student: {
      '12岁': { bg: '#109B6A', fg: '#FCF9F2' },
      '15岁': { bg: '#1A4CE0', fg: '#FCF9F2' },
      '18岁': { bg: '#9B26D6', fg: '#FCF9F2' },
      default: { bg: '#F7C600', fg: '#121212' },
    },
    general: {
      '清汤': { bg: '#3B82F6', fg: '#FCF9F2' },
      '红汤': { bg: '#FF3B30', fg: '#FCF9F2' },
      '黑汤': { bg: '#C084FC', fg: '#0E0E11' },
      '暖汤': { bg: '#FFD000', fg: '#0E0E11' },
      '脑洞': { bg: '#2DD4BF', fg: '#0E0E11' },
      default: { bg: '#FFD000', fg: '#0E0E11' },
    },
  };

  // Persistent state
  const state = loadState();

  // Ephemeral UI state (spoiler-safe: all panels closed on load / card switch)
  let allSoups = [];
  let activePanel = null; // null | 'hints' | 'host' | 'truth'
  let truthState = 'hidden'; // 'hidden' | 'armed' | 'revealed'
  let truthArmTimeout = null;

  // Catalog drawer ephemeral filter state
  let catalogOpen = false;
  let catalogStatus = 'all'; // 'all' | 'unplayed' | 'favorite'
  let catalogCrowns = 'all'; // 'all' | '3' | '2' | '1'
  let catalogModel = 'ALL';

  // Recess timer ephemeral state (student edition)
  let timerSeconds = TIMER_DEFAULT_SECONDS;
  let timerRunning = false;
  let timerInterval = null;
  let timerLongPressTimer = null;
  let timerSuppressClick = false;

  // DOM refs
  const $ = (id) => document.getElementById(id);
  const elHtml = document.documentElement;
  const elThemeMeta = $('theme-color-meta');
  const elBtnStudent = $('btn-edition-student');
  const elBtnGeneral = $('btn-edition-general');
  const elBtnDifficulty = $('btn-difficulty');
  const elDiffLabelFull = $('diff-label-full');
  const elDiffLabelShort = $('diff-label-short');
  const elBtnBlind = $('btn-blind');
  const elFilterStrip = $('filter-strip');

  const elCardViewport = $('card-viewport');
  const elCard = $('soup-card');
  const elCardTier = $('card-tier');
  const elCardModel = $('card-model');
  const elCardCrowns = $('card-crowns');
  const elTimerGroup = $('timer-group');
  const elBtnTimer = $('btn-timer');
  const elTimerDisplay = $('timer-display');
  const elBtnTimerReset = $('btn-timer-reset');
  const elCardPlayedStamp = $('card-played-stamp');
  const elSoupTitleText = $('soup-title-text');
  const elSoupSurface = $('soup-surface');
  const elCardDifficulty = $('card-difficulty');
  const elCardDuration = $('card-duration');
  const elCardTags = $('card-tags');
  const elCardIndex = $('card-index');
  const elBtnPrev = $('btn-prev');
  const elBtnNext = $('btn-next');

  const elDrawersStack = $('drawers-stack');
  const elBtnHintsTrigger = $('btn-hints-trigger');
  const elBtnHintsCollapse = $('btn-hints-collapse');
  const elHintsLabel = $('hints-label');
  const elHintsPanelTitle = $('hints-panel-title');
  const elPanelHints = $('panel-hints');
  const elHintsList = $('hints-list');
  const elBtnHintMore = $('btn-hint-more');

  const elBtnHostTrigger = $('btn-host-trigger');
  const elBtnHostCollapse = $('btn-host-collapse');
  const elHostProgressPill = $('host-progress-pill');
  const elPanelHost = $('panel-host');
  const elFactsCountBadge = $('facts-count-badge');
  const elKeyFactsList = $('key-facts-list');
  const elTeacherTipBox = $('teacher-tip-box');
  const elTeacherTipText = $('teacher-tip-text');
  const elFaqList = $('faq-list');

  const elBtnTruthTrigger = $('btn-truth-trigger');
  const elBtnTruthCollapse = $('btn-truth-collapse');
  const elTruthTriggerLabel = $('truth-trigger-label');
  const elPanelTruth = $('panel-truth');
  const elTruthText = $('truth-text');
  const elTwistBox = $('twist-box');
  const elTwistText = $('twist-text');
  const elTruthAuthorName = $('truth-author-name');
  const elBlindRevealTag = $('blind-reveal-tag');
  const elBtnTruthPlayed = $('btn-truth-played');

  const elEmptyState = $('empty-state');
  const elEmptyTitle = $('empty-title');
  const elBtnEmptyReset = $('btn-empty-reset');

  const elBtnCatalog = $('btn-catalog');
  const elThumbProgress = $('thumb-progress');
  const elBtnRandom = $('btn-random');
  const elRandomDice = $('random-dice');
  const elBtnFavorite = $('btn-favorite');
  const elFavGlyph = $('fav-glyph');
  const elFavLabel = $('fav-label');
  const elBtnPlayed = $('btn-played');
  const elPlayedGlyph = $('played-glyph');
  const elPlayedLabel = $('played-label');

  const elCatalogBackdrop = $('catalog-backdrop');
  const elCatalogTitle = $('catalog-title');
  const elCatalogProgressText = $('catalog-progress-text');
  const elCatalogProgressFill = $('catalog-progress-fill');
  const elBtnCatalogClose = $('btn-catalog-close');
  const elCatalogStatusFilters = $('catalog-status-filters');
  const elCatalogDifficultyFilters = $('catalog-difficulty-filters');
  const elCatalogCrownFilters = $('catalog-crown-filters');
  const elCatalogModelFilters = $('catalog-model-filters');
  const elCatalogList = $('catalog-list');

  function defaultState() {
    return {
      edition: 'student',
      blindMode: false,
      activeFilter: {
        student: '全部',
        general: '全部',
      },
      difficultyFilter: {
        student: 'all',
        general: 'all',
      },
      currentId: {
        student: null,
        general: null,
      },
      playedIds: [],
      favoriteIds: [],
      hintProgress: {},
      checkedFacts: {},
    };
  }

  function loadState() {
    const base = defaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return base;
      return {
        edition: parsed.edition === 'general' ? 'general' : 'student',
        blindMode: Boolean(parsed.blindMode),
        activeFilter: {
          student: parsed.activeFilter?.student || '全部',
          general: parsed.activeFilter?.general || '全部',
        },
        difficultyFilter: {
          student: isValidDifficultyKey(parsed.difficultyFilter?.student) ? parsed.difficultyFilter.student : 'all',
          general: isValidDifficultyKey(parsed.difficultyFilter?.general) ? parsed.difficultyFilter.general : 'all',
        },
        currentId: {
          student: parsed.currentId?.student || null,
          general: parsed.currentId?.general || null,
        },
        playedIds: Array.isArray(parsed.playedIds) ? parsed.playedIds : [],
        favoriteIds: Array.isArray(parsed.favoriteIds) ? parsed.favoriteIds : [],
        hintProgress: parsed.hintProgress && typeof parsed.hintProgress === 'object' ? parsed.hintProgress : {},
        checkedFacts: parsed.checkedFacts && typeof parsed.checkedFacts === 'object' ? parsed.checkedFacts : {},
      };
    } catch {
      return base;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota / privacy mode storage errors
    }
  }

  function getEditionSoups(edition = state.edition) {
    return allSoups.filter((s) => s.edition === edition);
  }

  function getDifficultyFilter(edition = state.edition) {
    return state.difficultyFilter[edition] || 'all';
  }

  function getFilteredSoups(edition = state.edition) {
    const list = getEditionSoups(edition);
    const filter = state.activeFilter[edition] || '全部';
    const diffKey = getDifficultyFilter(edition);
    return list.filter((s) => {
      if (filter !== '全部') {
        const bucket = edition === 'student' ? s.age_tier : s.category;
        if (bucket !== filter) return false;
      }
      return matchesDifficulty(s, diffKey);
    });
  }

  function getCurrentSoup() {
    const filtered = getFilteredSoups();
    if (filtered.length === 0) return { soup: null, index: -1, list: filtered };
    const savedId = state.currentId[state.edition];
    let idx = filtered.findIndex((s) => s.id === savedId);
    if (idx === -1) {
      idx = 0;
      state.currentId[state.edition] = filtered[0].id;
      saveState();
    }
    return { soup: filtered[idx], index: idx, list: filtered };
  }

  function isPlayed(id) {
    return state.playedIds.includes(id);
  }

  function isFavorite(id) {
    return state.favoriteIds.includes(id);
  }

  function getAccentForSoup(soup) {
    const map = ACCENT_MAP[soup.edition] || ACCENT_MAP.student;
    const key = soup.edition === 'student' ? soup.age_tier : soup.category;
    return map[key] || map.default;
  }

  function disarmTruth() {
    if (truthArmTimeout) {
      clearTimeout(truthArmTimeout);
      truthArmTimeout = null;
    }
    truthState = 'hidden';
  }

  function resetDrawersForNewCard() {
    activePanel = null;
    disarmTruth();
  }

  function applyTheme() {
    const isGeneral = state.edition === 'general';
    elHtml.setAttribute('data-theme', state.edition);
    if (elThemeMeta) {
      elThemeMeta.setAttribute('content', isGeneral ? '#0E0E11' : '#F4EDE0');
    }
    elBtnStudent.setAttribute('aria-selected', String(!isGeneral));
    elBtnGeneral.setAttribute('aria-selected', String(isGeneral));
    elBtnBlind.setAttribute('aria-pressed', String(state.blindMode));
    renderDifficultyButton();
  }

  function renderDifficultyButton() {
    const diffKey = getDifficultyFilter();
    const meta = getDifficultyMeta(diffKey);
    elBtnDifficulty.dataset.diff = meta.key;
    elBtnDifficulty.setAttribute('aria-label', `按难度星级筛选：${meta.label}`);
    elDiffLabelFull.textContent = meta.full;
    elDiffLabelShort.textContent = meta.short;
  }

  function renderFilterStrip() {
    const edition = state.edition;
    const filters = edition === 'student' ? STUDENT_FILTERS : GENERAL_FILTERS;
    const diffKey = getDifficultyFilter(edition);
    const editionSoups = getEditionSoups(edition).filter((s) => matchesDifficulty(s, diffKey));
    const active = state.activeFilter[edition] || '全部';
    const accentGroup = ACCENT_MAP[edition];

    elFilterStrip.dataset.edition = edition;
    elFilterStrip.innerHTML = '';
    for (const label of filters) {
      const count =
        label === '全部'
          ? editionSoups.length
          : editionSoups.filter((s) => (edition === 'student' ? s.age_tier : s.category) === label).length;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-pill';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(active === label));
      btn.dataset.filter = label;

      const accent = accentGroup[label] || accentGroup.default;
      btn.style.setProperty('--pill-bg', accent.bg);
      btn.style.setProperty('--pill-fg', accent.fg);

      const textSpan = document.createElement('span');
      textSpan.textContent = label;
      const countSpan = document.createElement('span');
      countSpan.className = 'filter-pill-count';
      countSpan.textContent = String(count);

      btn.append(textSpan, countSpan);
      btn.addEventListener('click', () => {
        if (state.activeFilter[edition] === label) return;
        state.activeFilter[edition] = label;
        const nextList = getFilteredSoups(edition);
        state.currentId[edition] = nextList[0]?.id || null;
        resetDrawersForNewCard();
        saveState();
        renderAll(true);
      });

      elFilterStrip.appendChild(btn);
    }
  }

  function renderCard(animatePop = false) {
    const { soup, index, list } = getCurrentSoup();
    const editionSoups = getEditionSoups();
    const playedInEdition = editionSoups.filter((s) => isPlayed(s.id)).length;
    elThumbProgress.textContent = `${playedInEdition}/${editionSoups.length}`;

    if (!soup) {
      elCardViewport.hidden = true;
      elDrawersStack.hidden = true;
      elEmptyState.hidden = false;
      const filterLabel = state.activeFilter[state.edition] || '全部';
      const diffKey = getDifficultyFilter();
      const diffMeta = getDifficultyMeta(diffKey);
      if (diffKey !== 'all') {
        elEmptyTitle.textContent =
          filterLabel === '全部'
            ? `「${diffMeta.label}」暂无汤底`
            : `「${filterLabel} · ${diffMeta.label}」暂无汤底`;
        elBtnEmptyReset.textContent = '恢复全部星级';
      } else {
        elEmptyTitle.textContent = '当前筛选暂无汤底';
        elBtnEmptyReset.textContent = '看全部';
      }
      return;
    }

    elCardViewport.hidden = false;
    elDrawersStack.hidden = false;
    elEmptyState.hidden = true;

    const accent = getAccentForSoup(soup);
    elCard.style.setProperty('--card-accent', accent.bg);
    elCard.style.setProperty('--tier-fg', accent.fg);

    // Tier / category sticker
    elCardTier.textContent = soup.edition === 'student' ? soup.age_tier || '学生版' : soup.category || '普通版';

    // Model badge (shortened display name; hidden in blind mode until revealed)
    if (state.blindMode) {
      elCardModel.textContent = '???';
      elCardModel.setAttribute('aria-label', soup.edition === 'general' ? '盲测中，来源已隐藏' : '盲测中，作者模型已隐藏');
      elCardModel.title = '盲测中';
      elCardModel.classList.add('is-blind');
    } else {
      elCardModel.textContent = formatModelShort(soup.model);
      elCardModel.removeAttribute('aria-label');
      elCardModel.removeAttribute('title');
      elCardModel.classList.remove('is-blind');
    }

    // Crown quality rating badge (always shown beside model badge, including in blind mode)
    const crownGlyphs = formatCrowns(soup.crowns);
    if (crownGlyphs) {
      elCardCrowns.hidden = false;
      elCardCrowns.textContent = crownGlyphs;
      elCardCrowns.dataset.crowns = String(soup.crowns);
      elCardCrowns.setAttribute('aria-label', `品质评级 ${soup.crowns} 皇冠`);
      elCardCrowns.title = `品质评级 ${soup.crowns} 皇冠`;
    } else {
      elCardCrowns.hidden = true;
    }

    // Student-only recess countdown visibility
    elTimerGroup.hidden = soup.edition !== 'student';
    renderTimer();

    // Played stamp
    const played = isPlayed(soup.id);
    elCardPlayedStamp.dataset.played = String(played);
    elCardPlayedStamp.textContent = played ? '✓ 已玩' : '未玩';

    // Title & Surface
    elSoupTitleText.textContent = soup.title;
    elSoupSurface.textContent = soup.surface;

    // Difficulty & Duration & Tags
    const starsFilled = '★'.repeat(soup.difficulty);
    const starsEmpty = '☆'.repeat(Math.max(0, 5 - soup.difficulty));
    elCardDifficulty.textContent = starsFilled + starsEmpty;
    elCardDifficulty.setAttribute('aria-label', `难度 ${soup.difficulty} 星`);
    elCardDuration.textContent = `约 ${soup.estimated_minutes} 分钟`;

    elCardTags.innerHTML = '';
    (soup.tags || []).slice(0, 3).forEach((tag) => {
      const span = document.createElement('span');
      span.className = 'tag-chip';
      span.textContent = `#${tag}`;
      elCardTags.appendChild(span);
    });

    // Index stamp
    const numStr = String(index + 1).padStart(2, '0');
    elCardIndex.textContent = `#${numStr}/${list.length}`;

    // Thumb bar states
    const fav = isFavorite(soup.id);
    elBtnFavorite.setAttribute('aria-pressed', String(fav));
    elFavGlyph.textContent = fav ? '★' : '☆';
    elFavLabel.textContent = fav ? '已藏' : '收藏';

    elBtnPlayed.setAttribute('aria-pressed', String(played));
    elPlayedGlyph.textContent = '✓';
    elPlayedLabel.textContent = played ? '已玩' : '标记玩';

    if (animatePop) {
      elCard.classList.remove('pop-in');
      void elCard.offsetWidth;
      elCard.classList.add('pop-in');
    }

    renderDrawers(soup);
  }

  function renderDrawers(soup) {
    renderHintsDrawer(soup);
    renderHostDrawer(soup);
    renderTruthDrawer(soup);
  }

  function renderHintsDrawer(soup) {
    const hints = soup.hints || [];
    const total = hints.length;
    const unlocked = Math.min(total, Math.max(0, Number(state.hintProgress[soup.id] || 0)));
    const isOpen = activePanel === 'hints';

    elBtnHintsTrigger.dataset.active = String(isOpen);
    elBtnHintsTrigger.setAttribute('aria-expanded', String(isOpen));
    elHintsLabel.textContent = `提示 ${unlocked}/${total}`;
    elHintsPanelTitle.textContent = `渐进提示 ${unlocked}/${total}`;
    elPanelHints.hidden = !isOpen;

    elHintsList.innerHTML = '';
    for (let i = 0; i < unlocked; i++) {
      const li = document.createElement('li');
      li.className = 'hint-item';
      const num = document.createElement('span');
      num.className = 'hint-num';
      num.textContent = `0${i + 1}`;
      const p = document.createElement('p');
      p.className = 'hint-text';
      p.textContent = hints[i];
      li.append(num, p);
      elHintsList.appendChild(li);
    }

    if (isOpen && unlocked < total) {
      elBtnHintMore.hidden = false;
      elBtnHintMore.textContent = `+ 解锁第 ${unlocked + 1}/${total} 条提示`;
    } else {
      elBtnHintMore.hidden = true;
    }
  }

  function renderHostDrawer(soup) {
    const facts = soup.key_facts || [];
    const checked = Array.isArray(state.checkedFacts[soup.id]) ? state.checkedFacts[soup.id] : [];
    const checkedCount = checked.filter((i) => i >= 0 && i < facts.length).length;
    const allDone = facts.length > 0 && checkedCount === facts.length;
    const isOpen = activePanel === 'host';

    elBtnHostTrigger.dataset.active = String(isOpen);
    elBtnHostTrigger.setAttribute('aria-expanded', String(isOpen));
    elPanelHost.hidden = !isOpen;

    elHostProgressPill.textContent = `${checkedCount}/${facts.length}`;
    elHostProgressPill.classList.toggle('all-done', allDone);
    elFactsCountBadge.textContent = `${checkedCount}/${facts.length}`;
    elFactsCountBadge.classList.toggle('all-done', allDone);

    elKeyFactsList.innerHTML = '';
    facts.forEach((fact, idx) => {
      const isChecked = checked.includes(idx);
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fact-btn';
      btn.setAttribute('role', 'checkbox');
      btn.setAttribute('aria-checked', String(isChecked));

      const box = document.createElement('span');
      box.className = 'fact-box';
      box.setAttribute('aria-hidden', 'true');
      box.textContent = '✓';

      const text = document.createElement('span');
      text.className = 'fact-text';
      text.textContent = fact;

      btn.append(box, text);
      btn.addEventListener('click', () => toggleKeyFact(soup.id, idx));
      li.appendChild(btn);
      elKeyFactsList.appendChild(li);
    });

    // Teacher Tip (student edition)
    if (soup.teacher_tip) {
      elTeacherTipBox.hidden = false;
      elTeacherTipText.textContent = soup.teacher_tip;
    } else {
      elTeacherTipBox.hidden = true;
    }

    // FAQ
    elFaqList.innerHTML = '';
    (soup.faq || []).forEach((item) => {
      const wrap = document.createElement('div');
      wrap.className = 'faq-item';

      const dt = document.createElement('dt');
      dt.className = 'faq-q';
      const qTag = document.createElement('span');
      qTag.className = 'faq-q-tag';
      qTag.textContent = 'Q';
      const qText = document.createElement('span');
      qText.textContent = item.q;
      dt.append(qTag, qText);

      const dd = document.createElement('dd');
      dd.className = 'faq-a';
      const { badge, cls, rest } = parseFaqAnswer(item.a);
      const aPill = document.createElement('span');
      aPill.className = `faq-a-pill ${cls}`;
      aPill.textContent = badge;
      dd.appendChild(aPill);
      if (rest) {
        const restSpan = document.createElement('span');
        restSpan.textContent = rest;
        dd.appendChild(restSpan);
      }

      wrap.append(dt, dd);
      elFaqList.appendChild(wrap);
    });
  }

  function parseFaqAnswer(raw) {
    const s = String(raw || '').trim();
    if (/^(不是|否)/.test(s)) {
      const rest = s.replace(/^(不是|否)[，,。.\s]*/, '');
      return { badge: '不是', cls: 'no', rest };
    }
    if (/^(是|对)/.test(s)) {
      const rest = s.replace(/^(是|对)[，,。.\s]*/, '');
      return { badge: '是', cls: 'yes', rest };
    }
    if (/^(无关|不重要)/.test(s)) {
      const rest = s.replace(/^(无关|不重要)[，,。.\s]*/, '');
      return { badge: '无关', cls: 'neutral', rest };
    }
    return { badge: '答', cls: 'neutral', rest: s };
  }

  function renderTruthDrawer(soup) {
    const isRevealed = activePanel === 'truth' && truthState === 'revealed';
    elBtnTruthTrigger.dataset.state = truthState;
    elBtnTruthTrigger.dataset.active = String(isRevealed);
    elBtnTruthTrigger.setAttribute('aria-expanded', String(isRevealed));
    elPanelTruth.hidden = !isRevealed;

    if (truthState === 'hidden') {
      elTruthTriggerLabel.textContent = '看汤底';
    } else if (truthState === 'armed') {
      elTruthTriggerLabel.textContent = '再点揭晓!';
    } else {
      elTruthTriggerLabel.textContent = '收起汤底';
    }

    elTruthText.textContent = soup.truth;

    if (soup.twist_note) {
      elTwistBox.hidden = false;
      elTwistText.textContent = soup.twist_note;
    } else {
      elTwistBox.hidden = true;
    }

    elTruthAuthorName.textContent = formatModelShort(soup.model);
    elBlindRevealTag.hidden = !state.blindMode;

    const played = isPlayed(soup.id);
    elBtnTruthPlayed.dataset.played = String(played);
    elBtnTruthPlayed.textContent = played ? '✓ 已标记为已玩' : '✓ 标记为已玩';
  }

  function renderAll(animatePop = false) {
    applyTheme();
    renderFilterStrip();
    renderCard(animatePop);
    if (catalogOpen) {
      renderCatalog();
    }
  }

  /* ==========================================================================
     Interactive Actions
     ========================================================================== */
  function switchEdition(nextEdition) {
    if (state.edition === nextEdition) return;
    state.edition = nextEdition;
    catalogModel = 'ALL';
    resetDrawersForNewCard();
    pauseTimer();
    saveState();
    renderAll(true);
  }

  function toggleBlindMode() {
    state.blindMode = !state.blindMode;
    if (state.blindMode) {
      catalogModel = 'ALL';
    }
    saveState();
    renderAll(false);
  }

  function setDifficultyFilter(nextKey, animatePop = true) {
    const edition = state.edition;
    const safeKey = isValidDifficultyKey(nextKey) ? nextKey : 'all';
    if (state.difficultyFilter[edition] === safeKey) return;
    state.difficultyFilter[edition] = safeKey;
    const nextList = getFilteredSoups(edition);
    const keepCurrent = nextList.some((s) => s.id === state.currentId[edition]);
    if (!keepCurrent) {
      state.currentId[edition] = nextList[0]?.id || null;
      resetDrawersForNewCard();
    }
    saveState();
    renderAll(animatePop && !keepCurrent);
  }

  function cycleDifficultyFilter() {
    const current = getDifficultyFilter();
    const idx = DIFFICULTY_CYCLE.findIndex((d) => d.key === current);
    const next = DIFFICULTY_CYCLE[(idx + 1) % DIFFICULTY_CYCLE.length];
    setDifficultyFilter(next.key, true);
  }

  function toggleKeyFact(soupId, idx) {
    const prev = Array.isArray(state.checkedFacts[soupId]) ? [...state.checkedFacts[soupId]] : [];
    const pos = prev.indexOf(idx);
    if (pos === -1) prev.push(idx);
    else prev.splice(pos, 1);
    state.checkedFacts[soupId] = prev;
    saveState();
    const { soup } = getCurrentSoup();
    if (soup && soup.id === soupId) {
      renderHostDrawer(soup);
    }
  }

  function handleHintsTrigger() {
    const { soup } = getCurrentSoup();
    if (!soup) return;
    const total = (soup.hints || []).length;
    const unlocked = Math.min(total, Number(state.hintProgress[soup.id] || 0));

    disarmTruth();

    if (activePanel !== 'hints') {
      activePanel = 'hints';
      if (unlocked === 0 && total > 0) {
        state.hintProgress[soup.id] = 1;
        saveState();
      }
    } else if (unlocked < total) {
      state.hintProgress[soup.id] = unlocked + 1;
      saveState();
    } else {
      activePanel = null;
    }
    renderDrawers(soup);
  }

  function handleHintMore() {
    const { soup } = getCurrentSoup();
    if (!soup) return;
    const total = (soup.hints || []).length;
    const unlocked = Math.min(total, Number(state.hintProgress[soup.id] || 0));
    if (unlocked < total) {
      state.hintProgress[soup.id] = unlocked + 1;
      saveState();
      renderHintsDrawer(soup);
    }
  }

  function handleHostTrigger() {
    const { soup } = getCurrentSoup();
    if (!soup) return;
    disarmTruth();
    activePanel = activePanel === 'host' ? null : 'host';
    renderDrawers(soup);
  }

  function handleTruthTrigger() {
    const { soup } = getCurrentSoup();
    if (!soup) return;

    if (truthState === 'hidden') {
      truthState = 'armed';
      if (truthArmTimeout) clearTimeout(truthArmTimeout);
      truthArmTimeout = setTimeout(() => {
        if (truthState === 'armed') {
          truthState = 'hidden';
          const cur = getCurrentSoup().soup;
          if (cur) renderTruthDrawer(cur);
        }
      }, 4500);
    } else if (truthState === 'armed') {
      if (truthArmTimeout) {
        clearTimeout(truthArmTimeout);
        truthArmTimeout = null;
      }
      truthState = 'revealed';
      activePanel = 'truth';
    } else {
      disarmTruth();
      if (activePanel === 'truth') activePanel = null;
    }
    renderDrawers(soup);
  }

  function togglePlayedCurrent() {
    const { soup } = getCurrentSoup();
    if (!soup) return;
    const pos = state.playedIds.indexOf(soup.id);
    if (pos === -1) state.playedIds.push(soup.id);
    else state.playedIds.splice(pos, 1);
    saveState();
    renderCard(false);
    if (catalogOpen) renderCatalog();
  }

  function toggleFavoriteCurrent() {
    const { soup } = getCurrentSoup();
    if (!soup) return;
    const pos = state.favoriteIds.indexOf(soup.id);
    if (pos === -1) state.favoriteIds.push(soup.id);
    else state.favoriteIds.splice(pos, 1);
    saveState();
    renderCard(false);
    if (catalogOpen) renderCatalog();
  }

  function navigateRelative(delta) {
    const { index, list } = getCurrentSoup();
    if (list.length <= 1) return;
    const nextIdx = (index + delta + list.length) % list.length;
    const outClass = delta > 0 ? 'slide-out-left' : 'slide-out-right';

    elCard.classList.add(outClass);
    setTimeout(() => {
      state.currentId[state.edition] = list[nextIdx].id;
      resetDrawersForNewCard();
      saveState();
      elCard.classList.remove(outClass);
      renderCard(true);
    }, 150);
  }

  function pickRandomSoup() {
    const { soup: current, list } = getCurrentSoup();
    if (list.length === 0) return;

    elRandomDice.classList.remove('spin');
    void elRandomDice.offsetWidth;
    elRandomDice.classList.add('spin');

    if (list.length === 1) {
      renderCard(true);
      return;
    }

    // Prefer unplayed soups in current filter (excluding current soup if possible)
    const unplayed = list.filter((s) => !isPlayed(s.id) && (!current || s.id !== current.id));
    let pool = unplayed;
    if (pool.length === 0) {
      const unplayedAny = list.filter((s) => !isPlayed(s.id));
      pool = unplayedAny.length > 0 ? unplayedAny : list.filter((s) => !current || s.id !== current.id);
    }

    const picked = pool[Math.floor(Math.random() * pool.length)] || list[0];
    state.currentId[state.edition] = picked.id;
    resetDrawersForNewCard();
    saveState();
    renderCard(true);
  }

  /* ==========================================================================
     Recess 05:00 Countdown Timer (Student Edition)
     ========================================================================== */
  function formatTimer(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function renderTimer() {
    elTimerDisplay.textContent = formatTimer(timerSeconds);
    let timerState = 'idle';
    if (timerSeconds === 0) timerState = 'done';
    else if (timerRunning && timerSeconds <= 30) timerState = 'warning';
    else if (timerRunning) timerState = 'running';

    elBtnTimer.dataset.state = timerState;
    elCard.classList.toggle('timer-done-glow', timerSeconds === 0 && state.edition === 'student');
  }

  function pauseTimer() {
    timerRunning = false;
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    renderTimer();
  }

  function resetTimer() {
    pauseTimer();
    timerSeconds = TIMER_DEFAULT_SECONDS;
    renderTimer();
  }

  function toggleTimer() {
    if (timerSeconds === 0) {
      resetTimer();
      return;
    }
    if (timerRunning) {
      pauseTimer();
      return;
    }
    timerRunning = true;
    renderTimer();
    timerInterval = setInterval(() => {
      if (timerSeconds > 0) {
        timerSeconds -= 1;
        renderTimer();
        if (timerSeconds === 0) {
          pauseTimer();
        }
      }
    }, 1000);
  }

  /* ==========================================================================
     Catalog Full-Screen Slide-Up Drawer
     ========================================================================== */
  function openCatalog() {
    catalogOpen = true;
    if (state.blindMode) catalogModel = 'ALL';
    elCatalogBackdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    renderCatalog();
  }

  function closeCatalog() {
    catalogOpen = false;
    elCatalogBackdrop.hidden = true;
    document.body.style.overflow = '';
  }

  function renderCatalog() {
    const edition = state.edition;
    const editionSoups = getEditionSoups(edition);
    const playedCount = editionSoups.filter((s) => isPlayed(s.id)).length;
    const pct = editionSoups.length ? Math.round((playedCount / editionSoups.length) * 100) : 0;

    elCatalogTitle.textContent = edition === 'student' ? '学生版汤库' : '普通版汤库';
    elCatalogProgressText.textContent = `已玩 ${playedCount}/${editionSoups.length}`;
    elCatalogProgressFill.style.width = `${pct}%`;

    // Status pills
    elCatalogStatusFilters.querySelectorAll('.cat-pill').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.status === catalogStatus));
    });

    // Difficulty pills (two-way synced with top bar)
    const activeDiff = getDifficultyFilter(edition);
    elCatalogDifficultyFilters.querySelectorAll('.cat-pill').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.diff === activeDiff));
    });

    // Crown quality pills
    elCatalogCrownFilters.querySelectorAll('.cat-pill').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.crowns === catalogCrowns));
    });

    // Model pills (strictly hidden when blindMode is ON; abbreviated display)
    if (state.blindMode) {
      elCatalogModelFilters.hidden = true;
    } else {
      elCatalogModelFilters.hidden = false;
      const models = [...new Set(editionSoups.map((s) => s.model))].sort();
      elCatalogModelFilters.innerHTML = '';

      const allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.className = 'cat-pill';
      elCatalogModelFilters.setAttribute('aria-label', edition === 'general' ? '来源筛选' : '模型筛选');
      allBtn.textContent = edition === 'general' ? '全部来源' : '全部模型';
      allBtn.setAttribute('aria-pressed', String(catalogModel === 'ALL'));
      allBtn.addEventListener('click', () => {
        catalogModel = 'ALL';
        renderCatalog();
      });
      elCatalogModelFilters.appendChild(allBtn);

      for (const m of models) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cat-pill';
        btn.textContent = formatModelShort(m);
        btn.setAttribute('aria-pressed', String(catalogModel === m));
        btn.addEventListener('click', () => {
          catalogModel = m;
          renderCatalog();
        });
        elCatalogModelFilters.appendChild(btn);
      }
    }

    // Filter items
    const visible = editionSoups.filter((s) => {
      if (catalogStatus === 'unplayed' && isPlayed(s.id)) return false;
      if (catalogStatus === 'favorite' && !isFavorite(s.id)) return false;
      if (!matchesDifficulty(s, activeDiff)) return false;
      if (catalogCrowns !== 'all' && String(s.crowns || '') !== catalogCrowns) return false;
      if (!state.blindMode && catalogModel !== 'ALL' && s.model !== catalogModel) return false;
      return true;
    });

    const currentId = state.currentId[edition];
    elCatalogList.innerHTML = '';

    if (visible.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'catalog-empty';
      empty.textContent = '这一组还没有匹配的汤';
      elCatalogList.appendChild(empty);
      return;
    }

    visible.forEach((soup, i) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'catalog-item-btn';
      if (soup.id === currentId) btn.classList.add('is-current');

      const main = document.createElement('div');
      main.className = 'catalog-item-main';

      const top = document.createElement('div');
      top.className = 'catalog-item-top';
      const idx = document.createElement('span');
      idx.className = 'cat-idx';
      idx.textContent = `#${String(i + 1).padStart(2, '0')}`;
      const title = document.createElement('span');
      title.className = 'cat-item-title';
      title.textContent = soup.title;
      top.append(idx, title);

      const meta = document.createElement('div');
      meta.className = 'catalog-item-meta';
      const tier = document.createElement('span');
      tier.className = 'cat-badge';
      tier.textContent = soup.edition === 'student' ? soup.age_tier : soup.category;
      const diff = document.createElement('span');
      diff.textContent = '★'.repeat(soup.difficulty);
      meta.append(tier, diff);

      const crownGlyphs = formatCrowns(soup.crowns);
      if (crownGlyphs) {
        const crownTag = document.createElement('span');
        crownTag.className = 'cat-crown-badge';
        crownTag.dataset.crowns = String(soup.crowns);
        crownTag.textContent = crownGlyphs;
        crownTag.setAttribute('aria-label', `${soup.crowns} 皇冠`);
        meta.appendChild(crownTag);
      }

      if (!state.blindMode) {
        const modelTag = document.createElement('span');
        modelTag.className = 'cat-model-badge';
        modelTag.textContent = formatModelShort(soup.model);
        meta.appendChild(modelTag);
      }

      main.append(top, meta);

      const marks = document.createElement('div');
      marks.className = 'catalog-item-marks';
      if (isFavorite(soup.id)) {
        const f = document.createElement('span');
        f.className = 'mark-fav';
        f.textContent = '★';
        marks.appendChild(f);
      }
      if (isPlayed(soup.id)) {
        const p = document.createElement('span');
        p.className = 'mark-played';
        p.textContent = '✓';
        marks.appendChild(p);
      }

      btn.append(main, marks);
      btn.addEventListener('click', () => {
        const activeFilter = state.activeFilter[edition];
        const soupBucket = edition === 'student' ? soup.age_tier : soup.category;
        if (activeFilter !== '全部' && activeFilter !== soupBucket) {
          state.activeFilter[edition] = '全部';
        }
        state.currentId[edition] = soup.id;
        resetDrawersForNewCard();
        saveState();
        closeCatalog();
        renderAll(true);
      });

      li.appendChild(btn);
      elCatalogList.appendChild(li);
    });
  }

  /* ==========================================================================
     Touch Swipe Gesture on Card
     ========================================================================== */
  function setupSwipeGestures() {
    let startX = 0;
    let startY = 0;
    let dx = 0;
    let tracking = false;
    let lockedHorizontal = false;

    elCard.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length !== 1) return;
        if (e.target.closest('button')) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        dx = 0;
        tracking = true;
        lockedHorizontal = false;
      },
      { passive: true }
    );

    elCard.addEventListener(
      'touchmove',
      (e) => {
        if (!tracking) return;
        const curX = e.touches[0].clientX;
        const curY = e.touches[0].clientY;
        const deltaX = curX - startX;
        const deltaY = curY - startY;

        if (!lockedHorizontal) {
          if (Math.abs(deltaY) > 12 && Math.abs(deltaY) > Math.abs(deltaX)) {
            tracking = false;
            return;
          }
          if (Math.abs(deltaX) > 14 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
            lockedHorizontal = true;
            elCard.classList.add('is-dragging');
          }
        }

        if (lockedHorizontal) {
          dx = deltaX;
          const clamped = Math.max(-130, Math.min(130, dx));
          elCard.style.transform = `translateX(${clamped}px) rotate(${(clamped * 0.032).toFixed(2)}deg)`;
        }
      },
      { passive: true }
    );

    const endTouch = () => {
      if (!tracking) return;
      tracking = false;
      elCard.classList.remove('is-dragging');
      elCard.style.transform = '';
      if (lockedHorizontal && Math.abs(dx) >= 56) {
        navigateRelative(dx < 0 ? 1 : -1);
      }
    };

    elCard.addEventListener('touchend', endTouch, { passive: true });
    elCard.addEventListener('touchcancel', endTouch, { passive: true });
  }

  /* ==========================================================================
     Wire Events & Bootstrap
     ========================================================================== */
  function bindEvents() {
    elBtnStudent.addEventListener('click', () => switchEdition('student'));
    elBtnGeneral.addEventListener('click', () => switchEdition('general'));
    elBtnDifficulty.addEventListener('click', cycleDifficultyFilter);
    elBtnBlind.addEventListener('click', toggleBlindMode);

    elBtnPrev.addEventListener('click', () => navigateRelative(-1));
    elBtnNext.addEventListener('click', () => navigateRelative(1));

    // Timer tap + long-press reset + explicit reset button
    elBtnTimer.addEventListener('click', () => {
      if (timerSuppressClick) {
        timerSuppressClick = false;
        return;
      }
      toggleTimer();
    });
    elBtnTimer.addEventListener('pointerdown', () => {
      timerSuppressClick = false;
      timerLongPressTimer = setTimeout(() => {
        timerSuppressClick = true;
        resetTimer();
      }, 600);
    });
    const cancelLongPress = () => {
      if (timerLongPressTimer) {
        clearTimeout(timerLongPressTimer);
        timerLongPressTimer = null;
      }
    };
    elBtnTimer.addEventListener('pointerup', cancelLongPress);
    elBtnTimer.addEventListener('pointercancel', cancelLongPress);
    elBtnTimer.addEventListener('pointerleave', cancelLongPress);
    elBtnTimerReset.addEventListener('click', resetTimer);

    // 3-column Action Bar & Panel Close Chips
    elBtnHintsTrigger.addEventListener('click', handleHintsTrigger);
    elBtnHintsCollapse.addEventListener('click', () => {
      activePanel = null;
      const { soup } = getCurrentSoup();
      if (soup) renderDrawers(soup);
    });
    elBtnHintMore.addEventListener('click', handleHintMore);

    elBtnHostTrigger.addEventListener('click', handleHostTrigger);
    elBtnHostCollapse.addEventListener('click', () => {
      activePanel = null;
      const { soup } = getCurrentSoup();
      if (soup) renderDrawers(soup);
    });

    elBtnTruthTrigger.addEventListener('click', handleTruthTrigger);
    elBtnTruthCollapse.addEventListener('click', () => {
      disarmTruth();
      activePanel = null;
      const { soup } = getCurrentSoup();
      if (soup) renderDrawers(soup);
    });
    elBtnTruthPlayed.addEventListener('click', togglePlayedCurrent);

    // Empty reset
    elBtnEmptyReset.addEventListener('click', () => {
      const edition = state.edition;
      if (getDifficultyFilter(edition) !== 'all') {
        state.difficultyFilter[edition] = 'all';
      } else {
        state.activeFilter[edition] = '全部';
      }
      const nextList = getFilteredSoups(edition);
      state.currentId[edition] = nextList[0]?.id || null;
      resetDrawersForNewCard();
      saveState();
      renderAll(true);
    });

    // Bottom thumb bar
    elBtnCatalog.addEventListener('click', openCatalog);
    elBtnRandom.addEventListener('click', pickRandomSoup);
    elBtnFavorite.addEventListener('click', toggleFavoriteCurrent);
    elBtnPlayed.addEventListener('click', togglePlayedCurrent);

    // Catalog drawer events
    elBtnCatalogClose.addEventListener('click', closeCatalog);
    elCatalogBackdrop.addEventListener('click', (e) => {
      if (e.target === elCatalogBackdrop) closeCatalog();
    });
    elCatalogStatusFilters.addEventListener('click', (e) => {
      const btn = e.target.closest('.cat-pill');
      if (!btn || !btn.dataset.status) return;
      catalogStatus = btn.dataset.status;
      renderCatalog();
    });
    elCatalogDifficultyFilters.addEventListener('click', (e) => {
      const btn = e.target.closest('.cat-pill');
      if (!btn || !btn.dataset.diff) return;
      setDifficultyFilter(btn.dataset.diff, false);
    });
    elCatalogCrownFilters.addEventListener('click', (e) => {
      const btn = e.target.closest('.cat-pill');
      if (!btn || !btn.dataset.crowns) return;
      catalogCrowns = btn.dataset.crowns;
      renderCatalog();
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && catalogOpen) {
        closeCatalog();
      } else if (!catalogOpen && e.key === 'ArrowLeft') {
        navigateRelative(-1);
      } else if (!catalogOpen && e.key === 'ArrowRight') {
        navigateRelative(1);
      }
    });

    setupSwipeGestures();
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
      });
    }
  }

  async function init() {
    applyTheme();
    bindEvents();
    registerServiceWorker();

    try {
      const res = await fetch(DATA_URL, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const payload = await res.json();
      allSoups = Array.isArray(payload?.soups) ? payload.soups : [];
    } catch {
      elSoupTitleText.textContent = '汤库加载失败';
      elSoupSurface.textContent = '离线缓存尚未就绪，请联网刷新一次即可离线畅玩。';
      return;
    }

    renderAll(false);
  }

  init();
})();
