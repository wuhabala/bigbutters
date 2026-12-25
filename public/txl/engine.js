// public/txl/engine.js
// 《重生之我是gay佬》V1 — 纯逻辑肉鸽引擎（事件调度 / 属性检定 / 物种进化 / 结局判定 / 图鉴持久化）

import {
  ACTS,
  ENDINGS,
  ROLES,
  SPECIES,
  STAT_KEYS,
  STAT_META,
  TALENTS,
  getComboVerdict,
} from './data/meta.js';
import { CORE_EVENTS } from './data/events-core.js';
import { SPECIAL_EVENTS } from './data/events-special.js';
import { EXTRA_EVENTS } from './data/events-extra.js';

export const MAX_TURNS = 22;
export const CODEX_STORAGE_KEY = 'txl_rebirth_codex_v1';

export const ALL_EVENTS = [...CORE_EVENTS, ...SPECIAL_EVENTS, ...EXTRA_EVENTS];

export function clampStat(v) {
  return Math.max(0, Math.min(100, Math.round(v)));
}

export function getSpeciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

export function getRoleById(id) {
  return ROLES.find((r) => r.id === id) || ROLES[0];
}

export function getTalentById(id) {
  return TALENTS.find((t) => t.id === id) || null;
}

export function getEndingById(id) {
  return ENDINGS.find((e) => e.id === id) || ENDINGS[ENDINGS.length - 1];
}

export function getActForTurn(turn) {
  if (turn <= 7) return ACTS[0];
  if (turn <= 15) return ACTS[1];
  return ACTS[2];
}

// 22 回合映射到 18 → 45 岁（平滑三幕节奏）
const AGE_SCHEDULE = [
  18, 19, 20, 21, 22, 23, 24,       // Act I  (turns 1–7)
  25, 26, 27, 28, 29, 31, 32, 34,   // Act II (turns 8–15)
  35, 37, 38, 40, 42, 43, 45,       // Act III (turns 16–22)
];

export function getAgeForTurn(turn) {
  const idx = Math.max(0, Math.min(AGE_SCHEDULE.length - 1, turn - 1));
  return AGE_SCHEDULE[idx];
}

export function drawTalentPool(count = 6) {
  const pool = [...TALENTS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(count, pool.length));
}

export function rollRandomBuild() {
  const sp = SPECIES[Math.floor(Math.random() * SPECIES.length)];
  const ro = ROLES[Math.floor(Math.random() * ROLES.length)];
  return { speciesId: sp.id, roleId: ro.id };
}

export function createInitialState({ speciesId, roleId, talentIds = [] }) {
  const sp = getSpeciesById(speciesId);
  const ro = getRoleById(roleId);

  const state = {
    species: sp.id,
    originSpecies: sp.id,
    speciesHistory: [sp.id],
    role: ro.id,
    originRole: ro.id,
    roleHistory: [ro.id],
    talents: [...talentIds].slice(0, 3),
    turn: 1,
    age: getAgeForTurn(1),
    act: 1,
    face: sp.stats.face + (ro.statMods.face || 0),
    clout: sp.stats.clout + (ro.statMods.clout || 0),
    diva: sp.stats.diva + (ro.statMods.diva || 0),
    san: sp.stats.san + (ro.statMods.san || 0),
    wild: sp.stats.wild + (ro.statMods.wild || 0),
    shield: null,
    closet: '深柜',
    tags: [],
    flags: {},
    highlights: [],
    timeline: [],
    seenEvents: [],
    verdict: getComboVerdict(sp.id, ro.id),
    crisesSurvived: 0,
    crits: 0,
    disasters: 0,
    checksPassed: 0,
    checksFailed: 0,
    finished: false,
    endingId: null,
  };

  for (const tid of state.talents) {
    const t = getTalentById(tid);
    if (t && typeof t.apply === 'function') {
      t.apply(state);
    }
  }

  for (const k of STAT_KEYS) {
    state[k] = clampStat(state[k]);
  }

  return state;
}

// ---------- 事件调度 ----------

