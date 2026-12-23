#!/usr/bin/env node
// scripts/verify-rebirth.mjs
// Structural content verification + 1000-run Monte Carlo simulation (random + archetype strategies)

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  createRng,
  indexContent,
  drawRandomEra,
  drawStartingTalents,
  createRunState,
  getAvailableChoices,
  resolveChoice,
} from '../public/rebirth/engine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../public/rebirth/data');

async function loadJson(file) {
  const raw = await fs.readFile(path.join(DATA_DIR, file), 'utf8');
  return JSON.parse(raw);
}

async function loadAllContent() {
  const [eras, tags, talents, endings, a1, a2, a3, a4, a5, bs] = await Promise.all([
    loadJson('eras.json'),
    loadJson('tags.json'),
    loadJson('talents.json'),
    loadJson('endings.json'),
    loadJson('events-act1.json'),
    loadJson('events-act2.json'),
    loadJson('events-act3.json'),
    loadJson('events-act4.json'),
    loadJson('events-act5.json'),
    loadJson('events-blackswan.json'),
  ]);
  const events = [...a1, ...a2, ...a3, ...a4, ...a5, ...bs];
  return indexContent({ eras, tags, talents, endings, events });
}

function validateContent(content) {
  const errors = [];
  const checkUniqueIds = (list, label) => {
    const seen = new Set();
    for (const item of list) {
      if (!item.id) errors.push(`${label} item missing id`);
      if (seen.has(item.id)) errors.push(`Duplicate ${label} id: ${item.id}`);
      seen.add(item.id);
    }
  };

  checkUniqueIds(content.eras, 'era');
  checkUniqueIds(content.tags, 'tag');
  checkUniqueIds(content.talents, 'talent');
  checkUniqueIds(content.events, 'event');
  checkUniqueIds(content.endings, 'ending');

  // Minimum volume requirements
  if (content.talents.length < 32) errors.push(`Talents count ${content.talents.length} < 32`);
  if (content.eras.length < 5) errors.push(`Eras count ${content.eras.length} < 5`);
  if (content.events.length < 100) errors.push(`Events count ${content.events.length} < 100`);
  if (content.endings.length < 20) errors.push(`Endings count ${content.endings.length} < 20`);

  const hiddenEndings = content.endings.filter((e) => e.hidden);
  if (hiddenEndings.length < 3) errors.push(`Hidden endings count ${hiddenEndings.length} < 3`);

  const checkTagRef = (tagId, where) => {
    if (!content.tagsById.has(tagId)) {
      errors.push(`Orphan tag reference "${tagId}" in ${where}`);
    }
  };
  const checkEventRef = (eventId, where) => {
    if (!content.eventsById.has(eventId)) {
      errors.push(`Broken event reference "${eventId}" in ${where}`);
    }
  };

  // Validate talent tag refs
  for (const tal of content.talents) {
    for (const t of tal.hooks?.startTags || []) checkTagRef(t, `talent:${tal.id}`);
  }

  // Validate events & chains
  const chains = new Map();
  for (const ev of content.events) {
    if (!ev.title || !ev.text) errors.push(`Event ${ev.id} missing title/text`);
    if (!Array.isArray(ev.choices) || ev.choices.length < 2) {
      errors.push(`Event ${ev.id} has fewer than 2 choices`);
    }
    if (ev.chainId) {
      if (!chains.has(ev.chainId)) chains.set(ev.chainId, []);
      chains.get(ev.chainId).push(ev);
    }
    for (const t of ev.req?.tags || []) checkTagRef(t, `event:${ev.id}.req.tags`);
    for (const t of ev.req?.tagsAny || []) checkTagRef(t, `event:${ev.id}.req.tagsAny`);
    for (const t of ev.req?.notTags || []) checkTagRef(t, `event:${ev.id}.req.notTags`);
    for (const eid of ev.req?.completedEvents || []) checkEventRef(eid, `event:${ev.id}.req.completedEvents`);

    const choiceIds = new Set();
    for (const ch of ev.choices) {
      if (choiceIds.has(ch.id)) errors.push(`Duplicate choice id ${ch.id} in ${ev.id}`);
      choiceIds.add(ch.id);
      if (!ch.success?.text) errors.push(`Choice ${ev.id}.${ch.id} missing success.text`);
      if (ch.check && !ch.fail?.text) errors.push(`Check choice ${ev.id}.${ch.id} missing fail.text`);
      for (const t of ch.req?.tags || []) checkTagRef(t, `choice:${ev.id}.${ch.id}.req.tags`);
      for (const t of ch.success?.addTags || []) checkTagRef(t, `choice:${ev.id}.${ch.id}.success.addTags`);
      for (const t of ch.success?.removeTags || []) checkTagRef(t, `choice:${ev.id}.${ch.id}.success.removeTags`);
      for (const t of ch.fail?.addTags || []) checkTagRef(t, `choice:${ev.id}.${ch.id}.fail.addTags`);
    }
  }

  // Validate chain multi-act integrity
  let multiActChains = 0;
  for (const [cid, list] of chains.entries()) {
    const acts = new Set(list.map((e) => e.act));
    const steps = list.map((e) => e.chainStep).sort((a, b) => a - b);
    if (steps[0] !== 1) errors.push(`Chain ${cid} has no step 1`);
    if (list.length < 2 || acts.size < 2) errors.push(`Chain ${cid} is not multi-act`);
    else multiActChains += 1;
  }
  if (multiActChains < 12) errors.push(`Multi-act chains count ${multiActChains} < 12`);

  // Validate ending tag references
  const validateCond = (cond, where) => {
    if (!cond) return;
    for (const t of cond.reqTagsAll || []) checkTagRef(t, where);
    for (const t of cond.reqTagsAny || []) checkTagRef(t, where);
    for (const sub of cond.anyOf || []) validateCond(sub, where);
  };
  for (const end of content.endings) {
    validateCond(end.condition, `ending:${end.id}`);
  }

  return {
    errors,
    stats: {
      eras: content.eras.length,
      tags: content.tags.length,
      talents: content.talents.length,
      events: content.events.length,
      blackSwans: content.events.filter((e) => e.blackSwan).length,
      chains: multiActChains,
      endings: content.endings.length,
      hiddenEndings: hiddenEndings.length,
    },
  };
}

