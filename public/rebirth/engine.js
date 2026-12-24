// public/rebirth/engine.js
// Pure ES module game engine V2 (zero DOM dependency; shared by browser UI and Node verification script)
// V2: 4-tier dice (crit/success/fail/busted), active tactics (ALL-IN/REROLL/SHUFFLE), Black Market relics & contracts

export const ACTS = [
  {
    num: 1,
    id: 'act1',
    roman: 'ACT I',
    name: '启蒙画布',
    ageRange: '0–17 岁',
    tagline: '生帆布上的第一笔蜡笔涂鸦',
    crossedOut: '标准答案',
    swipeColors: ['#E8DEC8', '#D9381E', '#1A428A'],
  },
  {
    num: 2,
    id: 'act2',
    roman: 'ACT II',
    name: '野蛮生长',
    ageRange: '18–29 岁',
    tagline: '炽热铬黄里的冲撞与野心',
    crossedOut: '按部就班',
    swipeColors: ['#E5AA10', '#D92365', '#004FE0'],
  },
  {
    num: 3,
    id: 'act3',
    roman: 'ACT III',
    name: '深水孤勇',
    ageRange: '30–47 岁',
    tagline: 'SAMO 午夜黑里的硬扛与分岔',
    crossedOut: '稳定体面',
    swipeColors: ['#131316', '#E6322E', '#FFD21F'],
  },
  {
    num: 4,
    id: 'act4',
    roman: 'ACT IV',
    name: '沉潜回响',
    ageRange: '48–64 岁',
    tagline: '氧化铜青里的松弛与伏笔回收',
    crossedOut: '内耗竞赛',
    swipeColors: ['#103A39', '#FF5733', '#27B89C'],
  },
  {
    num: 5,
    id: 'act5',
    roman: 'ACT V',
    name: '归档加冕',
    ageRange: '65+ 岁',
    tagline: '烟灰石膏前的落款与加冕',
    crossedOut: 'ORDINARY',
    swipeColors: ['#CFCAC0', '#FF3B7F', '#C5F000'],
  },
];

// 17 core turns + 1 optional longevity turn (18 turns total)
export const TURN_SCHEDULE = [
  { turn: 1, act: 1, age: 6 },
  { turn: 2, act: 1, age: 12 },
  { turn: 3, act: 1, age: 17 },
  { turn: 4, act: 2, age: 20 },
  { turn: 5, act: 2, age: 23 },
  { turn: 6, act: 2, age: 26 },
  { turn: 7, act: 2, age: 29 },
  { turn: 8, act: 3, age: 33 },
  { turn: 9, act: 3, age: 37 },
  { turn: 10, act: 3, age: 41 },
  { turn: 11, act: 3, age: 46 },
  { turn: 12, act: 4, age: 51 },
  { turn: 13, act: 4, age: 56 },
  { turn: 14, act: 4, age: 62 },
  { turn: 15, act: 5, age: 67 },
  { turn: 16, act: 5, age: 73 },
  { turn: 17, act: 5, age: 79 },
  { turn: 18, act: 5, age: 86 }, // Bonus longevity turn if HP >= 68 after Turn 17
];

export const STAT_META = {
  hp: { key: 'hp', icon: '❤️', label: '健康', short: 'HP', min: -10, max: 130 },
  int: { key: 'int', icon: '🧠', label: '智识', short: 'INT', min: 0, max: 140 },
  wlth: { key: 'wlth', icon: '💰', label: '资产', short: 'WLTH', min: -40, max: 180 },
  mind: { key: 'mind', icon: '✨', label: '心态', short: 'MIND', min: -10, max: 130 },
};

export const STAT_KEYS = ['hp', 'int', 'wlth', 'mind'];

export const CURSE_TAG_IDS = [
  'tag_insomnia_curse',
  'tag_social_death',
  'tag_overdraft_chain',
  'tag_subhealth_alarm',
];

const CRIT_FLAVORS = [
  '🔥 天命暴击！全场鸦雀无声，你把概率按在地上摩擦！',
  '🔥 完美暴击！这一把不仅赢了，还直接掀翻了牌桌天花板！',
  '🔥 神级手气！命运女神今天亲自给你发了皇家同花顺！',
];

const BUSTED_FLAVORS = [
  '💀 史诗级大翻车！墨菲定律全额兑现，连空气都在替你尴尬！',
  '💀 灾难性扑街！本来以为是抄底，没想到直接踩穿了地下室！',
  '💀 彻底崩盘！命运反手甩了你一巴掌，还顺手给你贴了张诅咒符！',
];