const FALLBACK_EVENTS = [
  {
    id: 'ev_fallback_late_night',
    acts: [1, 2, 3],
    weight: 1,
    category: 'general',
    meta: {
      distance: '0.6km',
      status: '凌晨失眠局',
      profile: '深夜小蓝常驻 · 刚刚活跃',
      badge: '午夜随笔',
      location: '出租屋阳台 · 凌晨一点',
    },
    title: '凌晨一点的失眠滑屏：今天也要好好爱自己',
    body: '翻了一圈附近的人，一半在找“只聊不约”，一半在求“180+ 薄肌腹肌大帅哥”。你关掉屏幕，给自己煮了一碗热腾腾的番茄鸡蛋面。',
    choices: [
      {
        label: '敷面膜早睡养颜值，明天继续精神美丽',
        sub: '稳健回血｜道心与天菜微涨',
        tag: '早睡保养',
        resolve() {
          return {
            text: '睡够八小时比什么贵妇精华都管用，第二天醒来毛孔都紧致了两个度！',
            delta: { san: 10, face: 6, wild: -4 },
          };
        },
      },
      {
        label: '把今天的奇葩见闻发朋友圈配一张精修背影',
        sub: '刷存在感｜淋力与名媛微涨',
        tag: '精装营业',
        resolve() {
          return {
            text: '三分钟收获 38 个赞和两条“宝怎么了”私信，情绪价值瞬间回满。',
            delta: { diva: 8, clout: 6, san: 4 },
          };
        },
      },
    ],
  },
];

function isEventEligible(ev, state) {
  if (state.seenEvents.includes(ev.id)) return false;
  if (!ev.acts || !ev.acts.includes(state.act)) return false;
  if (typeof ev.condition === 'function') {
    try {
      if (!ev.condition(state)) return false;
    } catch {
      return false;
    }
  }
  return true;
}

export function pickNextEvent(state) {
  const act = state.act;
  const eligible = ALL_EVENTS.filter((ev) => isEventEligible(ev, state));

  // 1) 强保证：未知型号在 turn >= 3 时必出【觉醒之夜】
  if (state.role === 'unknown' && state.turn >= 3) {
    const awaken = eligible.find((ev) => ev.id === 'ev_role_awaken');
    if (awaken) return awaken;
  }

  // 2) 强保证：白袜体育生满 27 岁 / 奶狗满 26 岁若未进化，优先触发保质期大考
  if (
    !state.flags.evolved_once &&
    ((state.species === 'jock' && state.age >= 27) ||
      (state.species === 'puppy' && state.age >= 26))
  ) {
    const expiry = eligible.find((ev) => ev.id === 'ev_evolve_expiry_jock_puppy');
    if (expiry) return expiry;
  }

  // 3) 若某幕临近尾声还没有标杆事件或关键链条，适度加权
  const weighted = eligible.map((ev) => {
    let w = ev.weight || 15;
    if (ev.category === 'chain') w *= 1.7;
    if (ev.category === 'species') w *= 1.35;
    if (ev.category === 'evolve') w *= 1.25;
    if (ev.category === 'landmark') {
      if (act === 1 && state.turn >= 4) w *= 1.8;
      if (act === 2 && state.turn >= 10) w *= 1.9;
      if (act === 3 && state.turn >= 17) w *= 2.0;
    }
    if (ev.id === 'ev_landmark_er3am' && state.wild >= 55) w *= 1.8;
    if (ev.id === 'ev_extra_wild_afterparty' && state.wild >= 65) w *= 1.6;
    if (ev.category === 'role' && state.role === 'side') w *= 1.4;
    return { ev, w };
  });

  if (weighted.length === 0) {
    const unusedFallback = FALLBACK_EVENTS.find((f) => !state.seenEvents.includes(f.id));
    return unusedFallback || { ...FALLBACK_EVENTS[0], id: `ev_fallback_${state.turn}` };
  }

  const total = weighted.reduce((acc, item) => acc + item.w, 0);
  let r = Math.random() * total;
  for (const item of weighted) {
    r -= item.w;
    if (r <= 0) return item.ev;
  }
  return weighted[weighted.length - 1].ev;
}

// ---------- 检定计算 ----------