function chooseByStrategy(state, _content, event, strategy, rng) {
  const available = getAvailableChoices(state, event).filter((c) => c.unlocked).map((c) => c.choice);
  if (available.length === 1) return available[0];

  const scoreChoice = (ch) => {
    const d = ch.success?.delta || {};
    const tags = ch.success?.addTags || [];
    let s = rng() * 3;
    switch (strategy) {
      case 'random':
        return rng() * 100;
      case 'wealth':
        s += (d.wlth || 0) * 3 + (ch.type === 'gamble' ? 6 : 0) + (tags.includes('tag_saas_engine') || tags.includes('tag_roommate_partner') ? 20 : 0);
        return s;
      case 'academic':
        s += (d.int || 0) * 3.5 + (tags.includes('tag_cold_bench') || tags.includes('tag_open_source') || tags.includes('tag_mystery_usb') ? 25 : 0);
        return s;
      case 'slacker':
        s += (d.hp || 0) * 3 + (d.mind || 0) * 2 + (ch.type === 'steady' ? 8 : 0) + (tags.includes('tag_marathon_body') || tags.includes('tag_village_yard') ? 20 : 0);
        return s;
      case 'social_art':
        s += (d.mind || 0) * 3 + (tags.length > 0 ? 15 : 0) + (tags.includes('tag_old_diary') || tags.includes('tag_wild_curator') || tags.includes('tag_street_chorus') || tags.includes('tag_rainy_cat') || tags.includes('tag_cat_republic') || tags.includes('tag_midnight_noodle') ? 35 : 0);
        return s;
      case 'reckless':
        // Intentionally pushes high-risk / blood-spending choices to test collapse & gambler & bitter grinder endings
        s += (ch.type === 'gamble' ? 28 : 0) + (d.hp < 0 ? Math.abs(d.hp) * 3 : 0) + (d.mind < 0 ? Math.abs(d.mind) * 2.5 : 0) + (d.wlth < -6 ? 10 : 0);
        return s;
      case 'collector':
        s += tags.length * 30 + (ch.type === 'exclusive' ? 25 : 0) + (d.mind || 0) + (d.wlth || 0);
        return s;
      case 'civil':
        s += (tags.includes('tag_iron_bowl') || tags.includes('tag_civil_buddy') ? 50 : 0) + (ch.type === 'steady' ? 12 : 0) + (d.hp || 0);
        return s;
      default:
        return rng() * 100;
    }
  };

  let best = available[0];
  let bestScore = -Infinity;
  for (const ch of available) {
    const sc = scoreChoice(ch);
    if (sc > bestScore) {
      bestScore = sc;
      best = ch;
    }
  }
  return best;
}

