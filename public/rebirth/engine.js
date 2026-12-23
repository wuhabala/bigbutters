// public/rebirth/engine.js
// Pure ES module game engine (zero DOM dependency; shared by browser UI and Node verification script)

export const ACTS = [
  {
    num: 1,
    id: 'act1',
    roman: 'ACT I',
    name: '启蒙画布',
    ageRange: '0–17 岁',
    tagline: '生帆布上的第一笔蜡笔涂鸦',
    crossedOut: '标准答案',
  },
  {
    num: 2,
    id: 'act2',
    roman: 'ACT II',
    name: '野蛮生长',
    ageRange: '18–29 岁',
    tagline: '炽热铬黄里的冲撞与野心',
    crossedOut: '按部就班',
  },
  {
    num: 3,
    id: 'act3',
    roman: 'ACT III',
    name: '深水孤勇',
    ageRange: '30–47 岁',
    tagline: 'SAMO 午夜黑里的硬扛与分岔',
    crossedOut: '稳定体面',
  },
  {
    num: 4,
    id: 'act4',
    roman: 'ACT IV',
    name: '沉潜回响',
    ageRange: '48–64 岁',
    tagline: '氧化铜青里的松弛与伏笔回收',
    crossedOut: '内耗竞赛',
  },
  {
    num: 5,
    id: 'act5',
    roman: 'ACT V',
    name: '归档加冕',
    ageRange: '65+ 岁',
    tagline: '烟灰石膏前的落款与加冕',
    crossedOut: 'ORDINARY',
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

export function indexContent(raw) {
  const erasById = new Map(raw.eras.map((e) => [e.id, e]));
  const tagsById = new Map(raw.tags.map((t) => [t.id, t]));
  const talentsById = new Map(raw.talents.map((t) => [t.id, t]));
  const eventsById = new Map(raw.events.map((e) => [e.id, e]));
  const endingsById = new Map(raw.endings.map((e) => [e.id, e]));
  return {
    ...raw,
    erasById,
    tagsById,
    talentsById,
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

export const ACT_FRICTION = {
  1: { hp: 0, int: 0, wlth: 0, mind: 0, label: '' },
  2: { hp: -2, int: 0, wlth: -4, mind: -4, label: '租房与初入社会磨损' },
  3: { hp: -4, int: 0, wlth: -6, mind: -6, label: '中年房贷与精力折旧' },
  4: { hp: -4, int: 0, wlth: -4, mind: -3, label: '岁月代谢与家庭开销' },
  5: { hp: -5, int: 0, wlth: -3, mind: -2, label: '晚年自然衰老' },
};

export function createRunState(content, { eraId, talentIds = [], rng = Math.random } = {}) {
  const era = (eraId && content.erasById.get(eraId)) || drawRandomEra(content, rng);
  const talents = talentIds.map((id) => content.talentsById.get(id)).filter(Boolean);

  const stats = { hp: 50, int: 42, wlth: 30, mind: 44 };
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
    chainPayoffs: 0,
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

export function pickNextEvent(state, content, rng = Math.random) {
  const era = content.erasById.get(state.eraId);
  const act = state.act;
  const unseen = content.events.filter((ev) => !state.seenEventIds.includes(ev.id));

  // 1. Check eligible chain continuations for this act (chainStep > 1)
  const chainFollowups = unseen.filter(
    (ev) => !ev.blackSwan && ev.act === act && ev.chainStep && ev.chainStep > 1 && meetsRequirements(state, ev.req)
  );
  if (chainFollowups.length > 0 && rng() < 0.78) {
    return weightedPick(chainFollowups, era, rng);
  }

  // 2. Check Black Swan trigger in adult acts (2..4, small chance in 5)
  const bsRate = act === 1 ? 0 : act === 5 ? 0.08 : (era?.modifiers?.blackSwanRate ?? 0.17);
  if (!state.lastWasBlackSwan && rng() < bsRate) {
    const eligibleBs = unseen.filter(
      (ev) => ev.blackSwan && Array.isArray(ev.acts) && ev.acts.includes(act) && meetsRequirements(state, ev.req)
    );
    if (eligibleBs.length > 0) {
      return weightedPick(eligibleBs, era, rng);
    }
  }

  // 3. Regular act pool (including chainStep === 1 starts and any unpicked followups)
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
  if (!choice.check) return { chance: 100, breakdown: [] };
  const era = content.erasById.get(state.eraId);
  const talents = state.talentIds.map((id) => content.talentsById.get(id)).filter(Boolean);
  const tags = state.tags.map((id) => content.tagsById.get(id)).filter(Boolean);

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
    breakdown.push({ label: `时代「${era.name}」`, value: eraBonus });
  }

  // Talent modifiers
  for (const tal of talents) {
    const cb = tal.hooks?.checkBonus;
    if (!cb) continue;
    let b = 0;
    if (cb.all) b += cb.all;
    if (cb.stat?.[stat]) b += cb.stat[stat];
    if (domain && cb.domain?.[domain]) b += cb.domain[domain];
    if (choice.type === 'gamble' && cb.gamble) b += cb.gamble;
    if (cb.hpBelow45 && state.stats.hp < 45) b += cb.hpBelow45;
    if (cb.minTags3 && state.tags.length >= 3) b += cb.minTags3;
    if (b !== 0) {
      total += b;
      breakdown.push({ label: `天赋「${tal.name}」`, value: b });
    }
  }

  // Tag passive modifiers
  for (const tag of tags) {
    const p = tag.passive;
    if (!p) continue;
    let b = 0;
    if (p.checkBonusAll) b += p.checkBonusAll;
    if (p.checkBonusStat?.[stat]) b += p.checkBonusStat[stat];
    if (domain && p.checkBonusDomain?.[domain]) b += p.checkBonusDomain[domain];
    if (choice.type === 'gamble' && p.checkBonusGamble) b += p.checkBonusGamble;
    if (b !== 0) {
      total += b;
      breakdown.push({ label: tag.label, value: b });
    }
  }

  return {
    chance: clamp(Math.round(total), 8, 95),
    breakdown,
  };
}

export function getAvailableChoices(state, event) {
  return event.choices.map((ch) => ({
    choice: ch,
    unlocked: meetsRequirements(state, ch.req),
  }));
}

export function resolveChoice(state, content, choiceId, rng = Math.random) {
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

  const era = content.erasById.get(state.eraId);
  const talents = state.talentIds.map((id) => content.talentsById.get(id)).filter(Boolean);
  const triggers = [];

  let rollInfo = null;
  let isSuccess = true;
  if (choice.check) {
    const calc = computeChoiceChance(state, content, choice);
    const roll = Math.floor(rng() * 100) + 1;
    isSuccess = roll <= calc.chance;
    let flipped = false;

    if (!isSuccess) {
      const schrodinger = talents.find((t) => t.hooks?.onChoiceOutcome?.failFlipChance);
      if (schrodinger && rng() < schrodinger.hooks.onChoiceOutcome.failFlipChance) {
        isSuccess = true;
        flipped = true;
        triggers.push({
          source: schrodinger.name,
          kind: 'talent',
          text: '逆天改命！失败掷骰当场翻盘为成功',
        });
      }
    }

    rollInfo = {
      roll,
      chance: calc.chance,
      success: isSuccess,
      flipped,
      breakdown: calc.breakdown,
    };

    if (choice.type === 'gamble') {
      state.gambleTries += 1;
      if (isSuccess) state.gambleWins += 1;
    }
  }

  const outcome = isSuccess ? choice.success : (choice.fail || choice.success);
  const rawDelta = { hp: 0, int: 0, wlth: 0, mind: 0, ...(outcome.delta || {}) };

  // Blood contract double wlth on high risk win
  if (choice.type === 'gamble' && isSuccess) {
    const blood = talents.find((t) => t.hooks?.onChoiceOutcome?.highRiskDoubleWlth);
    if (blood && rawDelta.wlth > 0) {
      const extraWlth = rawDelta.wlth;
      rawDelta.wlth += extraWlth;
      rawDelta.hp -= blood.hooks.onChoiceOutcome.highRiskExtraHpCost || 4;
      triggers.push({
        source: blood.name,
        kind: 'talent',
        text: `高风险资产翻倍 (+${extraWlth})，献祭健康 -${blood.hooks.onChoiceOutcome.highRiskExtraHpCost || 4}`,
      });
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
      }
      if (hook?.blackSwanWlthHalve && rawDelta.wlth < 0) {
        const saved = Math.ceil(Math.abs(rawDelta.wlth) * 0.5);
        rawDelta.wlth += saved;
        triggers.push({ source: tal.name, kind: 'talent', text: `反诈盾减免资产损失 (+${saved})` });
      }
    }
  }

  // Era + Tag gain/loss multipliers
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
      for (const [k, m] of Object.entries(tag.passive.gainMult)) gainMult[k] *= m;
    }
    if (tag?.passive?.lossMult) {
      for (const [k, m] of Object.entries(tag.passive.lossMult)) lossMult[k] *= m;
    }
  }

  const finalDelta = { hp: 0, int: 0, wlth: 0, mind: 0 };
  for (const k of STAT_KEYS) {
    const v = rawDelta[k] || 0;
    if (v > 0) {
      // Gentle pacing + diminishing returns above 80 so peak builds require real commitment
      const cur = state.stats[k] ?? 50;
      const damp = cur >= 95 ? 0.65 : cur >= 78 ? 0.8 : 0.85;
      finalDelta[k] = Math.max(1, Math.round(v * gainMult[k] * damp));
    } else if (v < 0) {
      finalDelta[k] = -Math.max(1, Math.round(Math.abs(v) * lossMult[k] * 1.15));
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
    }
    if (hook.steadyBonus && choice.type === 'steady') {
      for (const [k, v] of Object.entries(hook.steadyBonus)) finalDelta[k] += v;
      triggers.push({ source: tal.name, kind: 'talent', text: '稳健摸鱼生效：健康 +3 心态 +2' });
    }
    if (hook.gambleWinBonus && choice.type === 'gamble' && isSuccess) {
      for (const [k, v] of Object.entries(hook.gambleWinBonus)) finalDelta[k] += v;
      triggers.push({ source: tal.name, kind: 'talent', text: '梭哈暴击：资产 +10 心态 +5' });
    }
    if (hook.failToInt && rollInfo && !isSuccess) {
      finalDelta.int += hook.failToInt;
      if (hook.failToMind) finalDelta.mind += hook.failToMind;
      triggers.push({ source: tal.name, kind: 'talent', text: `失败复盘：智识 +${hook.failToInt} 心态 +${hook.failToMind || 0}` });
    }
    if (hook.socialDomainBonus && event.domain === 'social') {
      for (const [k, v] of Object.entries(hook.socialDomainBonus)) finalDelta[k] += v;
      triggers.push({ source: tal.name, kind: 'talent', text: '社牛加成：心态 +4 资产 +3' });
    }
  }

  // Handle tags gained/removed
  const gainedTags = [];
  if (outcome.addTags) {
    for (const tagId of outcome.addTags) {
      if (content.tagsById.has(tagId) && !state.tags.includes(tagId)) {
        state.tags.push(tagId);
        gainedTags.push(tagId);
      }
    }
  }
  if (outcome.removeTags) {
    for (const tagId of outcome.removeTags) {
      const idx = state.tags.indexOf(tagId);
      if (idx !== -1) state.tags.splice(idx, 1);
    }
  }

  // Talent hook: tagGainAllBonus
  if (gainedTags.length > 0) {
    for (const tal of talents) {
      const bonus = tal.hooks?.onChoiceOutcome?.tagGainAllBonus;
      if (bonus) {
        const gain = bonus * gainedTags.length;
        for (const k of STAT_KEYS) finalDelta[k] += gain;
        triggers.push({ source: tal.name, kind: 'talent', text: `新词条联动：全属性 +${gain}` });
      }
    }
  }

  // Apply choice delta
  for (const k of STAT_KEYS) {
    state.stats[k] += finalDelta[k];
  }

  // Apply per-turn passive ticks from talents and tags (after choice)
  const passiveDelta = { hp: 0, int: 0, wlth: 0, mind: 0 };
  for (const tal of talents) {
    const h = tal.hooks?.onTurnStart;
    if (!h) continue;
    for (const k of STAT_KEYS) {
      if (h[k]) {
        passiveDelta[k] += h[k];
        triggers.push({ source: tal.name, kind: 'talent', text: `每幕${STAT_META[k].label} +${h[k]}` });
      }
    }
    if (h.compoundWlthPct && state.stats.wlth > 10) {
      const gain = clamp(Math.floor(state.stats.wlth * h.compoundWlthPct), 1, h.compoundCap || 8);
      passiveDelta.wlth += gain;
      triggers.push({ source: tal.name, kind: 'talent', text: `复利滚雪球：资产 +${gain}` });
    }
    if (h.lowHpIntBonus && state.stats.hp < 50) {
      passiveDelta.int += h.lowHpIntBonus;
      triggers.push({ source: tal.name, kind: 'talent', text: `残血超频：智识 +${h.lowHpIntBonus}` });
    }
    if (h.perTagRandomCap && state.tags.length > 0) {
      const gain = Math.min(h.perTagRandomCap, state.tags.length);
      const rk = STAT_KEYS[Math.floor(rng() * STAT_KEYS.length)];
      passiveDelta[rk] += gain;
      triggers.push({ source: tal.name, kind: 'talent', text: `词条藏品联动：${STAT_META[rk].label} +${gain}` });
    }
    if (h.intSnowballThreshold && state.stats.int >= h.intSnowballThreshold) {
      passiveDelta.int += h.intSnowballInt || 3;
      passiveDelta.wlth += h.intSnowballWlth || 2;
      triggers.push({ source: tal.name, kind: 'talent', text: `心流滚雪球：智识 +${h.intSnowballInt || 3} 资产 +${h.intSnowballWlth || 2}` });
    }
    if (h.socialLuckyChance && rng() < h.socialLuckyChance) {
      const rk = rng() < 0.5 ? 'wlth' : 'mind';
      const g = h.socialLuckyGain || 5;
      passiveDelta[rk] += g;
      triggers.push({ source: tal.name, kind: 'talent', text: `贵人搭线：${STAT_META[rk].label} +${g}` });
    }
    if (h.lowMindBounceThreshold && state.stats.mind < h.lowMindBounceThreshold && state.stats.mind > 0) {
      const g = h.lowMindBounceGain || 12;
      passiveDelta.mind += g;
      triggers.push({ source: tal.name, kind: 'talent', text: `自我和解触发：心态回弹 +${g}` });
    }
  }

  const tagPassiveSum = { hp: 0, int: 0, wlth: 0, mind: 0 };
  for (const tagId of state.tags) {
    const tag = content.tagsById.get(tagId);
    if (tag?.passive?.turnDelta) {
      for (const [k, v] of Object.entries(tag.passive.turnDelta)) {
        tagPassiveSum[k] += v;
      }
    }
  }
  for (const k of STAT_KEYS) {
    // Cap stacked tag passive regen so builds stay strategic instead of runaway
    passiveDelta[k] += Math.min(3, tagPassiveSum[k]);
  }

  // Apply realistic act life friction (rent, mortgage, aging)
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
    state.stats[k] = clamp(Math.round(state.stats[k]), STAT_META[k].min, STAT_META[k].max);
    totalDelta[k] = finalDelta[k] + passiveDelta[k];
  }

  if (state.stats.wlth < 15) state.hadLowWlth = true;
  if (event.chainStep && event.chainStep > 1) state.chainPayoffs += 1;

  state.completedEvents.push(event.id);
  state.lastWasBlackSwan = Boolean(event.blackSwan);

  if (outcome.logTag) {
    state.highlights.push({ age: state.age, act: state.act, text: outcome.logTag });
  }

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
    outcomeText: outcome.text,
    delta: totalDelta,
    gainedTags,
    triggers,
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
    // Determine max turns: 17 normally, 18 if HP >= 68 at end of turn 17
    const maxTurns = state.turn === 17 && state.stats.hp >= 68 ? 18 : Math.max(17, state.turn >= 18 ? 18 : 17);
    if (state.turn >= maxTurns) {
      state.finished = true;
      finalizeRun(state, content);
    } else {
      const nextSlot = TURN_SCHEDULE[state.turn]; // 0-indexed next turn
      state.turn = nextSlot.turn;
      state.act = nextSlot.act;
      state.age = nextSlot.age;
      actChanged = state.act !== prevAct;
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

  return {
    entry: chronicleEntry,
    actChanged,
    newAct: actChanged ? ACTS[state.act - 1] : null,
    finished: state.finished,
  };
}

export function matchCondition(state, cond) {
  if (!cond) return false;
  if (cond.fallback) return true;
  if (cond.earlyReason) return state.earlyReason === cond.earlyReason;
  // Normal endings require not collapsing early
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

export function computeScoreAndGrade(state, ending) {
  const statSum = Math.max(0, state.stats.hp) + Math.max(0, state.stats.int) + Math.max(0, state.stats.wlth) + Math.max(0, state.stats.mind);
  const ageBonus = state.age * 1.6;
  const tagBonus = state.tags.length * 12;
  const chainBonus = state.chainPayoffs * 18;
  const hiddenBonus = ending.hidden ? 70 : 0;
  const collapsePenalty = state.earlyReason ? -120 : 0;

  const score = Math.max(20, Math.round(statSum + ageBonus + tagBonus + chainBonus + hiddenBonus + collapsePenalty));

  let grade = ending.gradeBase || 'C';
  if (!state.earlyReason) {
    if (ending.hidden || score >= 675) grade = 'S+';
    else if (score >= 595) grade = 'S';
    else if (score >= 520) grade = 'A';
    else if (score >= 445) grade = 'B';
    else grade = 'C';
  } else {
    grade = 'D';
  }
  return { score, grade };
}

function finalizeRun(state, content) {
  const ending = evaluateEnding(state, content);
  state.endingId = ending.id;
  const { score, grade } = computeScoreAndGrade(state, ending);
  state.score = score;
  state.grade = grade;
}