export function previewCheck(state, choice) {
  if (typeof choice.bypass === 'function') {
    const bypass = choice.bypass(state);
    if (bypass) {
      return {
        hasCheck: true,
        isBypass: true,
        bypassLabel: bypass.label || '专属被动免检',
        chance: 100,
        stat: choice.check?.stat || null,
        statLabel: choice.check?.stat ? STAT_META[choice.check.stat]?.label : '',
        dc: choice.check?.dc || 0,
        bonusBreakdown: [bypass.label || '免检必胜'],
      };
    }
  }

  if (!choice.check) {
    return { hasCheck: false, isBypass: false, chance: 100 };
  }

  const { stat, dc = 50, talentBonus = [] } = choice.check;
  const sp = getSpeciesById(state.species);
  const ro = getRoleById(state.role);
  const statVal = state[stat] ?? 50;
  let chance = 56 + (statVal - dc) * 1.15;
  const bonusBreakdown = [];

  // 天赋加成
  for (const tid of talentBonus) {
    if (state.talents.includes(tid)) {
      const t = getTalentById(tid);
      if (t) {
        chance += 16;
        bonusBreakdown.push(`${t.emoji}${t.name}+16%`);
      }
    }
  }

  // 全局天赋微加成
  if (stat === 'diva' && state.talents.includes('lin_master') && !talentBonus.includes('lin_master')) {
    chance += 8;
    bonusBreakdown.push('淋语大法师+8%');
  }
  if (stat === 'face' && state.talents.includes('gifted') && !talentBonus.includes('gifted')) {
    chance += 8;
    bonusBreakdown.push('硬件天花板+8%');
  }

  // 物种被动加成
  if (stat === 'diva' && sp.flags?.divaCrit) {
    const b = Math.round(sp.flags.divaCrit * 0.4);
    chance += b;
    bonusBreakdown.push(`${sp.name}被动+${b}%`);
  }
  if (stat === 'face' && sp.flags?.faceBonus) {
    const b = Math.round(sp.flags.faceBonus * 0.5);
    chance += b;
    bonusBreakdown.push(`${sp.name}被动+${b}%`);
  }
  if (stat === 'face' && sp.flags?.youthPeak && state.age < (sp.flags.expiryAge || 28)) {
    chance += 10;
    bonusBreakdown.push('青春限定+10%');
  }

  // 型号被动加成
  if (ro.id === 'vers') {
    chance += 5;
    bonusBreakdown.push('0.5端水+5%');
  } else if (ro.id === 'unknown') {
    chance += 6;
    bonusBreakdown.push('新手光环+6%');
  } else if (ro.id === 'top' && stat === 'face') {
    chance += 8;
    bonusBreakdown.push('纯1稀缺+8%');
  }

  chance = Math.max(12, Math.min(95, Math.round(chance)));
  return {
    hasCheck: true,
    isBypass: false,
    chance,
    stat,
    statLabel: STAT_META[stat]?.label || stat,
    dc,
    statVal,
    bonusBreakdown,
  };
}

function applyPassiveDeltaAdjustments(state, rawDelta) {
  const sp = getSpeciesById(state.species);
  const ro = getRoleById(state.role);
  const adjusted = {};
  for (const k of STAT_KEYS) {
    let val = rawDelta?.[k] ?? 0;
    if (!val) continue;

    // 熊：减半负面道心打击
    if (k === 'san' && val < 0 && sp.flags?.sanResist) {
      val = Math.round(val * sp.flags.sanResist);
    }
    // 大猪：佛系护体，减少部分情绪伤害
    if (k === 'san' && val < 0 && sp.flags?.shameImmune) {
      val = Math.round(val * 0.72);
    }
    // 娘：抗 PUA
    if (k === 'san' && val < 0 && sp.flags?.puaImmune) {
      val = Math.round(val * 0.8);
    }
    // 绝世大 0：淋力成长 ×1.25
    if (k === 'diva' && val > 0 && ro.id === 'bottom') {
      val = Math.round(val * 1.25);
    }
    // 竹节虫：名媛/流量增长 ×1.25
    if (k === 'clout' && val > 0 && sp.flags?.cloutGainMult) {
      val = Math.round(val * Math.min(1.25, sp.flags.cloutGainMult));
    }
    // Side：浪值上涨温和减缓
    if (k === 'wild' && val > 0 && ro.id === 'side') {
      val = Math.max(1, Math.round(val * 0.65));
    }
    // 高分段收益递减：保留属性差异化与构筑区分度
    if (k !== 'wild' && val > 0) {
      const cur = state[k] ?? 50;
      if (cur >= 85) val = Math.max(1, Math.round(val * 0.35));
      else if (cur >= 70) val = Math.max(1, Math.round(val * 0.6));
      else if (cur >= 55) val = Math.max(1, Math.round(val * 0.8));
    }
    adjusted[k] = val;
  }
  return adjusted;
}