function pickTalentsForStrategy(drawn, strategy, rng) {
  const buildPrefs = {
    wealth: ['复利雪球', '赛博赌徒', '卖血暴击'],
    academic: ['卷王拼命', '斜杠词条'],
    slacker: ['摸鱼长寿', '生活百态'],
    social_art: ['社牛人脉', '隐藏觉者', '生活百态', '斜杠词条'],
    reckless: ['卖血暴击', '赛博赌徒'],
    collector: ['斜杠词条', '隐藏觉者'],
    civil: ['摸鱼长寿', '卷王拼命'],
  };
  if (strategy === 'random') {
    return drawn.slice(0, 3).map((t) => t.id);
  }
  const prefs = buildPrefs[strategy] || [];
  const sorted = [...drawn].sort((a, b) => {
    const sa = (prefs.includes(a.build) ? 10 : 0) + (a.rarity === 'legendary' ? 4 : a.rarity === 'rare' ? 2 : 0) + rng();
    const sb = (prefs.includes(b.build) ? 10 : 0) + (b.rarity === 'legendary' ? 4 : b.rarity === 'rare' ? 2 : 0) + rng();
    return sb - sa;
  });
  return sorted.slice(0, 3).map((t) => t.id);
}

function runSimulation(content, totalRuns = 1000) {
  const rng = createRng(20261224);
  const strategyPlan = [
    { name: 'random', count: 350 },
    { name: 'wealth', count: 100 },
    { name: 'academic', count: 100 },
    { name: 'slacker', count: 100 },
    { name: 'social_art', count: 120 },
    { name: 'reckless', count: 90 },
    { name: 'collector', count: 80 },
    { name: 'civil', count: 60 },
  ];

  const endingCounts = new Map(content.endings.map((e) => [e.id, 0]));
  const gradeCounts = { 'S+': 0, S: 0, A: 0, B: 0, C: 0, D: 0 };
  let totalTurns = 0;
  let survivedTurns = 0;
  let survivedRuns = 0;
  let minTurns = Infinity;
  let maxTurns = 0;
  let totalChainPayoffs = 0;
  let totalTags = 0;

  let runsDone = 0;
  for (const { name, count } of strategyPlan) {
    for (let i = 0; i < count && runsDone < totalRuns; i++, runsDone++) {
      const era = drawRandomEra(content, rng);
      const rp = i % 2 === 0 ? 0 : 8;
      const drawn = drawStartingTalents(content, { count: 6, reincarnationPoints: rp, rng });
      const talentIds = pickTalentsForStrategy(drawn, name, rng);
      const state = createRunState(content, { eraId: era.id, talentIds, rng });

      let safety = 0;
      while (!state.finished && safety < 30) {
        safety++;
        const event = content.eventsById.get(state.currentEventId);
        const choice = chooseByStrategy(state, content, event, name, rng);
        resolveChoice(state, content, choice.id, rng);
      }

      const turns = state.chronicle.length;
      totalTurns += turns;
      if (!state.earlyReason) {
        survivedRuns += 1;
        survivedTurns += turns;
      }
      if (turns < minTurns) minTurns = turns;
      if (turns > maxTurns) maxTurns = turns;
      totalChainPayoffs += state.chainPayoffs;
      totalTags += state.tags.length;
      endingCounts.set(state.endingId, (endingCounts.get(state.endingId) || 0) + 1);
      gradeCounts[state.grade] = (gradeCounts[state.grade] || 0) + 1;
    }
  }

  return {
    totalRuns: runsDone,
    avgTurns: +(totalTurns / runsDone).toFixed(2),
    avgSurvivedTurns: survivedRuns ? +(survivedTurns / survivedRuns).toFixed(2) : 0,
    minTurns,
    maxTurns,
    avgChainPayoffs: +(totalChainPayoffs / runsDone).toFixed(2),
    avgTags: +(totalTags / runsDone).toFixed(2),
    endingCounts,
    gradeCounts,
  };
}