export function createRng(seed) {
  if (typeof seed !== 'number') return Math.random;
  let s = seed >>> 0;
  return function mulberry32() {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export function indexContent(raw) {
  const relics = raw.relics || [];
  const erasById = new Map(raw.eras.map((e) => [e.id, e]));
  const tagsById = new Map(raw.tags.map((t) => [t.id, t]));
  const talentsById = new Map(raw.talents.map((t) => [t.id, t]));
  const relicsById = new Map(relics.map((r) => [r.id, r]));
  const eventsById = new Map(raw.events.map((e) => [e.id, e]));
  const endingsById = new Map(raw.endings.map((e) => [e.id, e]));
  return {
    ...raw,
    relics,
    erasById,
    tagsById,
    talentsById,
    relicsById,
    eventsById,
    endingsById,
  };
}

export function getUnlockedTalents(content, reincarnationPoints = 0) {
  return content.talents.filter((t) => (t.unlockPoints || 0) <= reincarnationPoints);
}

export function drawStartingTalents(content, { count = 6, reincarnationPoints = 0, rng = Math.random } = {}) {
  const pool = [...getUnlockedTalents(content, reincarnationPoints)];
  const rarityWeights = { common: 1.0, rare: 0.65, legendary: 0.38 };
  const drawn = [];
  while (drawn.length < count && pool.length > 0) {
    const total = pool.reduce((sum, t) => sum + (rarityWeights[t.rarity] || 1), 0);
    let r = rng() * total;
    let pickIdx = 0;
    for (let i = 0; i < pool.length; i++) {
      r -= rarityWeights[pool[i].rarity] || 1;
      if (r <= 0) {
        pickIdx = i;
        break;
      }
    }
    drawn.push(pool.splice(pickIdx, 1)[0]);
  }
  return drawn;
}

export function drawRandomEra(content, rng = Math.random) {
  const idx = Math.floor(rng() * content.eras.length);
  return content.eras[idx];
}

// Rebalanced V2 act friction: realistic adult pressure so passive play survives to A/B/C while S/S+ demands bold play
export const ACT_FRICTION = {
  1: { hp: 0, int: 0, wlth: 0, mind: 0, label: '' },
  2: { hp: -2, int: 0, wlth: -3, mind: -4, label: '租房与初入社会磨损' },
  3: { hp: -2, int: 0, wlth: -5, mind: -5, label: '中年房贷与精力折旧' },
  4: { hp: -3, int: 0, wlth: -4, mind: -4, label: '岁月代谢与家庭开销' },
  5: { hp: -3, int: 0, wlth: -3, mind: -3, label: '晚年自然衰老' },
};

export function isDangerEdge(state) {
  if (!state || state.finished) return false;
  if (state.stats.hp <= 12) return true;
  if (state.act >= 2 && state.stats.wlth <= -5) return true;
  if (state.act >= 2 && state.stats.mind <= 13) return true;
  return false;
}

function getRelics(state, content) {
  return (state.relicIds || []).map((id) => content.relicsById?.get(id)).filter(Boolean);
}

function countNegativeTags(state, content) {
  return state.tags.filter((id) => content.tagsById.get(id)?.negative).length;
}

function clampStatWithCap(state, k, val) {
  const maxVal = k === 'hp' ? (state.hpMaxCap || STAT_META.hp.max) : STAT_META[k].max;
  return clamp(Math.round(val), STAT_META[k].min, maxVal);
}

export function createRunState(content, { eraId, talentIds = [], rng = Math.random } = {}) {
  const era = (eraId && content.erasById.get(eraId)) || drawRandomEra(content, rng);
  const talents = talentIds.map((id) => content.talentsById.get(id)).filter(Boolean);

  const stats = { hp: 50, int: 42, wlth: 28, mind: 44 };
  const tags = [];
  const startTriggers = [];

  if (era.startDelta) {
    for (const k of STAT_KEYS) {
      if (era.startDelta[k]) stats[k] += era.startDelta[k];
    }
  }

  for (const tal of talents) {
    if (tal.hooks?.startDelta) {
      for (const k of STAT_KEYS) {
        if (tal.hooks.startDelta[k]) stats[k] += tal.hooks.startDelta[k];
      }
    }
    if (tal.hooks?.startTags) {
      for (const tagId of tal.hooks.startTags) {
        if (!tags.includes(tagId) && content.tagsById.has(tagId)) {
          tags.push(tagId);
        }
      }
    }
    startTriggers.push({
      source: tal.name,
      text: tal.build,
    });
  }

  for (const k of STAT_KEYS) {
    stats[k] = clamp(Math.round(stats[k]), STAT_META[k].min, STAT_META[k].max);
  }

  const firstSlot = TURN_SCHEDULE[0];
  const state = {
    eraId: era.id,
    talentIds: talents.map((t) => t.id),
    relicIds: [],
    contracts: [],
    hpMaxCap: STAT_META.hp.max,
    tactics: {
      allIn: 2,
      reroll: 2,
      shuffle: 1,
    },
    turnCheckBonus: 0,
    rerolledThisTurn: false,
    pendingMarket: null,
    turn: firstSlot.turn,
    act: firstSlot.act,
    age: firstSlot.age,
    stats,
    tags,
    seenEventIds: [],
    completedEvents: [],
    lastWasBlackSwan: false,
    hadLowWlth: false,
    gambleWins: 0,
    gambleTries: 0,
    critCount: 0,
    bustedCount: 0,
    allInUsed: 0,
    rerollUsed: 0,
    shuffleUsed: 0,
    chainPayoffs: 0,
    inDangerEdge: false,
    highlights: [],
    chronicle: [],
    startTriggers,
    currentEventId: null,
    finished: false,
    earlyReason: null,
    endingId: null,
    score: 0,
    grade: 'C',
  };

  const firstEvent = pickNextEvent(state, content, rng);
  state.currentEventId = firstEvent ? firstEvent.id : null;
  if (firstEvent) state.seenEventIds.push(firstEvent.id);

  return state;
}

export function meetsRequirements(state, req) {
  if (!req) return true;
  if (req.tags && req.tags.length > 0) {
    for (const t of req.tags) {
      if (!state.tags.includes(t)) return false;
    }
  }
  if (req.tagsAny && req.tagsAny.length > 0) {
    if (!req.tagsAny.some((t) => state.tags.includes(t))) return false;
  }
  if (req.notTags && req.notTags.length > 0) {
    for (const t of req.notTags) {
      if (state.tags.includes(t)) return false;
    }
  }
  if (req.minStats) {
    for (const [k, minVal] of Object.entries(req.minStats)) {
      if ((state.stats[k] ?? 0) < minVal) return false;
    }
  }
  if (req.maxStats) {
    for (const [k, maxVal] of Object.entries(req.maxStats)) {
      if ((state.stats[k] ?? 0) > maxVal) return false;
    }
  }
  if (req.completedEvents && req.completedEvents.length > 0) {
    for (const eid of req.completedEvents) {
      if (!state.completedEvents.includes(eid)) return false;
    }
  }
  return true;
}

export function pickNextEvent(state, content, rng = Math.random, excludeIds = []) {
  const era = content.erasById.get(state.eraId);
  const act = state.act;
  const excludeSet = new Set([...state.seenEventIds, ...excludeIds]);
  const unseen = content.events.filter((ev) => !excludeSet.has(ev.id));

  // 1. Check eligible chain continuations for this act (chainStep > 1)
  const chainFollowups = unseen.filter(
    (ev) => !ev.blackSwan && ev.act === act && ev.chainStep && ev.chainStep > 1 && meetsRequirements(state, ev.req)
  );
  if (chainFollowups.length > 0 && rng() < 0.78) {
    return weightedPick(chainFollowups, era, rng);
  }

  // 2. Check Black Swan trigger in adult acts (2..4, small chance in 5)
  const bsRate = act === 1 ? 0 : act === 5 ? 0.09 : (era?.modifiers?.blackSwanRate ?? 0.18);
  if (!state.lastWasBlackSwan && rng() < bsRate) {
    const eligibleBs = unseen.filter(
      (ev) => ev.blackSwan && Array.isArray(ev.acts) && ev.acts.includes(act) && meetsRequirements(state, ev.req)
    );
    if (eligibleBs.length > 0) {
      return weightedPick(eligibleBs, era, rng);
    }
  }

  // 3. Regular act pool
  const actPool = unseen.filter(
    (ev) => !ev.blackSwan && ev.act === act && meetsRequirements(state, ev.req)
  );
  if (actPool.length > 0) {
    return weightedPick(actPool, era, rng);
  }

  // 4. Fallback: any eligible unseen black swan
  const fallbackBs = unseen.filter((ev) => ev.blackSwan && meetsRequirements(state, ev.req));
  if (fallbackBs.length > 0) {
    return weightedPick(fallbackBs, era, rng);
  }

  return null;
}

function weightedPick(list, era, rng) {
  const domainWeights = era?.modifiers?.eventDomainWeights || {};
  const weights = list.map((ev) => {
    const base = ev.weight || 10;
    const mult = domainWeights[ev.domain] || 1;
    return base * mult;
  });
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rng() * total;
  for (let i = 0; i < list.length; i++) {
    r -= weights[i];
    if (r <= 0) return list[i];
  }
  return list[list.length - 1];
}

export function computeChoiceChance(state, content, choice) {
  if (!choice.check) {
    return { chance: 100, critThreshold: 0, bustedThreshold: 101, breakdown: [] };
  }
  const era = content.erasById.get(state.eraId);
  const talents = state.talentIds.map((id) => content.talentsById.get(id)).filter(Boolean);
  const tags = state.tags.map((id) => content.tagsById.get(id)).filter(Boolean);
  const relics = getRelics(state, content);

  const { stat, baseChance = 55, statScale = 0.45, domain } = choice.check;
  const breakdown = [{ label: '基础', value: baseChance }];
  let total = baseChance;

  // Stat contribution relative to 50 baseline
  const statVal = state.stats[stat] ?? 50;
  const statMod = Math.round((statVal - 50) * statScale);
  if (statMod !== 0) {
    total += statMod;
    breakdown.push({ label: `${STAT_META[stat]?.label || stat}`, value: statMod });
  }

  // Era modifier
  const eraBonus = era?.modifiers?.checkBonusByDomain?.[domain] || 0;
  if (eraBonus) {
    total += eraBonus;
    breakdown.push({ label: `时代「${era.name}」`, value: eraBonus, cardId: era.id, cardType: 'era' });
  }

  // Talent modifiers
  for (const tal of talents) {
    const cb = tal.hooks?.checkBonus;
    if (!cb) continue;
    let b = 0;
    if (cb.all) b += cb.all;
    if (cb.stat?.[stat]) b += cb.stat[stat];
    if (domain && cb.domain?.[domain]) b += cb.domain[domain];
    if ((choice.type === 'gamble' || choice.type === 'desperate') && cb.gamble) b += cb.gamble;
    if (cb.hpBelow45 && state.stats.hp < 45) b += cb.hpBelow45;
    if (cb.minTags3 && state.tags.length >= 3) b += cb.minTags3;
    if (b !== 0) {
      total += b;
      breakdown.push({ label: `天赋「${tal.name}」`, value: b, cardId: tal.id, cardType: 'talent' });
    }
  }

  // Tag passive modifiers (including curses!)
  for (const tag of tags) {
    const p = tag.passive;
    if (!p) continue;
    let b = 0;
    if (p.checkBonusAll) b += p.checkBonusAll;
    if (p.checkBonusStat?.[stat]) b += p.checkBonusStat[stat];
    if (domain && p.checkBonusDomain?.[domain]) b += p.checkBonusDomain[domain];
    if ((choice.type === 'gamble' || choice.type === 'desperate') && p.checkBonusGamble) b += p.checkBonusGamble;
    if (b !== 0) {
      total += b;
      breakdown.push({ label: tag.label, value: b, cardId: tag.id, cardType: tag.negative ? 'curse' : 'tag' });
    }
  }

  // Relic check modifiers
  let critMult = 1;
  let critBonus = 0;
  let bustedThreshold = 90;
  let immuneBusted = false;

  const negTagCount = countNegativeTags(state, content);

  for (const rel of relics) {
    const h = rel.hooks || {};
    if (h.checkBonusAll) {
      total += h.checkBonusAll;
      breakdown.push({ label: `筹码「${rel.name}」`, value: h.checkBonusAll, cardId: rel.id, cardType: 'relic' });
    }
    if (h.lowHpBerserk && state.stats.hp <= h.lowHpBerserk.threshold) {
      total += h.lowHpBerserk.checkBonus || 0;
      critMult *= h.lowHpBerserk.critMult || 2;
      if (h.lowHpBerserk.immuneBusted) immuneBusted = true;
      breakdown.push({ label: `残血「${rel.name}」`, value: h.lowHpBerserk.checkBonus || 0, cardId: rel.id, cardType: 'relic' });
    }
    if (h.perNegativeTagCheckBonus && negTagCount > 0) {
      const b = negTagCount * h.perNegativeTagCheckBonus;
      total += b;
      breakdown.push({ label: `诅咒转化「${rel.name}」`, value: b, cardId: rel.id, cardType: 'relic' });
    }
    if (h.lowWlthFuel && state.stats.wlth <= h.lowWlthFuel.threshold) {
      total += h.lowWlthFuel.checkBonus;
      breakdown.push({ label: `穷疯了「${rel.name}」`, value: h.lowWlthFuel.checkBonus, cardId: rel.id, cardType: 'relic' });
    }
    if (h.critThresholdBonus) critBonus += h.critThresholdBonus;
    if (h.bustedThreshold) bustedThreshold = Math.max(bustedThreshold, h.bustedThreshold);
  }

  // Temporary shuffle buff
  if (state.turnCheckBonus) {
    total += state.turnCheckBonus;
    breakdown.push({ label: '换牌袖口加持', value: state.turnCheckBonus });
  }

  const chance = clamp(Math.round(total), 8, 95);
  let critThreshold = Math.max(12, Math.round(chance * 0.22));
  critThreshold = Math.round((critThreshold + critBonus) * critMult);
  critThreshold = clamp(critThreshold, 1, chance);

  const finalBusted = immuneBusted ? 101 : bustedThreshold;

  return {
    chance,
    critThreshold,
    bustedThreshold: finalBusted,
    breakdown,
  };
}

export function getAvailableChoices(state, event) {
  return event.choices.map((ch) => ({
    choice: ch,
    unlocked: meetsRequirements(state, ch.req),
  }));
}

export function drawMarketRelics(state, content, count = 3, rng = Math.random) {
  const owned = new Set(state.relicIds || []);
  const pool = (content.relics || []).filter((r) => !owned.has(r.id));
  const drawn = [];
  while (drawn.length < count && pool.length > 0) {
    const idx = Math.floor(rng() * pool.length);
    drawn.push(pool.splice(idx, 1)[0]);
  }
  return drawn;
}

export function pickMarketRelic(state, content, relicId, rng = Math.random) {
  if (!state.pendingMarket) {
    return { skipped: true, delta: { hp: 0, int: 0, wlth: 0, mind: 0 }, resultText: '黑市已关闭' };
  }

  const appliedDelta = { hp: 0, int: 0, wlth: 0, mind: 0 };

  if (!relicId) {
    // Safe skip: steady recovery + 1 reroll
    appliedDelta.hp = 6;
    appliedDelta.mind = 5;
    state.stats.hp = clampStatWithCap(state, 'hp', state.stats.hp + appliedDelta.hp);
    state.stats.mind = clampStatWithCap(state, 'mind', state.stats.mind + appliedDelta.mind);
    state.tactics.reroll += 1;
    state.pendingMarket = null;
    state.inDangerEdge = isDangerEdge(state);
    return {
      skipped: true,
      relic: null,
      delta: appliedDelta,
      resultText: '稳健休整跳过黑市：健康 +6 · 心态 +5 · 🎲改命 +1',
    };
  }

  const relic = content.relicsById?.get(relicId);
  if (!relic) {
    throw new Error(`Invalid relic id: ${relicId}`);
  }

  if (!state.relicIds.includes(relic.id)) {
    state.relicIds.push(relic.id);
  }

  const acq = relic.hooks?.onAcquire || {};
  const notes = [];

  if (acq.setHpMaxCap) {
    state.hpMaxCap = Math.min(state.hpMaxCap || STAT_META.hp.max, acq.setHpMaxCap);
    notes.push(`健康上限锁至 ${state.hpMaxCap}`);
  }

  if (acq.delta) {
    for (const k of STAT_KEYS) {
      if (acq.delta[k]) {
        appliedDelta[k] += acq.delta[k];
        state.stats[k] = clampStatWithCap(state, k, state.stats[k] + acq.delta[k]);
      }
    }
  }

  if (acq.tactics) {
    for (const [tk, tv] of Object.entries(acq.tactics)) {
      if (tv) {
        state.tactics[tk] = (state.tactics[tk] || 0) + tv;
        const tLabels = { allIn: '🔥梭哈', reroll: '🎲改命', shuffle: '🃏换牌' };
        notes.push(`${tLabels[tk] || tk} +${tv}`);
      }
    }
  }

  if (acq.addContract) {
    state.contracts.push(deepClone(acq.addContract));
    notes.push(`${acq.addContract.name}（${acq.addContract.turnsLeft} 幕后验收）`);
  }

  if (acq.blindBox) {
    const win = rng() < 0.5;
    if (win) {
      for (const k of STAT_KEYS) {
        appliedDelta[k] += 12;
        state.stats[k] = clampStatWithCap(state, k, state.stats[k] + 12);
      }
      state.tactics.allIn += 1;
      notes.push('🎉 盲盒爆金！全属性 +12 · 🔥梭哈 +1');
    } else {
      appliedDelta.wlth -= 14;
      appliedDelta.hp -= 8;
      state.stats.wlth = clampStatWithCap(state, 'wlth', state.stats.wlth - 14);
      state.stats.hp = clampStatWithCap(state, 'hp', state.stats.hp - 8);
      state.tactics.allIn += 2;
      state.tactics.reroll += 2;
      notes.push('💥 盲盒挨了一闷棍（资产 -14、健康 -8），但爆出 🔥梭哈 +2、🎲改命 +2！');
    }
  }

  // Ensure acquiring a contract never instantly kills on the market screen itself (floor HP >= 4, mind >= 10)
  if (state.stats.hp <= 0) state.stats.hp = 4;
  if (state.stats.mind <= 8) state.stats.mind = 10;

  if (relic.rarity === 'contract' || relic.rarity === 'cursed') {
    state.highlights.push({
      age: state.age,
      act: state.act,
      text: `黑市签下「${relic.name}」`,
    });
  }

  state.pendingMarket = null;
  state.inDangerEdge = isDangerEdge(state);

  return {
    skipped: false,
    relic,
    delta: appliedDelta,
    resultText: notes.length ? `签下「${relic.name}」：${notes.join(' · ')}` : `签下「${relic.name}」：${relic.effectDesc}`,
  };
}

export function shuffleCurrentEvent(state, content, rng = Math.random) {
  if (state.finished || !state.currentEventId) {
    return { ok: false, reason: '当前无法换牌' };
  }
  if ((state.tactics?.shuffle || 0) <= 0) {
    return { ok: false, reason: '本局换牌次数已用完' };
  }
  const relics = getRelics(state, content);
  const shuffleRelic = relics.find((r) => r.hooks?.freeShuffleBuff);
  if (!shuffleRelic && state.stats.mind <= 10) {
    return { ok: false, reason: '心态过低，无法消耗心态换牌' };
  }

  const prevId = state.currentEventId;
  const nextEv = pickNextEvent(state, content, rng, [prevId]);
  if (!nextEv) {
    return { ok: false, reason: '当前幕已无更多可换事件牌' };
  }

  state.tactics.shuffle -= 1;
  state.shuffleUsed += 1;

  let buffText = '消耗 1 点心态，已洗牌重抽本幕事件';
  if (shuffleRelic) {
    const buff = shuffleRelic.hooks.freeShuffleBuff;
    state.stats.mind = clampStatWithCap(state, 'mind', state.stats.mind + (buff.mind || 4));
    state.turnCheckBonus = (state.turnCheckBonus || 0) + (buff.checkBonus || 12);
    buffText = `触发「${shuffleRelic.name}」：免耗心态反加 ✨+${buff.mind || 4}，本幕检定 +${buff.checkBonus || 12}%！`;
  } else {
    state.stats.mind = clampStatWithCap(state, 'mind', state.stats.mind - 1);
  }

  state.currentEventId = nextEv.id;
  if (!state.seenEventIds.includes(nextEv.id)) {
    state.seenEventIds.push(nextEv.id);
  }
  state.inDangerEdge = isDangerEdge(state);

  return { ok: true, event: nextEv, buffText };
}

export function resolveChoice(state, content, choiceId, optionsOrRng = Math.random) {
  const opts = typeof optionsOrRng === 'function' ? { rng: optionsOrRng } : (optionsOrRng || {});
  const rng = opts.rng || Math.random;
  const wantAllIn = Boolean(opts.allIn);

  if (state.finished) {
    throw new Error('Cannot resolve choice on a finished run');
  }
  const event = content.eventsById.get(state.currentEventId);
  if (!event) {
    throw new Error(`Missing current event: ${state.currentEventId}`);
  }
  const choice = event.choices.find((c) => c.id === choiceId);
  if (!choice) {
    throw new Error(`Invalid choice ${choiceId} for event ${event.id}`);
  }
  if (!meetsRequirements(state, choice.req)) {
    throw new Error(`Choice ${choiceId} requirements not met`);
  }

  const preChoiceSnapshot = deepClone(state);
  const wasInDanger = isDangerEdge(state);

  const era = content.erasById.get(state.eraId);
  const talents = state.talentIds.map((id) => content.talentsById.get(id)).filter(Boolean);
  const relics = getRelics(state, content);
  const triggers = [];
  const chainPops = [];
  const pushChain = (cardId, cardType, label, statKeys = [], isNegative = false) => {
    if (!cardId || !label) return;
    chainPops.push({ cardId, cardType, label, statKeys, isNegative });
  };

  // Activate ALL-IN if requested and eligible
  const allInActive = Boolean(wantAllIn && choice.check && (state.tactics?.allIn || 0) > 0);
  if (allInActive) {
    state.tactics.allIn -= 1;
    state.allInUsed += 1;
    triggers.push({
      source: '🔥 梭哈加注 ALL-IN',
      kind: 'tactic',
      text: '正收益 ×2 · 失败惩罚 ×2！',
    });
  }

  let rollInfo = null;
  let isSuccess = true;
  let tier = 'steady'; // 'steady' | 'crit' | 'success' | 'fail' | 'busted'

  if (choice.check) {
    const calc = computeChoiceChance(state, content, choice);
    for (const b of calc.breakdown) {
      if (b.cardId && b.value !== 0) {
        pushChain(
          b.cardId,
          b.cardType,
          `${b.value > 0 ? '+' : ''}${b.value}%`,
          [choice.check.stat].filter(Boolean),
          b.value < 0
        );
      }
    }
    const roll = Math.floor(rng() * 100) + 1;

    if (roll <= calc.critThreshold) tier = 'crit';
    else if (roll <= calc.chance) tier = 'success';
    else if (roll >= calc.bustedThreshold) tier = 'busted';
    else tier = 'fail';

    let flipped = false;
    if (tier === 'fail' || tier === 'busted') {
      const schrodinger = talents.find((t) => t.hooks?.onChoiceOutcome?.failFlipChance);
      if (schrodinger && rng() < schrodinger.hooks.onChoiceOutcome.failFlipChance) {
        tier = 'success';
        flipped = true;
        triggers.push({
          source: schrodinger.name,
          kind: 'talent',
          text: '逆天改命！失败掷骰当场翻盘为成功',
        });
        pushChain(schrodinger.id, 'talent', '⚡ 逆天翻盘', [choice.check.stat].filter(Boolean), false);
      }
    }

    isSuccess = tier === 'crit' || tier === 'success';
    if (tier === 'crit') state.critCount += 1;
    if (tier === 'busted') state.bustedCount += 1;

    rollInfo = {
      roll,
      chance: calc.chance,
      critThreshold: calc.critThreshold,
      bustedThreshold: calc.bustedThreshold,
      tier,
      success: isSuccess,
      flipped,
      allIn: allInActive,
      breakdown: calc.breakdown,
    };

    if (choice.type === 'gamble' || choice.type === 'desperate') {
      state.gambleTries += 1;
      if (isSuccess) state.gambleWins += 1;
    }
  }

  // Clear one-turn shuffle check bonus after rolling
  state.turnCheckBonus = 0;

  const outcome = isSuccess ? choice.success : (choice.fail || choice.success);
  const rawDelta = { hp: 0, int: 0, wlth: 0, mind: 0, ...(outcome.delta || {}) };

  let tierFlavor = '';
  let bustedCurseTag = null;
  const immuneBustedMind = relics.some((r) => r.hooks?.immuneBustedMind);

  // Four-tier adjustments on rawDelta before multipliers
  if (tier === 'crit') {
    const extraCritMult = relics.reduce((acc, r) => acc + (r.hooks?.critExtraMult || 0), 0);
    const critFactor = 1.65 + extraCritMult;
    let hasPos = false;
    for (const k of STAT_KEYS) {
      if (rawDelta[k] > 0) {
        rawDelta[k] = Math.round(rawDelta[k] * critFactor);
        hasPos = true;
      }
    }
    if (!hasPos) {
      const bonusKey = choice.check?.stat || 'mind';
      rawDelta[bonusKey] += 6;
    }
    tierFlavor = CRIT_FLAVORS[Math.floor(rng() * CRIT_FLAVORS.length)];

    // Bonus tactical charge on gamble crit or 40% check crit
    if (choice.type === 'gamble' || choice.type === 'desperate' || rng() < 0.4) {
      if (rng() < 0.55) {
        state.tactics.allIn += 1;
        triggers.push({ source: '🔥 大成功暴击奖励', kind: 'crit', text: '收益飙升并额外爆出 +1 次 🔥梭哈加注！' });
      } else {
        state.tactics.reroll += 1;
        triggers.push({ source: '🔥 大成功暴击奖励', kind: 'crit', text: '收益飙升并额外爆出 +1 次 🎲不服改命！' });
      }
    }
  } else if (tier === 'busted') {
    let hasNeg = false;
    for (const k of STAT_KEYS) {
      if (rawDelta[k] < 0) {
        if (k === 'mind' && immuneBustedMind) continue;
        rawDelta[k] = Math.round(rawDelta[k] * 1.45);
        hasNeg = true;
      }
    }
    if (!hasNeg) {
      rawDelta.wlth -= 6;
      if (!immuneBustedMind) rawDelta.mind -= 5;
    } else if (!immuneBustedMind) {
      rawDelta.mind -= 3;
    }
    tierFlavor = BUSTED_FLAVORS[Math.floor(rng() * BUSTED_FLAVORS.length)];

    // 45% chance to inflict a fitting unowned curse tag
    if (rng() < 0.45) {
      const availCurses = CURSE_TAG_IDS.filter((cid) => !state.tags.includes(cid) && content.tagsById.has(cid));
      if (availCurses.length > 0) {
        bustedCurseTag = availCurses[Math.floor(rng() * availCurses.length)];
      }
    }
  }

  // ALL-IN doubling (positive x2, fail negative x1.8)
  if (allInActive) {
    if (isSuccess) {
      for (const k of STAT_KEYS) {
        if (rawDelta[k] > 0) rawDelta[k] = Math.round(rawDelta[k] * 2);
      }
    } else {
      for (const k of STAT_KEYS) {
        if (rawDelta[k] < 0) rawDelta[k] = Math.round(rawDelta[k] * 1.8);
      }
    }
  }

  // Relic: rel_blood_dividend (gamble or all-in win positive x1.7)
  if ((choice.type === 'gamble' || choice.type === 'desperate' || allInActive) && isSuccess) {
    for (const rel of relics) {
      if (rel.hooks?.gambleWinMult) {
        const affected = [];
        for (const k of STAT_KEYS) {
          if (rawDelta[k] > 0) {
            rawDelta[k] = Math.round(rawDelta[k] * rel.hooks.gambleWinMult);
            affected.push(k);
          }
        }
        triggers.push({
          source: rel.name,
          kind: 'relic',
          text: `高风险正收益 ×${rel.hooks.gambleWinMult}！`,
        });
        pushChain(rel.id, 'relic', `×${rel.hooks.gambleWinMult} 契约`, affected.length ? affected : ['wlth'], false);
      }
    }
  }

  // Blood contract talent double wlth on high risk win
  if ((choice.type === 'gamble' || choice.type === 'desperate') && isSuccess) {
    const blood = talents.find((t) => t.hooks?.onChoiceOutcome?.highRiskDoubleWlth);
    if (blood && rawDelta.wlth > 0) {
      const extraWlth = Math.min(24, rawDelta.wlth);
      rawDelta.wlth += extraWlth;
      rawDelta.hp -= blood.hooks.onChoiceOutcome.highRiskExtraHpCost || 4;
      triggers.push({
        source: blood.name,
        kind: 'talent',
        text: `高风险资产暴增 (+${extraWlth})，献祭健康 -${blood.hooks.onChoiceOutcome.highRiskExtraHpCost || 4}`,
      });
      pushChain(blood.id, 'talent', `💰+${extraWlth} 献祭`, ['wlth', 'hp'], false);
    }
  }

  // Black swan mitigation from talents
  if (event.blackSwan) {
    for (const tal of talents) {
      const hook = tal.hooks?.onChoiceOutcome;
      if (hook?.blackSwanMindHalve && rawDelta.mind < 0) {
        const saved = Math.ceil(Math.abs(rawDelta.mind) * 0.5);
        rawDelta.mind += saved;
        triggers.push({ source: tal.name, kind: 'talent', text: `黑天鹅心态伤害减半 (+${saved})` });
        pushChain(tal.id, 'talent', `护盾+${saved}`, ['mind'], false);
      }
      if (hook?.blackSwanWlthHalve && rawDelta.wlth < 0) {
        const saved = Math.ceil(Math.abs(rawDelta.wlth) * 0.5);
        rawDelta.wlth += saved;
        triggers.push({ source: tal.name, kind: 'talent', text: `反诈盾减免资产损失 (+${saved})` });
        pushChain(tal.id, 'talent', `反诈+${saved}`, ['wlth'], false);
      }
    }
  }

  // Era + Tag + Relic gain/loss multipliers
  const gainMult = { hp: 1, int: 1, wlth: 1, mind: 1 };
  const lossMult = { hp: 1, int: 1, wlth: 1, mind: 1 };
  if (era?.modifiers?.gainMult) {
    for (const [k, m] of Object.entries(era.modifiers.gainMult)) gainMult[k] *= m;
  }
  if (era?.modifiers?.lossMult) {
    for (const [k, m] of Object.entries(era.modifiers.lossMult)) lossMult[k] *= m;
  }
  for (const tagId of state.tags) {
    const tag = content.tagsById.get(tagId);
    if (tag?.passive?.gainMult) {
      for (const [k, m] of Object.entries(tag.passive.gainMult)) {
        gainMult[k] *= m;
        if (rawDelta[k] > 0) {
          pushChain(tag.id, tag.negative ? 'curse' : 'tag', `×${m} ${STAT_META[k].label}`, [k], false);
        }
      }
    }
    if (tag?.passive?.lossMult) {
      for (const [k, m] of Object.entries(tag.passive.lossMult)) {
        lossMult[k] *= m;
        if (rawDelta[k] < 0) {
          pushChain(tag.id, tag.negative ? 'curse' : 'tag', `损耗×${m}`, [k], m > 1);
        }
      }
    }
  }
  for (const rel of relics) {
    const h = rel.hooks || {};
    if (h.gainMultAll) {
      const posKeys = STAT_KEYS.filter((k) => rawDelta[k] > 0);
      for (const k of STAT_KEYS) gainMult[k] *= h.gainMultAll;
      if (posKeys.length > 0) pushChain(rel.id, 'relic', `×${h.gainMultAll} 火力`, posKeys, false);
    }
    if (h.lossMultAll) {
      const negKeys = STAT_KEYS.filter((k) => rawDelta[k] < 0);
      for (const k of STAT_KEYS) lossMult[k] *= h.lossMultAll;
      if (negKeys.length > 0) pushChain(rel.id, 'relic', `×${h.lossMultAll} 反噬`, negKeys, true);
    }
    if (h.mindLossMult) {
      lossMult.mind *= h.mindLossMult;
      if (rawDelta.mind < 0) pushChain(rel.id, 'relic', '心态减半', ['mind'], false);
    }
    if (h.lowHpGainMult && state.stats.hp <= h.lowHpGainMult.threshold) {
      for (const k of STAT_KEYS) gainMult[k] *= h.lowHpGainMult.mult;
      triggers.push({ source: rel.name, kind: 'relic', text: `残血超频生效：正收益 ×${h.lowHpGainMult.mult}` });
      pushChain(rel.id, 'relic', `×${h.lowHpGainMult.mult} 超频`, STAT_KEYS.filter((k) => rawDelta[k] > 0), false);
    }
    if (event.blackSwan && h.blackSwanShort) {
      for (const k of STAT_KEYS) lossMult[k] *= h.blackSwanShort.lossMult;
    }
  }

  const finalDelta = { hp: 0, int: 0, wlth: 0, mind: 0 };
  for (const k of STAT_KEYS) {
    const v = rawDelta[k] || 0;
    if (v > 0) {
      // Progressive diminishing returns + soft cap so high-risk builds can shine while steady play lands in A/B/C
      const cur = state.stats[k] ?? 50;
      const damp =
        k === 'wlth'
          ? (cur >= 92 ? 0.34 : cur >= 62 ? 0.46 : 0.62)
          : (cur >= 92 ? 0.4 : cur >= 68 ? 0.56 : 0.68);
      let scaled = Math.round(v * gainMult[k] * damp);
      if (scaled > 16) scaled = 16 + Math.round((scaled - 16) * 0.4);
      finalDelta[k] = Math.max(1, scaled);
    } else if (v < 0) {
      let loss = Math.max(1, Math.round(Math.abs(v) * lossMult[k] * 0.95));
      if (k === 'hp') loss = Math.min(16, loss);
      finalDelta[k] = -loss;
    }
  }

  // Era steady mind bonus & creator tag bonus
  if (choice.type === 'steady' && era?.modifiers?.steadyMindBonus) {
    finalDelta.mind += era.modifiers.steadyMindBonus;
  }
  if (era?.modifiers?.tagWlthBonus && finalDelta.wlth > 0 && state.tags.length > 0) {
    finalDelta.wlth += Math.min(4, state.tags.length * era.modifiers.tagWlthBonus);
  }

  // Talent onChoiceOutcome reactions
  for (const tal of talents) {
    const hook = tal.hooks?.onChoiceOutcome;
    if (!hook) continue;

    if (hook.hpLossToWlth && finalDelta.hp < 0) {
      finalDelta.wlth += hook.hpLossToWlth;
      triggers.push({ source: tal.name, kind: 'talent', text: `掉血换钱：资产 +${hook.hpLossToWlth}` });
      pushChain(tal.id, 'talent', `💰+${hook.hpLossToWlth}`, ['wlth'], false);
    }
    if (hook.steadyBonus && choice.type === 'steady') {
      for (const [k, v] of Object.entries(hook.steadyBonus)) finalDelta[k] += v;
      triggers.push({ source: tal.name, kind: 'talent', text: '稳健摸鱼生效：健康 +3 心态 +2' });
      pushChain(tal.id, 'talent', '摸鱼+3/+2', ['hp', 'mind'], false);
    }
    if (hook.gambleWinBonus && (choice.type === 'gamble' || choice.type === 'desperate') && isSuccess) {
      for (const [k, v] of Object.entries(hook.gambleWinBonus)) finalDelta[k] += v;
      triggers.push({ source: tal.name, kind: 'talent', text: '梭哈暴击：资产 +10 心态 +5' });
      pushChain(tal.id, 'talent', '+10 赌徒', ['wlth', 'mind'], false);
    }
    if (hook.failToInt && rollInfo && !isSuccess) {
      finalDelta.int += hook.failToInt;
      if (hook.failToMind) finalDelta.mind += hook.failToMind;
      triggers.push({ source: tal.name, kind: 'talent', text: `失败复盘：智识 +${hook.failToInt} 心态 +${hook.failToMind || 0}` });
      pushChain(tal.id, 'talent', `复盘+${hook.failToInt}`, ['int', 'mind'], false);
    }
    if (hook.socialDomainBonus && event.domain === 'social') {
      for (const [k, v] of Object.entries(hook.socialDomainBonus)) finalDelta[k] += v;
      triggers.push({ source: tal.name, kind: 'talent', text: '社牛加成：心态 +4 资产 +3' });
      pushChain(tal.id, 'talent', '社牛+4/+3', ['mind', 'wlth'], false);
    }
  }

  // Relic onChoiceOutcome reactions
  for (const rel of relics) {
    const h = rel.hooks || {};
    if (h.allInRefundOnWin && allInActive) {
      if (isSuccess) {
        state.tactics.allIn += 1;
        finalDelta.wlth += h.allInWinWlthBonus || 8;
        triggers.push({ source: rel.name, kind: 'relic', text: `梭哈胜出！返还 🔥梭哈 +1，资产 +${h.allInWinWlthBonus || 8}` });
        pushChain(rel.id, 'relic', `返梭哈+${h.allInWinWlthBonus || 8}`, ['wlth'], false);
      } else {
        finalDelta.hp -= h.allInFailHpPenalty || 6;
        triggers.push({ source: rel.name, kind: 'relic', text: `梭哈失手反噬：健康 -${h.allInFailHpPenalty || 6}` });
        pushChain(rel.id, 'relic', `反噬-${h.allInFailHpPenalty || 6}`, ['hp'], true);
      }
    }
    if (h.onRollFail && rollInfo && !isSuccess) {
      finalDelta.int += h.onRollFail.int || 0;
      finalDelta.wlth += h.onRollFail.wlth || 0;
      let extra = '';
      if (h.onRollFail.rerollChance && rng() < h.onRollFail.rerollChance) {
        state.tactics.reroll += 1;
        extra = '，并返还 🎲改命 +1';
      }
      triggers.push({ source: rel.name, kind: 'relic', text: `失败变现：智识 +${h.onRollFail.int} 资产 +${h.onRollFail.wlth}${extra}` });
      pushChain(rel.id, 'relic', `变现+${h.onRollFail.int}/+${h.onRollFail.wlth}`, ['int', 'wlth'], false);
    }
    if (h.lowWlthFuel && state.stats.wlth <= h.lowWlthFuel.threshold && rollInfo && isSuccess) {
      finalDelta.wlth += h.lowWlthFuel.winWlth || 13;
      finalDelta.int += h.lowWlthFuel.winInt || 4;
      triggers.push({ source: rel.name, kind: 'relic', text: `穷疯了逆袭：资产 +${h.lowWlthFuel.winWlth} 智识 +${h.lowWlthFuel.winInt}` });
      pushChain(rel.id, 'relic', `穷疯+${h.lowWlthFuel.winWlth}`, ['wlth', 'int'], false);
    }
    if (event.blackSwan && h.blackSwanShort) {
      finalDelta.wlth += h.blackSwanShort.wlth || 15;
      finalDelta.int += h.blackSwanShort.int || 5;
      triggers.push({ source: rel.name, kind: 'relic', text: `做空黑天鹅套利：损失减半，资产 +${h.blackSwanShort.wlth} 智识 +${h.blackSwanShort.int}` });
      pushChain(rel.id, 'relic', `空单+${h.blackSwanShort.wlth}`, ['wlth', 'int'], false);
    }
    if (h.perTagBigWin && (tier === 'crit' || ((choice.type === 'gamble' || choice.type === 'desperate') && isSuccess)) && state.tags.length > 0) {
      const w = Math.min(h.perTagBigWin.cap || 14, state.tags.length * h.perTagBigWin.wlth);
      const m = Math.min(7, state.tags.length * h.perTagBigWin.mind);
      finalDelta.wlth += w;
      finalDelta.mind += m;
      triggers.push({ source: rel.name, kind: 'relic', text: `词条杠杆变现：资产 +${w} 心态 +${m}` });
      pushChain(rel.id, 'relic', `斜杠+${w}`, ['wlth', 'mind'], false);
    }
    if (h.steadyTonic && choice.type === 'steady') {
      finalDelta.hp += h.steadyTonic.hp || 3;
      let extra = '';
      if (h.steadyTonic.rerollChance && rng() < h.steadyTonic.rerollChance) {
        state.tactics.reroll += 1;
        extra = ' · 🎲改命 +1';
      }
      triggers.push({ source: rel.name, kind: 'relic', text: `枸杞续命：健康 +${h.steadyTonic.hp}${extra}` });
      pushChain(rel.id, 'relic', `枸杞+${h.steadyTonic.hp}`, ['hp'], false);
    }
  }

  // Handle tags gained/removed (including busted curse tag)
  const gainedTags = [];
  const addList = [...(outcome.addTags || [])];
  if (bustedCurseTag) addList.push(bustedCurseTag);

  for (const tagId of addList) {
    if (content.tagsById.has(tagId) && !state.tags.includes(tagId)) {
      state.tags.push(tagId);
      gainedTags.push(tagId);
    }
  }
  const removedTags = [];
  if (outcome.removeTags) {
    for (const tagId of outcome.removeTags) {
      const idx = state.tags.indexOf(tagId);
      if (idx !== -1) {
        state.tags.splice(idx, 1);
        removedTags.push(tagId);
      }
    }
  }

  // Relic: rel_curse_alchemist triggers on negative tag gain
  const gainedNegTags = gainedTags.filter((id) => content.tagsById.get(id)?.negative);
  if (gainedNegTags.length > 0) {
    for (const rel of relics) {
      if (rel.hooks?.onNegativeTagGain) {
        const w = (rel.hooks.onNegativeTagGain.wlth || 16) * gainedNegTags.length;
        const m = (rel.hooks.onNegativeTagGain.mind || 6) * gainedNegTags.length;
        finalDelta.wlth += w;
        finalDelta.mind += m;
        triggers.push({ source: rel.name, kind: 'relic', text: `黑红变现：负面词条反赚资产 +${w} 心态 +${m}！` });
        pushChain(rel.id, 'relic', `黑红+${w}`, ['wlth', 'mind'], false);
      }
    }
  }

  // Talent hook: tagGainAllBonus (only positive/normal tags)
  const gainedPosTags = gainedTags.filter((id) => !content.tagsById.get(id)?.negative);
  if (gainedPosTags.length > 0) {
    for (const tal of talents) {
      const bonus = tal.hooks?.onChoiceOutcome?.tagGainAllBonus;
      if (bonus) {
        const gain = bonus * gainedPosTags.length;
        for (const k of STAT_KEYS) finalDelta[k] += gain;
        triggers.push({ source: tal.name, kind: 'talent', text: `新词条联动：全属性 +${gain}` });
        pushChain(tal.id, 'talent', `斜杠+${gain}`, [...STAT_KEYS], false);
      }
    }
  }

  // Apply choice delta
  for (const k of STAT_KEYS) {
    state.stats[k] += finalDelta[k];
  }

  // Apply per-turn passive ticks from talents, relics, tags, contracts
  const passiveDelta = { hp: 0, int: 0, wlth: 0, mind: 0 };
  for (const tal of talents) {
    const h = tal.hooks?.onTurnStart;
    if (!h) continue;
    for (const k of STAT_KEYS) {
      if (h[k]) {
        passiveDelta[k] += h[k];
        triggers.push({ source: tal.name, kind: 'talent', text: `每幕${STAT_META[k].label} +${h[k]}` });
        pushChain(tal.id, 'talent', `${STAT_META[k].icon}+${h[k]}`, [k], false);
      }
    }
    if (h.compoundWlthPct && state.stats.wlth > 10) {
      const gain = clamp(Math.floor(state.stats.wlth * h.compoundWlthPct), 1, h.compoundCap || 8);
      passiveDelta.wlth += gain;
      triggers.push({ source: tal.name, kind: 'talent', text: `复利滚雪球：资产 +${gain}` });
      pushChain(tal.id, 'talent', `复利+${gain}`, ['wlth'], false);
    }
    if (h.lowHpIntBonus && state.stats.hp < 50) {
      passiveDelta.int += h.lowHpIntBonus;
      triggers.push({ source: tal.name, kind: 'talent', text: `残血超频：智识 +${h.lowHpIntBonus}` });
      pushChain(tal.id, 'talent', `超频+${h.lowHpIntBonus}`, ['int'], false);
    }
    if (h.perTagRandomCap && state.tags.length > 0) {
      const gain = Math.min(h.perTagRandomCap, state.tags.length);
      const rk = STAT_KEYS[Math.floor(rng() * STAT_KEYS.length)];
      passiveDelta[rk] += gain;
      triggers.push({ source: tal.name, kind: 'talent', text: `词条藏品联动：${STAT_META[rk].label} +${gain}` });
      pushChain(tal.id, 'talent', `斜杠+${gain}`, [rk], false);
    }
    if (h.intSnowballThreshold && state.stats.int >= h.intSnowballThreshold) {
      passiveDelta.int += h.intSnowballInt || 3;
      passiveDelta.wlth += h.intSnowballWlth || 2;
      triggers.push({ source: tal.name, kind: 'talent', text: `心流滚雪球：智识 +${h.intSnowballInt || 3} 资产 +${h.intSnowballWlth || 2}` });
      pushChain(tal.id, 'talent', `心流+${h.intSnowballInt || 3}`, ['int', 'wlth'], false);
    }
    if (h.socialLuckyChance && rng() < h.socialLuckyChance) {
      const rk = rng() < 0.5 ? 'wlth' : 'mind';
      const g = h.socialLuckyGain || 5;
      passiveDelta[rk] += g;
      triggers.push({ source: tal.name, kind: 'talent', text: `贵人搭线：${STAT_META[rk].label} +${g}` });
      pushChain(tal.id, 'talent', `贵人+${g}`, [rk], false);
    }
    if (h.lowMindBounceThreshold && state.stats.mind < h.lowMindBounceThreshold && state.stats.mind > 0) {
      const g = h.lowMindBounceGain || 12;
      passiveDelta.mind += g;
      triggers.push({ source: tal.name, kind: 'talent', text: `自我和解触发：心态回弹 +${g}` });
      pushChain(tal.id, 'talent', `和解+${g}`, ['mind'], false);
    }
  }

  for (const rel of relics) {
    const h = rel.hooks || {};
    if (h.onTurnStart) {
      for (const k of STAT_KEYS) {
        if (h.onTurnStart[k]) passiveDelta[k] += h.onTurnStart[k];
      }
      triggers.push({ source: rel.name, kind: 'relic', text: '每幕芯片超频：智识 +3 资产 +3 健康 -3' });
      pushChain(rel.id, 'relic', '超频+3/+3', ['int', 'wlth', 'hp'], false);
    }
    if (h.compoundWlthPct && state.stats.wlth > 10) {
      const gain = clamp(Math.floor(state.stats.wlth * h.compoundWlthPct), 1, h.compoundCap || 11);
      passiveDelta.wlth += gain;
      triggers.push({ source: rel.name, kind: 'relic', text: `离岸复利生息：资产 +${gain}` });
      pushChain(rel.id, 'relic', `生息+${gain}`, ['wlth'], false);
    }
  }

  // Contract countdowns (e.g., rel_leverage_bet)
  if (state.contracts && state.contracts.length > 0) {
    const remaining = [];
    for (const ctr of state.contracts) {
      ctr.turnsLeft -= 1;
      if (ctr.turnsLeft <= 0) {
        const curWlth = state.stats.wlth + passiveDelta.wlth;
        if (curWlth >= ctr.targetWlth) {
          for (const [k, v] of Object.entries(ctr.passDelta || {})) passiveDelta[k] += v;
          triggers.push({
            source: `📜 ${ctr.name}通过！`,
            kind: 'relic',
            text: `资产达标（≥${ctr.targetWlth}），对赌免还并额外奖励！`,
          });
          pushChain('rel_leverage_bet', 'relic', '✓ 对赌通关', ['wlth', 'mind'], false);
        } else {
          for (const [k, v] of Object.entries(ctr.failDelta || {})) passiveDelta[k] += v;
          if (ctr.failTag && !state.tags.includes(ctr.failTag) && content.tagsById.has(ctr.failTag)) {
            state.tags.push(ctr.failTag);
            gainedTags.push(ctr.failTag);
          }
          triggers.push({
            source: `💀 ${ctr.name}违约！`,
            kind: 'busted',
            text: `到期资产不足 ${ctr.targetWlth}，触发强制罚没并背上债务诅咒！`,
          });
          pushChain('rel_leverage_bet', 'relic', '💀 对赌违约', ['wlth', 'mind'], true);
        }
      } else {
        remaining.push(ctr);
      }
    }
    state.contracts = remaining;
  }

  // Tag passive turnDelta (positive capped at +3, negative capped at -3 so curses sting without instant death)
  const tagPosSum = { hp: 0, int: 0, wlth: 0, mind: 0 };
  const tagNegSum = { hp: 0, int: 0, wlth: 0, mind: 0 };
  for (const tagId of state.tags) {
    const tag = content.tagsById.get(tagId);
    if (tag?.passive?.turnDelta) {
      const parts = [];
      const affected = [];
      let isNeg = Boolean(tag.negative);
      for (const [k, v] of Object.entries(tag.passive.turnDelta)) {
        if (v > 0) {
          tagPosSum[k] += v;
          parts.push(`${STAT_META[k].icon}+${v}`);
          affected.push(k);
        } else if (v < 0) {
          tagNegSum[k] += v;
          parts.push(`${STAT_META[k].icon}${v}`);
          affected.push(k);
          isNeg = true;
        }
      }
      if (parts.length > 0) {
        pushChain(tag.id, tag.negative ? 'curse' : 'tag', parts.slice(0, 2).join(' '), affected, isNeg);
      }
    }
  }
  for (const k of STAT_KEYS) {
    passiveDelta[k] += Math.min(3, tagPosSum[k]) + Math.max(-3, tagNegSum[k]);
  }

  // Apply realistic act life friction
  const friction = ACT_FRICTION[state.act] || ACT_FRICTION[1];
  for (const k of STAT_KEYS) {
    if (friction[k]) {
      passiveDelta[k] += friction[k];
    }
  }

  // Merge passive delta into total display delta & apply
  const totalDelta = { hp: 0, int: 0, wlth: 0, mind: 0 };
  for (const k of STAT_KEYS) {
    state.stats[k] += passiveDelta[k];
    // Protect Act 1 from unfair early death
    if (state.act === 1 && (k === 'hp' || k === 'mind')) {
      state.stats[k] = Math.max(12, state.stats[k]);
    }
    state.stats[k] = clampStatWithCap(state, k, state.stats[k]);
    totalDelta[k] = finalDelta[k] + passiveDelta[k];
  }

  if (state.stats.wlth < 8) state.hadLowWlth = true;
  if (event.chainStep && event.chainStep > 1) state.chainPayoffs += 1;

  state.completedEvents.push(event.id);
  state.lastWasBlackSwan = Boolean(event.blackSwan);

  if (outcome.logTag) {
    state.highlights.push({ age: state.age, act: state.act, text: outcome.logTag });
  }

  const outcomeTextCombined = tierFlavor ? `${outcome.text} ${tierFlavor}` : outcome.text;

  // Deduplicate chainPops per cardId while keeping priority order (curse > relic > talent > tag > era)
  const dedupedChainMap = new Map();
  for (const cp of chainPops) {
    if (!dedupedChainMap.has(cp.cardId)) {
      dedupedChainMap.set(cp.cardId, { ...cp, statKeys: [...new Set(cp.statKeys)] });
    } else {
      const prev = dedupedChainMap.get(cp.cardId);
      if (prev.label !== cp.label && !prev.label.includes(cp.label)) {
        prev.label = `${prev.label} ${cp.label}`;
      }
      prev.statKeys = [...new Set([...prev.statKeys, ...cp.statKeys])];
      prev.isNegative = prev.isNegative && cp.isNegative;
    }
  }
  const typeOrder = { curse: 0, relic: 1, talent: 2, tag: 3, era: 4 };
  const finalChainPops = [...dedupedChainMap.values()]
    .sort((a, b) => (typeOrder[a.cardType] ?? 9) - (typeOrder[b.cardType] ?? 9))
    .slice(0, 7);
  const triggeredCardIds = [...dedupedChainMap.keys()];

  const chronicleEntry = {
    turn: state.turn,
    act: state.act,
    age: state.age,
    eventId: event.id,
    eventTitle: event.title,
    blackSwan: Boolean(event.blackSwan),
    chainStep: event.chainStep || 0,
    choiceLabel: choice.label,
    choiceType: choice.type,
    rollInfo,
    outcomeText: outcomeTextCombined,
    delta: totalDelta,
    gainedTags,
    removedTags,
    triggers,
    chainPops: finalChainPops,
    triggeredCardIds,
    frictionLabel: friction.label || '',
  };
  state.chronicle.push(chronicleEntry);

  // Check early collapse
  let earlyReason = null;
  if (state.act >= 2 && state.stats.hp <= 0) earlyReason = 'hp';
  else if (state.act >= 2 && state.stats.mind <= 8) earlyReason = 'mind';
  else if (state.act >= 3 && state.stats.wlth <= -12) earlyReason = 'wlth';

  const prevAct = state.act;
  let actChanged = false;

  if (earlyReason) {
    state.finished = true;
    state.earlyReason = earlyReason;
    finalizeRun(state, content);
  } else {
    const maxTurns = state.turn === 17 && state.stats.hp >= 68 ? 18 : Math.max(17, state.turn >= 18 ? 18 : 17);
    if (state.turn >= maxTurns) {
      state.finished = true;
      finalizeRun(state, content);
    } else {
      const nextSlot = TURN_SCHEDULE[state.turn];
      state.turn = nextSlot.turn;
      state.act = nextSlot.act;
      state.age = nextSlot.age;
      state.rerolledThisTurn = false;
      actChanged = state.act !== prevAct;

      if (actChanged && content.relics && content.relics.length > 0) {
        const offers = drawMarketRelics(state, content, 3, rng);
        if (offers.length > 0) {
          state.pendingMarket = {
            fromAct: prevAct,
            toAct: state.act,
            offers: offers.map((r) => r.id),
          };
        }
      }

      const nextEv = pickNextEvent(state, content, rng);
      if (!nextEv) {
        state.finished = true;
        finalizeRun(state, content);
      } else {
        state.currentEventId = nextEv.id;
        state.seenEventIds.push(nextEv.id);
      }
    }
  }

  const nowInDanger = isDangerEdge(state);
  state.inDangerEdge = nowInDanger;
  const enteredDanger = !wasInDanger && nowInDanger;

  const canReroll = Boolean(
    rollInfo &&
      !isSuccess &&
      !preChoiceSnapshot.rerolledThisTurn &&
      (preChoiceSnapshot.tactics?.reroll || 0) > 0 &&
      preChoiceSnapshot.stats.mind > 9
  );

  return {
    entry: chronicleEntry,
    actChanged,
    newAct: actChanged ? ACTS[state.act - 1] : null,
    finished: state.finished,
    canReroll,
    preChoiceSnapshot,
    choiceId,
    allInActive,
    pendingMarket: state.pendingMarket,
    enteredDanger,
  };
}

export function rerollChoice(preChoiceSnapshot, content, choiceId, { allIn = false, rng = Math.random } = {}) {
  const restored = deepClone(preChoiceSnapshot);
  if ((restored.tactics?.reroll || 0) <= 0) {
    throw new Error('No reroll charges left');
  }
  if (restored.rerolledThisTurn) {
    throw new Error('Already rerolled this turn');
  }
  restored.tactics.reroll -= 1;
  restored.rerollUsed = (restored.rerollUsed || 0) + 1;
  restored.rerolledThisTurn = true;
  restored.stats.mind = clampStatWithCap(restored, 'mind', restored.stats.mind - 1);

  const resolution = resolveChoice(restored, content, choiceId, { allIn, rng });
  resolution.entry.triggers.unshift({
    source: '🎲 不服改命重掷',
    kind: 'tactic',
    text: '消耗 1 点心态与 1 次改命，重新掷骰逆天改命！',
  });
  resolution.canReroll = false; // Max 1 reroll per turn
  return { state: restored, resolution };
}

export function matchCondition(state, cond) {
  if (!cond) return false;
  if (cond.fallback) return true;
  if (cond.earlyReason) return state.earlyReason === cond.earlyReason;
  if (state.earlyReason) return false;

  if (cond.anyOf) {
    return cond.anyOf.some((sub) => matchCondition(state, sub));
  }
  if (cond.reqTagsAll) {
    for (const t of cond.reqTagsAll) {
      if (!state.tags.includes(t)) return false;
    }
  }
  if (cond.reqTagsAny) {
    if (!cond.reqTagsAny.some((t) => state.tags.includes(t))) return false;
  }
  if (cond.minStats) {
    for (const [k, v] of Object.entries(cond.minStats)) {
      if ((state.stats[k] ?? 0) < v) return false;
    }
  }
  if (cond.maxStats) {
    for (const [k, v] of Object.entries(cond.maxStats)) {
      if ((state.stats[k] ?? 0) > v) return false;
    }
  }
  if (cond.minAge && state.age < cond.minAge) return false;
  if (cond.minGambleWins && state.gambleWins < cond.minGambleWins) return false;
  if (cond.minTagCount && state.tags.length < cond.minTagCount) return false;
  if (cond.hadLowWlth && !state.hadLowWlth) return false;
  return true;
}

export function evaluateEnding(state, content) {
  const sorted = [...content.endings].sort((a, b) => (b.priority || 0) - (a.priority || 0));
  for (const ending of sorted) {
    if (matchCondition(state, ending.condition)) {
      return ending;
    }
  }
  return sorted[sorted.length - 1];
}

export function computeScoreAndGrade(state, ending, content = null) {
  const statSum =
    Math.max(0, state.stats.hp) +
    Math.max(0, state.stats.int) +
    Math.max(0, state.stats.wlth) +
    Math.max(0, state.stats.mind);
  const ageBonus = state.age * 1.4;
  const posTagsCount = content
    ? state.tags.filter((id) => !content.tagsById.get(id)?.negative).length
    : state.tags.length;
  const tagBonus = posTagsCount * 10;
  const chainBonus = state.chainPayoffs * 16;
  const boldBonus = (state.critCount || 0) * 12 + (state.gambleWins || 0) * 10 + (state.allInUsed || 0) * 8;
  const relicBonus = content
    ? getRelics(state, content).reduce((sum, r) => sum + (r.hooks?.scoreBonus || 0), 0)
    : 0;
  const hiddenBonus = ending.hidden ? 60 : 0;
  const collapsePenalty = state.earlyReason ? -140 : 0;

  const score = Math.max(
    20,
    Math.round(statSum + ageBonus + tagBonus + chainBonus + boldBonus + relicBonus + hiddenBonus + collapsePenalty)
  );

  let grade = ending.gradeBase || 'C';
  if (!state.earlyReason) {
    // Tuned thresholds: S+ ~8-18%, S ~15-25%, A/B bulk, C/D ~20-35%
    if (score >= 930 || (ending.hidden && score >= 885)) grade = 'S+';
    else if (score >= 795) grade = 'S';
    else if (score >= 680) grade = 'A';
    else if (score >= 585) grade = 'B';
    else grade = 'C';
  } else {
    grade = 'D';
  }
  return { score, grade };
}

function finalizeRun(state, content) {
  const ending = evaluateEnding(state, content);
  state.endingId = ending.id;
  const { score, grade } = computeScoreAndGrade(state, ending, content);
  state.score = score;
  state.grade = grade;
}