export function resolveChoice(state, event, choiceIndex) {
  const choice = event.choices[choiceIndex];
  if (!choice) throw new Error(`Invalid choice index: ${choiceIndex}`);

  const preview = previewCheck(state, choice);
  let outcome = 'success';
  let roll = null;

  if (preview.hasCheck) {
    if (preview.isBypass) {
      outcome = 'bypass';
      state.checksPassed += 1;
    } else {
      roll = Math.floor(Math.random() * 100) + 1;
      const critLine = Math.max(8, Math.round(preview.chance * 0.25));
      if (roll <= critLine) {
        outcome = 'crit';
        state.checksPassed += 1;
        state.crits += 1;
      } else if (roll <= preview.chance) {
        outcome = 'success';
        state.checksPassed += 1;
      } else {
        outcome = 'fail';
        state.checksFailed += 1;
        state.disasters += 1;
      }
    }
  }

  const res = choice.resolve(state, outcome) || { text: '尘埃落定。' };
  const appliedDelta = applyPassiveDeltaAdjustments(state, res.delta || {});

  const prevStats = {};
  for (const k of STAT_KEYS) {
    prevStats[k] = state[k];
    if (appliedDelta[k]) {
      state[k] = clampStat(state[k] + appliedDelta[k]);
    }
  }

  // 防护状态 & 柜门
  const shieldChanged = res.shield && res.shield !== state.shield ? res.shield : null;
  if (res.shield) state.shield = res.shield;

  const closetChanged = res.closet && res.closet !== state.closet ? res.closet : null;
  if (res.closet) state.closet = res.closet;

  // 标签
  const addedTags = [];
  if (Array.isArray(res.tagsAdd)) {
    for (const t of res.tagsAdd) {
      if (t && !state.tags.includes(t)) {
        state.tags.push(t);
        addedTags.push(t);
      }
    }
  }

  // 剧情 flag
  if (res.setFlags) {
    for (const [k, v] of Object.entries(res.setFlags)) {
      state.flags[k] = v;
    }
  }

  // 型号定型 / 变更
  let roleChange = null;
  if (res.roleTo && res.roleTo !== state.role) {
    const fromRole = getRoleById(state.role);
    const toRole = getRoleById(res.roleTo);
    state.role = toRole.id;
    state.roleHistory.push(toRole.id);
    roleChange = { from: fromRole, to: toRole };
  }

  // 物种进化 / 退化变异
  let evolution = null;
  if (res.evolveTo && res.evolveTo !== state.species) {
    const fromSp = getSpeciesById(state.species);
    const toSp = getSpeciesById(res.evolveTo);
    state.species = toSp.id;
    state.speciesHistory.push(toSp.id);
    state.flags.evolved_once = true;
    evolution = { from: fromSp, to: toSp };
  }

  // 高光名场面
  if (res.highlight) {
    state.highlights.push({
      age: state.age,
      turn: state.turn,
      text: res.highlight,
    });
  }

  // 记录已触发事件与时间线
  state.seenEvents.push(event.id);
  state.timeline.push({
    turn: state.turn,
    age: state.age,
    act: state.act,
    title: event.title,
    choice: choice.label,
    outcome,
    stamp: res.stamp || null,
  });

  if (res.vfx === 'disaster') {
    state.disasters += 1;
  }

  // 检查道心归零提前结局
  let earlyEnding = null;
  if (state.san <= 0) {
    if (state.diva >= 65 || state.wild >= 65) {
      earlyEnding = getEndingById('end_madness');
    } else if (state.wild <= 28) {
      earlyEnding = getEndingById('end_mountain');
    } else {
      earlyEnding = getEndingById('end_monk');
    }
    state.finished = true;
    state.endingId = earlyEnding.id;
  }

  // 回合推进（若未提前退场）
  let actChanged = null;
  let finalEnding = earlyEnding;
  if (!earlyEnding) {
    const prevAct = state.act;
    state.turn += 1;
    if (state.turn > MAX_TURNS) {
      state.finished = true;
      state.age = 45;
      finalEnding = determineEnding(state);
      state.endingId = finalEnding.id;
    } else {
      state.age = getAgeForTurn(state.turn);
      const nextActObj = getActForTurn(state.turn);
      state.act = nextActObj.id;
      if (state.act !== prevAct) {
        actChanged = nextActObj;
      }
    }
  }

  return {
    outcome,
    roll,
    preview,
    text: res.text,
    delta: appliedDelta,
    prevStats,
    vfx: res.vfx || (outcome === 'crit' ? 'crit' : outcome === 'fail' ? 'disaster' : 'normal'),
    stamp: res.stamp || (outcome === 'bypass' ? '✅ 被动免检' : outcome === 'crit' ? '⚡ 暴击' : outcome === 'fail' ? '💀 翻车' : null),
    shieldChanged,
    closetChanged,
    addedTags,
    roleChange,
    evolution,
    actChanged,
    ending: finalEnding,
    isEarlyEnding: Boolean(earlyEnding),
    highlight: res.highlight || null,
  };
}