// Also run targeted reachability probes for every single ending (especially rare/hidden/collapse ones)
function probeUnreachedEndings(content, endingCounts) {
  const unreached = [...endingCounts.entries()].filter(([, c]) => c === 0).map(([id]) => id);
  if (unreached.length === 0) return { stillUnreached: [], probedSuccess: [] };

  const rng = createRng(998877);
  const probedSuccess = [];

  for (const targetId of unreached) {
    const ending = content.endingsById.get(targetId);
    let hit = false;
    for (let attempt = 0; attempt < 250 && !hit; attempt++) {
      const cond = ending.condition || {};
      const reqTags = new Set([...(cond.reqTagsAll || []), ...(cond.reqTagsAny || [])]);
      // Choose helpful talents for target
      let talentIds = [];
      if (targetId === 'end_hidden_samo' || targetId === 'end_hidden_time_anchor') {
        talentIds = ['tal_samo_brush', 'tal_dry_humor', 'tal_relic_chest'];
      } else if (targetId === 'end_hidden_ghost_code') {
        talentIds = ['tal_academic_zeal', 'tal_exam_ace', 'tal_tool_awaken'];
      } else if (targetId === 'end_hidden_cat_republic') {
        talentIds = ['tal_cat_magnet', 'tal_turtle_longevity', 'tal_family_warmth'];
      } else if (cond.earlyReason === 'hp') {
        talentIds = ['tal_blood_contract', 'tal_sick_mvp', 'tal_exam_ace'];
      } else if (cond.earlyReason === 'mind') {
        talentIds = ['tal_turtle_longevity', 'tal_good_appetite', 'tal_blood_contract'];
      } else if (cond.earlyReason === 'wlth') {
        talentIds = ['tal_all_in_aesthetic', 'tal_blood_contract', 'tal_night_owl_berserk'];
      } else if (targetId === 'end_bitter_grinder') {
        talentIds = ['tal_exam_ace', 'tal_sick_mvp', 'tal_blood_contract'];
      } else if (targetId === 'end_longevity_master') {
        talentIds = ['tal_turtle_longevity', 'tal_paid_slacker', 'tal_good_appetite'];
      } else {
        talentIds = drawStartingTalents(content, { count: 3, reincarnationPoints: 8, rng }).map((t) => t.id);
      }

      const era = drawRandomEra(content, rng);
      const state = createRunState(content, { eraId: era.id, talentIds, rng });

      let safety = 0;
      while (!state.finished && safety < 30) {
        safety++;
        const event = content.eventsById.get(state.currentEventId);
        const avail = getAvailableChoices(state, event).filter((c) => c.unlocked).map((c) => c.choice);
        let pick = avail[0];
        let best = -Infinity;
        for (const ch of avail) {
          let sc = rng() * 2;
          const d = ch.success?.delta || {};
          const addTags = ch.success?.addTags || [];
          for (const t of addTags) {
            if (reqTags.has(t)) sc += 80;
            // Chain prerequisites
            if (targetId === 'end_hidden_cat_republic' && t === 'tag_rainy_cat') sc += 80;
            if (targetId === 'end_hidden_samo' && (t === 'tag_old_diary' || t === 'tag_street_chorus' || t === 'tag_wild_curator')) sc += 80;
            if (targetId === 'end_hidden_ghost_code' && (t === 'tag_open_source' || t === 'tag_mystery_usb')) sc += 80;
            if (targetId === 'end_hidden_time_anchor' && (t === 'tag_grandpa_watch' || t === 'tag_old_diary')) sc += 80;
          }
          if (cond.earlyReason === 'hp') sc += (d.hp || 0) < 0 ? Math.abs(d.hp) * 15 : -5;
          if (cond.earlyReason === 'mind') sc += (d.mind || 0) < 0 ? Math.abs(d.mind) * 15 : -5;
          if (cond.earlyReason === 'wlth') sc += (ch.type === 'gamble' ? 20 : 0) + ((d.wlth || 0) < 0 ? Math.abs(d.wlth) * 12 : -5);
          if (targetId === 'end_bitter_grinder') sc += (d.int || 0) * 3 + (d.wlth || 0) * 2 + ((d.hp || 0) < 0 ? Math.abs(d.hp) * 6 : 0);
          if (cond.minStats) {
            for (const k of Object.keys(cond.minStats)) sc += (d[k] || 0) * 3;
          }
          if (cond.maxStats) {
            for (const k of Object.keys(cond.maxStats)) sc -= (d[k] || 0) * 3;
          }
          if (sc > best) {
            best = sc;
            pick = ch;
          }
        }
        resolveChoice(state, content, pick.id, rng);
      }

      if (state.endingId === targetId) {
        hit = true;
        probedSuccess.push({ id: targetId, attempts: attempt + 1 });
      }
    }
  }

  const hitSet = new Set(probedSuccess.map((p) => p.id));
  const stillUnreached = unreached.filter((id) => !hitSet.has(id));
  return { stillUnreached, probedSuccess };
}

async function main() {
  const content = await loadAllContent();
  const { errors, stats } = validateContent(content);

  console.log('=== REBIRTH CONTENT VERIFICATION ===');
  console.log(`Eras: ${stats.eras} (>=5) | Talents: ${stats.talents} (>=32) | Tags: ${stats.tags}`);
  console.log(`Events: ${stats.events} (>=100, incl. ${stats.blackSwans} Black Swans) | Multi-Act Chains: ${stats.chains} (>=12)`);
  console.log(`Endings: ${stats.endings} (>=20, incl. ${stats.hiddenEndings} Hidden Easter Eggs >=3)`);

  if (errors.length > 0) {
    console.error('\n❌ STRUCTURAL ERRORS:');
    for (const e of errors) console.error(' -', e);
    process.exit(1);
  }
  console.log('✅ Zero structural errors, zero orphan tags, zero broken chain links.\n');

  console.log('=== 1000-RUN MONTE CARLO SIMULATION ===');
  const sim = runSimulation(content, 1000);
  console.log(`Runs: ${sim.totalRuns} | Avg Turns: ${sim.avgTurns} (Survived Avg: ${sim.avgSurvivedTurns}, Range: ${sim.minTurns}–${sim.maxTurns})`);
  console.log(`Avg Tags/Run: ${sim.avgTags} | Avg Chain Payoffs/Run: ${sim.avgChainPayoffs}`);
  console.log('Grade Distribution:', JSON.stringify(sim.gradeCounts));
  console.log('\nEnding Distribution (1000 runs):');

  const sortedEndings = [...sim.endingCounts.entries()].sort((a, b) => b[1] - a[1]);
  for (const [id, count] of sortedEndings) {
    const end = content.endingsById.get(id);
    const pct = ((count / sim.totalRuns) * 100).toFixed(1).padStart(5);
    const hiddenTag = end.hidden ? ' [HIDDEN]' : '';
    console.log(`  ${String(count).padStart(4)} (${pct}%) | ${id.padEnd(26)} | ${end.title}${hiddenTag}`);
  }

  const probe = probeUnreachedEndings(content, sim.endingCounts);
  if (probe.probedSuccess.length > 0) {
    console.log('\nTargeted Reachability Probes (rare/conditional endings):');
    for (const p of probe.probedSuccess) {
      console.log(`  ✅ ${p.id} reached in ${p.attempts} targeted attempts`);
    }
  }
  if (probe.stillUnreached.length > 0) {
    console.error('\n❌ UNREACHABLE ENDINGS DETECTED:', probe.stillUnreached);
    process.exit(1);
  }
  console.log('\n✅ ALL 24 ENDINGS VERIFIED REACHABLE!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