// ---------- 结局判定（12 主结局） ----------

export function determineEnding(state) {
  const f = state.flags || {};
  const evolved = state.speciesHistory.length >= 2 || Boolean(f.evolved_once);
  const faceDom = state.face - Math.max(state.clout, state.diva, state.san);
  const cloutDom = state.clout - Math.max(state.face, state.diva, state.san);
  const divaDom = state.diva - Math.max(state.face, state.clout, state.san);

  const scores = {
    end_taikooli:
      (state.tags.includes('太古里传说') ? 36 : 0) +
      (state.face >= 80 && state.clout >= 78 ? 38 : 0) +
      faceDom * 1.4 +
      cloutDom * 0.9,

    end_drag_queen:
      (state.species === 'cd' ? 56 : 0) +
      (state.tags.includes('变装女王') ? 28 : 0) +
      (f.drag_legend ? 34 : 0) +
      divaDom * 0.8,

    end_evolution:
      (evolved ? 48 : 0) +
      (state.speciesHistory.length >= 3 ? 28 : 0) +
      (state.tags.includes('跨物种传奇') ? 32 : 0),

    end_true_love:
      ((f.love_points || 0) >= 3 ? 42 : (f.love_points || 0) * 11) +
      (f.met_soulmate ? 32 : 0) +
      (state.tags.includes('真爱上岸') ? 28 : 0),

    end_side_king:
      (state.role === 'side' ? 76 : 0) +
      (f.side_triumph ? 28 : 0) +
      (state.tags.includes('贴贴纯爱') ? 18 : 0),

    end_oscar_lavender:
      (f.lavender_win ? 62 : 0) +
      ((f.chain_lavender_stage || 0) * 16) +
      (state.tags.includes('形婚影帝') ? 28 : 0),

    end_xhs_blogger:
      (f.xhs_legend ? 52 : 0) +
      ((f.chain_xhs_stage || 0) * 15) +
      (state.tags.includes('小红书博主') ? 22 : 0) +
      divaDom * 0.9,

    end_straight_reaper:
      (f.straight_reaper_win ? 64 : 0) +
      ((f.chain_boss_stage || 0) * 18) +
      (state.tags.includes('直男克星') ? 30 : 0) +
      (state.wild >= 75 ? 16 : 0),

    end_overseas:
      (f.overseas_win ? 44 : 0) +
      (f.overseas_ready ? 20 : 0) +
      (f.visited_bangkok ? 14 : 0) +
      (state.tags.includes('海外赢家') ? 24 : 0),

    end_sugar_king:
      (f.sugar_king ? 46 : 0) +
      (state.tags.includes('软饭硬吃') ? 34 : 0) +
      (state.originSpecies === 'puppy' ? 24 : 0),

    end_sisters:
      ((f.sister_count || 0) >= 1 ? 30 : 0) +
      ((f.sister_count || 0) >= 2 ? 30 : 0) +
      (state.tags.includes('姐妹团核心') ? 34 : 0) +
      (state.role === 'bottom' && state.diva >= 78 ? 14 : 0),

    end_npc: 56,
  };

  let bestId = 'end_npc';
  let bestScore = scores.end_npc;
  for (const [id, sc] of Object.entries(scores)) {
    if (sc > bestScore) {
      bestScore = sc;
      bestId = id;
    }
  }
  return getEndingById(bestId);
}

export function computeRunSummary(state) {
  const ending = getEndingById(state.endingId);
  const coreSum = state.face + state.clout + state.diva + state.san;
  const bonus =
    (state.speciesHistory.length > 1 ? 35 : 0) +
    (state.roleHistory.length > 1 ? 20 : 0) +
    (state.shield ? 18 : 0) +
    (state.tags.length * 8) +
    (state.crits * 10) +
    (ending.grade === 'S' ? 40 : ending.grade === 'A' ? 25 : 10);
  const score = Math.round(coreSum + bonus);

  let grade = ending.grade;
  if (!ending.early) {
    if (score >= 380) grade = 'S';
    else if (score >= 325) grade = 'A';
    else if (score >= 270) grade = 'B';
    else if (score >= 220) grade = 'C';
    else grade = 'D';
  }

  return {
    ending,
    score,
    grade,
    speciesChain: state.speciesHistory.map((id) => getSpeciesById(id)),
    finalSpecies: getSpeciesById(state.species),
    finalRole: getRoleById(state.role),
    originRole: getRoleById(state.originRole),
    highlights: state.highlights.slice(-5),
    tags: [...state.tags],
  };
}

// ---------- localStorage 图鉴持久化 ----------

const DEFAULT_CODEX = {
  version: 1,
  totalRuns: 0,
  bestScore: 0,
  bestEndingId: null,
  unlockedEndings: {}, // { [endingId]: { count, firstAt, bestScore } }
  playedSpecies: [],   // species id array
  evolvedSpecies: [],  // species ids reached via evolution
  playedRoles: [],     // role id array
};

export function loadCodex() {
  try {
    const raw = localStorage.getItem(CODEX_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CODEX, unlockedEndings: {}, playedSpecies: [], evolvedSpecies: [], playedRoles: [] };
    const parsed = JSON.parse(raw);
    return {
      version: 1,
      totalRuns: Number(parsed.totalRuns) || 0,
      bestScore: Number(parsed.bestScore) || 0,
      bestEndingId: parsed.bestEndingId || null,
      unlockedEndings: parsed.unlockedEndings && typeof parsed.unlockedEndings === 'object' ? parsed.unlockedEndings : {},
      playedSpecies: Array.isArray(parsed.playedSpecies) ? parsed.playedSpecies : [],
      evolvedSpecies: Array.isArray(parsed.evolvedSpecies) ? parsed.evolvedSpecies : [],
      playedRoles: Array.isArray(parsed.playedRoles) ? parsed.playedRoles : [],
    };
  } catch {
    return { ...DEFAULT_CODEX, unlockedEndings: {}, playedSpecies: [], evolvedSpecies: [], playedRoles: [] };
  }
}

export function saveRunToCodex(state, summary) {
  const codex = loadCodex();
  const isNewEnding = !codex.unlockedEndings[summary.ending.id];

  codex.totalRuns += 1;
  if (summary.score > codex.bestScore) {
    codex.bestScore = summary.score;
    codex.bestEndingId = summary.ending.id;
  }

  const prev = codex.unlockedEndings[summary.ending.id] || { count: 0, firstAt: Date.now(), bestScore: 0 };
  codex.unlockedEndings[summary.ending.id] = {
    count: prev.count + 1,
    firstAt: prev.firstAt || Date.now(),
    bestScore: Math.max(prev.bestScore || 0, summary.score),
  };

  for (const spId of state.speciesHistory) {
    if (!codex.playedSpecies.includes(spId)) codex.playedSpecies.push(spId);
  }
  if (state.speciesHistory.length > 1) {
    const evolvedTo = state.speciesHistory[state.speciesHistory.length - 1];
    if (!codex.evolvedSpecies.includes(evolvedTo)) codex.evolvedSpecies.push(evolvedTo);
  }
  for (const roId of state.roleHistory) {
    if (!codex.playedRoles.includes(roId)) codex.playedRoles.push(roId);
  }

  try {
    localStorage.setItem(CODEX_STORAGE_KEY, JSON.stringify(codex));
  } catch {
    // 隐私模式静默忽略
  }

  return { codex, isNewEnding };
}

export function resetCodex() {
  try {
    localStorage.removeItem(CODEX_STORAGE_KEY);
  } catch {
    // ignore
  }
  return loadCodex();
}

export { ACTS, ENDINGS, ROLES, SPECIES, STAT_KEYS, STAT_META, TALENTS };
