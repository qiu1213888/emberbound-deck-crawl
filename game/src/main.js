// Emberbound: The Verdigris Court — a complete roguelike deckbuilder run.
// Title -> branching room map -> turn-based card battles with visible enemy
// intents -> draft rewards, rests, shops, treasure -> the Hollow Queen.
// Deterministic per ?seed=N. No network, no assets: DOM + CSS + SVG + WebAudio.

import { CARDS, ENEMIES, POTIONS, RELICS, ROOMS, STARTER_DECK } from './data.js';
import { enemySprite, heroSprite } from './sprites.js';
import { sfx } from './audio.js';

const params = new URLSearchParams(location.search);
const SEED = Math.abs(parseInt(params.get('seed') || '7', 10)) || 7;
const FAST = params.has('fast');
const delay = (ms) => new Promise((r) => setTimeout(r, FAST ? Math.min(ms, 25) : ms));

// --- deterministic RNG (mulberry32) ---
let rngState = SEED >>> 0;
function rand() {
  rngState = (rngState + 0x6d2b79f5) >>> 0;
  let t = rngState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const ri = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const $screen = document.getElementById('screen');
const $top = document.getElementById('topbar');
const $toast = document.getElementById('toast');
const $overlay = document.getElementById('overlay');
let toastTimer = 0;
function toast(msg) {
  $toast.textContent = msg;
  $toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $toast.classList.remove('show'), 2600);
}

let uid = 1;
const mkCard = (id, up = false) => ({ id, up, uid: uid++ });
function eff(card) {
  const base = CARDS[card.id];
  return card.up && base.up ? { ...base, ...base.up } : base;
}
function cardText(card) {
  const d = eff(card);
  const parts = [];
  if (d.dmg) parts.push(`Deal ${d.dmg} damage${d.hits ? ` ${d.hits} times` : ''}${d.target === 'all' ? ' to ALL enemies' : ''}.`);
  if (d.block) parts.push(`Gain ${d.block} Block.`);
  if (d.poison) parts.push(`Apply ${d.poison} Poison${d.target === 'all' ? ' to ALL' : ''}.`);
  if (d.weak) parts.push(`Apply ${d.weak} Weak.`);
  if (d.vuln) parts.push(`Apply ${d.vuln} Vulnerable${d.target === 'all' ? ' to ALL' : ''}.`);
  if (d.strength) parts.push(`Gain ${d.strength} Strength.`);
  if (d.dexterity) parts.push(`Gain ${d.dexterity} Dexterity.`);
  if (d.thorns) parts.push(`Gain ${d.thorns} Thorns.`);
  if (d.energy) parts.push(`Gain ${d.energy} Energy.`);
  if (d.draw) parts.push(`Draw ${d.draw} card${d.draw > 1 ? 's' : ''}.`);
  if (d.heal) parts.push(`Heal ${d.heal} HP.`);
  if (d.gold) parts.push(`Gain ${d.gold} gold.`);
  if (d.retainHand) parts.push('Retain your hand this turn.');
  if (d.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}
function cardHTML(card, cls = '', extra = '', styleExtra = '', keyhint = '') {
  const d = eff(card);
  return `<div class="card rarity-${d.rarity} ${cls}" style="--hue:${d.hue};${styleExtra}" ${extra}>
    <div class="cost">${d.cost}</div>
    <div class="cname">${d.name}${card.up ? ' +' : ''}</div>
    <div class="art"><span class="glyph">${d.glyph}</span></div>
    <div class="ctype">${d.type}${d.rarity === 'rare' ? ' · rare' : ''}</div>
    <div class="ctext">${cardText(card)}</div>
    ${keyhint ? `<div class="keyhint">${keyhint}</div>` : ''}
  </div>`;
}

// ---------------- run state ----------------
const run = {
  screen: 'title',
  hp: 72, maxHp: 72, gold: 99,
  deck: [], relics: [], potions: ['tonic'],
  map: [], current: null, visited: new Set(),
  battlesWon: 0, cardsPlayed: 0, goldEarned: 0, startedAt: Date.now(),
};
let battle = null;
let reward = null;
let shop = null;

function newRun() {
  rngState = SEED >>> 0;
  uid = 1;
  run.hp = run.maxHp = 72;
  run.gold = 99;
  run.deck = STARTER_DECK.map((id) => mkCard(id));
  run.relics = [];
  run.potions = ['tonic'];
  run.current = null;
  run.visited = new Set();
  run.battlesWon = 0; run.cardsPlayed = 0; run.goldEarned = 0;
  run.startedAt = Date.now();
  run.map = genMap();
  battle = null; reward = null; shop = null;
}

// Map: 7 rows of rooms plus the Queen. Rows render top (boss) to bottom.
function genMap() {
  const rows = [];
  const plan = [
    ['battle', 'battle', 'battle'],
    ['battle', 'battle', 'chest'],
    ['battle', 'elite', 'battle', 'shop'],
    ['rest', 'battle', 'elite'],
    ['battle', 'shop', 'battle', 'chest'],
    ['rest', 'elite', 'rest'],
    ['elite', 'battle', 'elite'],
  ];
  plan.forEach((types, r) => {
    const shuffled = r === 0 ? types : shuffle([...types]);
    rows.push(shuffled.map((type, i) => ({
      id: `r${r}n${i}`, row: r, type,
      x: (i + 1) / (shuffled.length + 1) + (rand() - 0.5) * 0.05,
      next: [],
    })));
  });
  rows.push([{ id: 'boss', row: 7, type: 'boss', x: 0.5, next: [] }]);
  for (let r = 0; r < rows.length - 1; r++) {
    for (const node of rows[r]) {
      const targets = [...rows[r + 1]].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(targets[0].id);
      if (targets[1] && rand() < 0.55) node.next.push(targets[1].id);
    }
    // every room above must be reachable from somewhere below
    for (const up of rows[r + 1]) {
      if (!rows[r].some((n) => n.next.includes(up.id))) {
        const nearest = [...rows[r]].sort((a, b) => Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        nearest.next.push(up.id);
      }
    }
  }
  return rows;
}
const nodeById = (id) => run.map.flat().find((n) => n.id === id);
function reachableIds() {
  if (!run.current) return run.map[0].map((n) => n.id);
  return nodeById(run.current).next;
}

// ---------------- top bar ----------------
function renderTop() {
  const floor = run.current ? nodeById(run.current).row + 1 : 0;
  $top.innerHTML = `
    <span class="brand">♨ Emberbound</span>
    <span class="stat" title="Health">♥ <b>${run.hp}</b>/${run.maxHp}</span>
    <span class="stat" title="Gold">◉ <b>${run.gold}</b></span>
    <span class="stat" title="Floor">♜ Floor <b>${floor}</b>/8</span>
    ${run.relics.map((r) => `<span class="relic-badge" title="${RELICS[r].name}: ${RELICS[r].text}">${RELICS[r].glyph} ${RELICS[r].name}</span>`).join('')}
    <span class="spacer"></span>
    <button id="tb-deck">Deck (${run.deck.length})</button>
    <button id="tb-help">? Help</button>
    <button id="tb-mute">${sfx.isMuted() ? '♪ Muted (M)' : '♪ Sound (M)'}</button>`;
  document.getElementById('tb-deck').onclick = () => { sfx.click(); showDeck('Your deck', run.deck); };
  document.getElementById('tb-help').onclick = () => { sfx.click(); showHelp(); };
  document.getElementById('tb-mute').onclick = () => { sfx.toggleMute(); renderTop(); };
}

function showOverlay(html) {
  $overlay.innerHTML = `<div class="sheet">${html}</div>`;
  $overlay.classList.add('show');
  const close = document.getElementById('ov-close');
  if (close) close.onclick = hideOverlay;
}
function hideOverlay() { $overlay.classList.remove('show'); $overlay.innerHTML = ''; }
$overlay.addEventListener('click', (e) => { if (e.target === $overlay) hideOverlay(); });

function showDeck(title, cards) {
  const sorted = [...cards].sort((a, b) => eff(a).cost - eff(b).cost || eff(a).name.localeCompare(eff(b).name));
  showOverlay(`<h2>${title} — ${cards.length} cards</h2>
    <div class="deck-grid">${sorted.map((c) => cardHTML(c, 'mini')).join('') || '<p>No cards.</p>'}</div>
    <p style="text-align:center;margin-top:18px"><button class="btn" id="ov-close">Close (Esc)</button></p>`);
}
function showHelp() {
  showOverlay(`<h2>How to play</h2>
    <div style="font-size:17px;line-height:1.75;max-width:620px">
    <p>Climb the Verdigris Court: pick a glowing room on the map, fight with cards,
    draft a stronger deck after every victory, and dethrone <b>the Hollow Queen</b> on floor 8.
    If your HP reaches 0, the run ends.</p>
    <p><b>Battle:</b> you have <b>3 Energy</b> each turn. Click a card to play it — attack cards
    then ask for a target: click an enemy (or press <kbd>Enter</kbd> for the first one).
    The badge above each enemy is its <b>intent</b>: exactly what it will do next.
    <b>Block</b> absorbs damage and fades at the start of your turn. <b>Poison</b> ticks down HP
    each turn, <b>Weak</b> cuts attack damage, <b>Vulnerable</b> makes hits land harder.</p>
    <p><b>Keys:</b> <kbd>1</kbd>–<kbd>9</kbd> select/play a card · <kbd>Space</kbd> end turn ·
    <kbd>Enter</kbd> confirm · <kbd>M</kbd> mute · <kbd>Esc</kbd> close / deselect.</p>
    <p>Same seed, same court: add <kbd>?seed=42</kbd> to the address for a repeatable run.</p></div>
    <p style="text-align:center;margin-top:16px"><button class="btn" id="ov-close">Close (Esc)</button></p>`);
}

// ---------------- title ----------------
function renderTitle() {
  run.screen = 'title';
  renderTop();
  const samples = [mkCard('execution'), mkCard('flurry'), mkCard('coronation')];
  $screen.innerHTML = `<div class="title-wrap">
    <div class="title-flame">♨</div>
    <h1 class="game-title">Emberbound</h1>
    <div class="subtitle">— The Verdigris Court —</div>
    <p class="title-blurb">A roguelike deckbuilder in a drowned palace garden. Draft cards,
    read every enemy's intent, choose your path room by room — and bring down the Hollow Queen.</p>
    <div class="title-cards">${samples.map((c) => cardHTML(c, 'mini')).join('')}</div>
    <button class="btn primary" id="start-btn">▶ &nbsp;Begin the climb</button>
    <div class="howto">
      <span><b>Click</b> cards &amp; enemies</span>
      <span><kbd>1</kbd>–<kbd>9</kbd> play a card</span>
      <span><kbd>Space</kbd> end turn</span>
      <span><kbd>M</kbd> mute</span>
      <span>seed <b>${SEED}</b></span>
    </div>
  </div>`;
  document.getElementById('start-btn').onclick = () => { sfx.play(); newRun(); renderMap(); };
}

// ---------------- map ----------------
function renderMap() {
  run.screen = 'map';
  renderTop();
  const reach = new Set(reachableIds());
  const H = 100; // percent space
  const yOf = (row) => 90 - row * (82 / 7);
  let edges = '';
  for (const row of run.map) for (const n of row) for (const nid of n.next) {
    const m = nodeById(nid);
    const lit = run.current === n.id && reach.has(nid);
    edges += `<line x1="${n.x * 100}" y1="${yOf(n.row)}" x2="${m.x * 100}" y2="${yOf(m.row)}"
      stroke="${lit ? '#f2c14e' : 'rgba(159,196,178,0.4)'}" stroke-width="${lit ? 0.7 : 0.4}"
      ${lit ? '' : 'stroke-dasharray="1.6 1.2"'} vector-effect="non-scaling-stroke"/>`;
  }
  const nodes = run.map.flat().map((n) => {
    const cls = ['map-node', `room-${n.type}`,
      run.visited.has(n.id) ? 'done' : '',
      run.current === n.id ? 'current' : '',
      reach.has(n.id) ? 'reachable' : ''].join(' ');
    return `<button class="${cls}" data-node="${n.id}" title="${ROOMS[n.type].label} — floor ${n.row + 1}"
      style="left:${n.x * 100}%;top:${yOf(n.row)}%">${ROOMS[n.type].icon}</button>`;
  }).join('');
  $screen.innerHTML = `<div class="map-wrap">
    <h2>The Verdigris Court</h2>
    <div class="map-sub">${run.current ? 'Choose your next room — the Queen waits at the top.' : 'Choose your first room. Every path ends at the Hollow Queen.'}</div>
    <div class="map-board">
      <svg class="edges" viewBox="0 0 100 ${H}" preserveAspectRatio="none">${edges}</svg>
      ${nodes}
    </div>
    <div class="map-legend">${Object.values(ROOMS).map((r) => `<span><b>${r.icon}</b> ${r.label}</span>`).join('')}</div>
  </div>`;
  $screen.querySelectorAll('.map-node.reachable').forEach((el) => {
    el.onclick = () => enterNode(el.dataset.node);
  });
}

function enterNode(id) {
  const node = nodeById(id);
  run.current = id;
  run.visited.add(id);
  sfx.click();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startBattle(node);
  else if (node.type === 'rest') renderRest();
  else if (node.type === 'chest') renderChest();
  else if (node.type === 'shop') renderShop();
}

// ---------------- battle setup ----------------
function encounterFor(node) {
  const row = node.row;
  if (node.type === 'boss') return ['queen'];
  if (node.type === 'elite') return row >= 5 ? ['knight', 'moth'] : ['knight'];
  const pool = [
    ['sprout'], ['moth', 'sprout'], ['sprout', 'sprout'],
    ['hound'], ['snail'], ['jester'], ['widow', 'moth'],
    ['hound', 'sprout'], ['jester', 'moth'], ['widow'],
    ['snail', 'moth'], ['hound', 'hound'], ['jester', 'widow'],
  ];
  const idx = Math.min(pool.length - 1, ri(0, 2) + row * 2);
  return pool[idx];
}

function makeEnemy(kind) {
  const def = ENEMIES[kind];
  const hp = ri(def.hp[0], def.hp[1]);
  return {
    kind, def, hp, maxHp: hp, block: 0, poison: 0, weak: 0, vuln: 0, strength: 0,
    moveIdx: ri(0, def.moves.length - 1), intent: null, uid: uid++,
  };
}
function rollIntent(e) {
  e.intent = e.def.moves[e.moveIdx % e.def.moves.length];
  e.moveIdx++;
}

function startBattle(node, forcedKinds = null) {
  const kinds = forcedKinds || encounterFor(node);
  battle = {
    node, turn: 0, energy: 3, busy: false, over: false,
    drawPile: shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhausted: [],
    enemies: kinds.map(makeEnemy),
    pBlock: 0, pStrength: 0, pDex: 0, pThorns: 0, pWeak: 0, pVuln: 0, pPoison: 0,
    retain: false, selected: -1, targetIdx: 0,
    log: node.type === 'boss' ? 'The Hollow Queen rises from her throne of thorns.'
      : node.type === 'elite' ? 'An elite of the court bars the way!'
      : 'The garden stirs…',
  };
  battle.enemies.forEach(rollIntent);
  if (run.relics.includes('brasskey')) battle.pBlock += 8;
  if (run.relics.includes('thorncrown')) battle.pThorns += 2;
  if (run.relics.includes('warbanner')) battle.pStrength += 1;
  run.screen = 'battle';
  startPlayerTurn(true);
}

function drawCards(n) {
  for (let i = 0; i < n; i++) {
    if (!battle.drawPile.length) {
      if (!battle.discard.length) return;
      battle.drawPile = shuffle(battle.discard);
      battle.discard = [];
      toast('Discard pile shuffled into your deck.');
    }
    if (battle.hand.length >= 10) return;
    battle.hand.push(battle.drawPile.pop());
  }
  sfx.draw();
}

function startPlayerTurn(first = false) {
  battle.turn++;
  battle.energy = 3;
  battle.pBlock = first ? battle.pBlock : 0;
  battle.selected = -1;
  if (battle.pPoison > 0) {
    run.hp -= battle.pPoison;
    battle.pPoison = Math.max(0, battle.pPoison - 1);
    sfx.poison();
    if (run.hp <= 0) return loseRun('The poison finished what the court began.');
  }
  drawCards(5 + (first && run.relics.includes('deeppocket') ? 1 : 0));
  renderBattle();
}

// ---------------- combat math ----------------
function attackDamage(base, atkStrength, atkWeak, defVuln) {
  let dmg = base + atkStrength;
  if (atkWeak > 0) dmg = Math.floor(dmg * 0.75);
  if (defVuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}
function hurtEnemy(e, dmg) {
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked;
  const dealt = dmg - blocked;
  e.hp -= dealt;
  return dealt;
}
function hurtPlayer(dmg) {
  const blocked = Math.min(battle.pBlock, dmg);
  battle.pBlock -= blocked;
  const dealt = dmg - blocked;
  run.hp -= dealt;
  return dealt;
}

function floatNum(anchor, text, cls = '') {
  const host = document.querySelector(`[data-anchor="${anchor}"]`);
  if (!host) return;
  const el = document.createElement('div');
  el.className = `float-num ${cls}`;
  el.textContent = text;
  host.appendChild(el);
  setTimeout(() => el.remove(), 1000);
}
function flashHit(anchor) {
  const host = document.querySelector(`[data-anchor="${anchor}"]`);
  if (!host) return;
  host.classList.remove('hit');
  void host.offsetWidth;
  host.classList.add('hit');
}

const aliveEnemies = () => battle.enemies.filter((e) => e.hp > 0);

async function playCard(index, targetUid = null) {
  if (!battle || battle.busy || battle.over) return;
  const card = battle.hand[index];
  if (!card) return;
  const d = eff(card);
  if (d.cost > battle.energy) { toast(`Not enough Energy — ${d.name} costs ${d.cost}.`); return; }
  if (d.target === 'enemy' && targetUid === null) {
    const alive = aliveEnemies();
    if (alive.length > 1) {
      battle.selected = battle.selected === index ? -1 : index;
      battle.targetIdx = 0;
      sfx.click();
      renderBattle();
      return;
    }
    targetUid = alive[0]?.uid;
  }
  battle.busy = true;
  battle.selected = -1;
  battle.energy -= d.cost;
  battle.hand.splice(index, 1);
  run.cardsPlayed++;
  sfx.play();
  const targets = d.target === 'all' ? aliveEnemies()
    : d.target === 'enemy' ? battle.enemies.filter((e) => e.uid === targetUid && e.hp > 0)
    : [];
  if (d.dmg) {
    const hits = d.hits || 1;
    for (let h = 0; h < hits; h++) {
      for (const e of targets) {
        if (e.hp <= 0) continue;
        const dmg = attackDamage(d.dmg, battle.pStrength, battle.pWeak, e.vuln);
        const dealt = hurtEnemy(e, dmg);
        sfx.hit(); flashHit(`enemy-${e.uid}`);
        floatNum(`enemy-${e.uid}`, dealt > 0 ? `-${dealt}` : 'Blocked', dealt > 0 ? '' : 'info');
        if (e.hp <= 0) sfx.die();
      }
      renderBattle();
      await delay(240);
    }
  }
  for (const e of targets) {
    if (e.hp <= 0) continue;
    if (d.poison) { e.poison += d.poison; floatNum(`enemy-${e.uid}`, `☠ ${d.poison}`, 'info'); }
    if (d.weak) e.weak += d.weak;
    if (d.vuln) e.vuln += d.vuln;
  }
  if (d.block) { battle.pBlock += d.block + battle.pDex; sfx.block(); floatNum('hero', `⛨ ${d.block + battle.pDex}`, 'good'); }
  if (d.strength) battle.pStrength += d.strength;
  if (d.dexterity) battle.pDex += d.dexterity;
  if (d.thorns) battle.pThorns += d.thorns;
  if (d.energy) battle.energy += d.energy;
  if (d.heal) { run.hp = Math.min(run.maxHp, run.hp + d.heal); sfx.heal(); floatNum('hero', `+${d.heal} ♥`, 'good'); }
  if (d.gold) { run.gold += d.gold; run.goldEarned += d.gold; sfx.gold(); }
  if (d.retainHand) battle.retain = true;
  if (d.draw) drawCards(d.draw);
  (d.exhaust ? battle.exhausted : battle.discard).push(card);
  battle.busy = false;
  renderBattle();
  checkBattleEnd();
}

function checkBattleEnd() {
  if (!battle || battle.over) return false;
  if (run.hp <= 0) { loseRun('The court keeps another ember.'); return true; }
  if (aliveEnemies().length === 0) { winBattle(); return true; }
  return false;
}

async function endTurn() {
  if (!battle || battle.busy || battle.over) return;
  battle.busy = true;
  battle.selected = -1;
  if (!battle.retain) { battle.discard.push(...battle.hand); battle.hand = []; }
  battle.retain = false;
  renderBattle();
  await delay(320);
  // enemies act on their intents
  for (const e of battle.enemies) {
    if (e.hp <= 0) continue;
    if (e.poison > 0) {
      e.hp -= e.poison;
      floatNum(`enemy-${e.uid}`, `☠ -${e.poison}`);
      e.poison = Math.max(0, e.poison - 1);
      sfx.poison(); renderBattle();
      await delay(340);
      if (e.hp <= 0) { sfx.die(); renderBattle(); continue; }
    }
    e.block = 0;
    const mv = e.intent;
    if (mv.kind === 'attack') {
      const hits = mv.hits || 1;
      for (let h = 0; h < hits; h++) {
        const dmg = attackDamage(mv.n, e.strength, e.weak, battle.pVuln);
        const dealt = hurtPlayer(dmg);
        sfx.hurt(); flashHit('hero');
        floatNum('hero', dealt > 0 ? `-${dealt}` : 'Blocked', dealt > 0 ? '' : 'info');
        if (battle.pThorns > 0 && e.hp > 0) {
          const back = hurtEnemy(e, battle.pThorns);
          if (back > 0) floatNum(`enemy-${e.uid}`, `✜ -${back}`, 'info');
        }
        renderBattle();
        await delay(330);
        if (run.hp <= 0) { battle.busy = false; loseRun(`${e.def.name} ended the climb.`); return; }
      }
    } else if (mv.kind === 'block') {
      e.block += mv.n; sfx.block(); floatNum(`enemy-${e.uid}`, `⛨ ${mv.n}`, 'info');
    } else if (mv.kind === 'buff') {
      e.strength += mv.n; floatNum(`enemy-${e.uid}`, `↑ Strength`, 'info'); sfx.turn();
    } else if (mv.kind === 'weak') {
      battle.pWeak += mv.n; floatNum('hero', 'Weak!', 'info'); sfx.poison();
    } else if (mv.kind === 'vuln') {
      battle.pVuln += mv.n; floatNum('hero', 'Vulnerable!', 'info'); sfx.poison();
    } else if (mv.kind === 'poison') {
      battle.pPoison += mv.n; floatNum('hero', `☠ ${mv.n}`, 'info'); sfx.poison();
    } else if (mv.kind === 'summon') {
      if (battle.enemies.length < 3) {
        const minion = makeEnemy(pick(['sprout', 'moth']));
        rollIntent(minion);
        battle.enemies.push(minion);
        toast('The Queen calls a servant of the garden!');
      } else {
        e.strength += 2; floatNum(`enemy-${e.uid}`, '↑ Strength', 'info');
      }
      sfx.turn();
    }
    if (e.weak > 0) e.weak--;
    if (e.vuln > 0) e.vuln--;
    rollIntent(e);
    renderBattle();
    await delay(300);
    if (checkBattleEnd()) { battle.busy = false; return; }
  }
  if (battle.pWeak > 0) battle.pWeak--;
  if (battle.pVuln > 0) battle.pVuln--;
  battle.busy = false;
  sfx.turn();
  startPlayerTurn();
}

async function usePotion(index) {
  if (!battle || battle.busy || battle.over) return;
  const id = run.potions[index];
  if (!id) return;
  run.potions.splice(index, 1);
  if (id === 'tonic') { run.hp = Math.min(run.maxHp, run.hp + 14); sfx.heal(); floatNum('hero', '+14 ♥', 'good'); }
  if (id === 'bomb') {
    for (const e of aliveEnemies()) { const dealt = hurtEnemy(e, 14); flashHit(`enemy-${e.uid}`); floatNum(`enemy-${e.uid}`, `-${dealt}`); }
    sfx.hit();
  }
  if (id === 'elixir') { battle.energy += 2; drawCards(2); sfx.play(); }
  renderBattle();
  await delay(260);
  checkBattleEnd();
}

// ---------------- battle rendering ----------------
function intentHTML(e) {
  const mv = e.intent;
  if (!mv) return '';
  if (mv.kind === 'attack') {
    const dmg = attackDamage(mv.n, e.strength, e.weak, battle.pVuln);
    return `<div class="intent" title="Intent: attack for ${dmg}${mv.hits ? ` × ${mv.hits}` : ''}"><span class="iicon">⚔</span>${dmg}${mv.hits ? `×${mv.hits}` : ''}</div>`;
  }
  const map = {
    block: ['⛨', `${mv.n}`, 'calm', `gain ${mv.n} Block`],
    buff: ['↑', 'Buff', 'buff', 'gain Strength'],
    weak: ['◍', 'Weak', 'buff', 'apply Weak to you'],
    vuln: ['◎', 'Vuln', 'buff', 'make you Vulnerable'],
    poison: ['☠', `${mv.n}`, 'buff', `apply ${mv.n} Poison to you`],
    summon: ['✚', 'Summon', 'buff', 'summon a servant'],
  };
  const [icon, label, cls, what] = map[mv.kind];
  return `<div class="intent ${cls}" title="Intent: ${what}"><span class="iicon">${icon}</span>${label}</div>`;
}
function chipsHTML(list) {
  return `<div class="chips">${list.filter(Boolean).map(([cls, txt]) => `<span class="chip ${cls}">${txt}</span>`).join('')}</div>`;
}

function renderBattle() {
  run.screen = 'battle';
  renderTop();
  const alive = aliveEnemies();
  const handCards = battle.hand.map((card, i) => {
    const d = eff(card);
    const rot = (i - (battle.hand.length - 1) / 2) * 3.2;
    const lift = Math.abs(i - (battle.hand.length - 1) / 2) * 7;
    const cls = [d.cost > battle.energy ? 'unplayable' : '', battle.selected === i ? 'selected' : ''].join(' ');
    return cardHTML(card, cls, `data-hand="${i}" title="Press ${i + 1} or click"`,
      `transform:rotate(${rot}deg) translateY(${lift}px)`, String(i + 1));
  }).join('');
  const enemyHTML = battle.enemies.map((e) => {
    if (e.hp <= 0) return '';
    const targetable = battle.selected >= 0;
    return `<div class="fighter ${targetable ? 'targetable' : ''}" data-anchor="enemy-${e.uid}" data-enemy="${e.uid}"
        title="${e.def.name}${targetable ? ' — click to strike' : ''}">
      ${intentHTML(e)}
      ${enemySprite(e.def, e.def.boss ? 248 : 196)}
      <div class="fname">${e.def.name}</div>
      <div class="hpbar"><div class="fill" style="width:${Math.max(0, e.hp / e.maxHp * 100)}%"></div>
        <div class="hptext">♥ ${Math.max(0, e.hp)} / ${e.maxHp}</div></div>
      ${chipsHTML([
        e.block > 0 && ['block', `⛨ ${e.block} Block`],
        e.poison > 0 && ['poison', `☠ ${e.poison} Poison`],
        e.strength > 0 && ['strength', `↑ ${e.strength} Strength`],
        e.weak > 0 && ['weak', `◍ ${e.weak} Weak`],
        e.vuln > 0 && ['vuln', `◎ ${e.vuln} Vulnerable`],
      ])}
    </div>`;
  }).join('');
  $screen.innerHTML = `<div class="battle">
    <div class="arena">
      <div class="turn-banner">${battle.node.type === 'boss' ? '♛ The Hollow Queen' : battle.node.type === 'elite' ? '♞ Elite' : '⚔ Battle'} · Turn ${battle.turn} · ${battle.log}</div>
      <div class="hero-side">
        <div class="fighter" data-anchor="hero">
          ${heroSprite(196)}
          <div class="fname">The Emberbound</div>
          <div class="hpbar hero"><div class="fill" style="width:${Math.max(0, run.hp / run.maxHp * 100)}%"></div>
            <div class="hptext">♥ ${Math.max(0, run.hp)} / ${run.maxHp}</div></div>
          ${chipsHTML([
            battle.pBlock > 0 && ['block', `⛨ ${battle.pBlock} Block`],
            battle.pStrength > 0 && ['strength', `↑ ${battle.pStrength} Strength`],
            battle.pDex > 0 && ['dexterity', `♞ ${battle.pDex} Dexterity`],
            battle.pThorns > 0 && ['thorns', `✜ ${battle.pThorns} Thorns`],
            battle.pPoison > 0 && ['poison', `☠ ${battle.pPoison} Poison`],
            battle.pWeak > 0 && ['weak', `◍ ${battle.pWeak} Weak`],
            battle.pVuln > 0 && ['vuln', `◎ ${battle.pVuln} Vulnerable`],
          ])}
        </div>
      </div>
      <div class="enemy-side">${enemyHTML}</div>
    </div>
    <div class="hand-row">
      <div class="energy-orb" title="Energy: spend it to play cards"><div class="enum">${battle.energy}/3</div><div class="elabel">Energy</div></div>
      <div class="potions">${run.potions.map((p, i) => `<button class="potion" data-potion="${i}" title="${POTIONS[p].name}: ${POTIONS[p].text}">${POTIONS[p].glyph}</button>`).join('')}</div>
      <button class="pile draw" id="pile-draw" title="Draw pile — click to view"><span class="pglyph">♜</span><span class="pcount">${battle.drawPile.length}</span><span class="plabel">Draw</span></button>
      <div class="hand">${handCards || '<div style="color:var(--dim);font-size:18px;padding-bottom:70px">Hand empty — end your turn.</div>'}</div>
      <button class="pile discard" id="pile-discard" title="Discard pile — click to view"><span class="pglyph">♟</span><span class="pcount">${battle.discard.length}</span><span class="plabel">Discard</span></button>
      <button class="end-turn" id="end-turn" ${battle.busy ? 'disabled' : ''}>End Turn<small>Space · ${alive.length} foe${alive.length === 1 ? '' : 's'} standing</small></button>
    </div>
  </div>`;
  $screen.querySelectorAll('[data-hand]').forEach((el) => {
    el.onclick = () => playCard(Number(el.dataset.hand));
  });
  $screen.querySelectorAll('[data-enemy]').forEach((el) => {
    el.onclick = () => {
      if (battle.selected >= 0) playCard(battle.selected, Number(el.dataset.enemy));
    };
  });
  $screen.querySelectorAll('[data-potion]').forEach((el) => {
    el.onclick = () => usePotion(Number(el.dataset.potion));
  });
  document.getElementById('end-turn').onclick = endTurn;
  document.getElementById('pile-draw').onclick = () => showDeck('Draw pile', battle.drawPile);
  document.getElementById('pile-discard').onclick = () => showDeck('Discard pile', battle.discard);
}

// ---------------- rewards & rooms ----------------
function draftChoices(n = 3) {
  const pool = Object.entries(CARDS).filter(([, d]) => d.rarity !== 'starter');
  const out = [];
  while (out.length < n) {
    const roll = rand();
    const rarity = roll < 0.55 ? 'common' : roll < 0.87 ? 'uncommon' : 'rare';
    const options = pool.filter(([id, d]) => d.rarity === rarity && !out.includes(id));
    out.push(pick(options.length ? options : pool)[0]);
  }
  return out;
}
function gainRelic() {
  const owned = new Set(run.relics);
  const options = Object.keys(RELICS).filter((r) => !owned.has(r));
  if (!options.length) return null;
  const id = pick(options);
  run.relics.push(id);
  return id;
}

function winBattle() {
  battle.over = true;
  run.battlesWon++;
  const node = battle.node;
  if (node.type === 'boss') return winRun();
  if (run.relics.includes('emberheart')) run.hp = Math.min(run.maxHp, run.hp + 4);
  const gold = ri(14, 26) + (node.type === 'elite' ? 22 : 0) + (run.relics.includes('gildedseed') ? 15 : 0);
  run.gold += gold; run.goldEarned += gold;
  const relic = node.type === 'elite' ? gainRelic() : null;
  const potion = rand() < 0.4 && run.potions.length < 3 ? pick(Object.keys(POTIONS)) : null;
  if (potion) run.potions.push(potion);
  reward = { gold, relic, potion, choices: draftChoices(3), elite: node.type === 'elite' };
  sfx.win();
  renderReward();
}

function renderReward() {
  run.screen = 'reward';
  renderTop();
  $screen.innerHTML = `<div class="panel-wrap">
    <h2>${reward.elite ? 'Elite Vanquished!' : 'Victory!'}</h2>
    <div class="sub">Spoils: <b style="color:var(--gold)">◉ ${reward.gold} gold</b>
      ${reward.relic ? ` · relic <b style="color:var(--gold)">${RELICS[reward.relic].glyph} ${RELICS[reward.relic].name}</b> (${RELICS[reward.relic].text})` : ''}
      ${reward.potion ? ` · potion <b style="color:var(--gold)">${POTIONS[reward.potion].glyph} ${POTIONS[reward.potion].name}</b>` : ''}
      <br>Choose a card to add to your deck (${run.deck.length} cards):</div>
    <div class="choice-row">${reward.choices.map((id, i) =>
      `<div class="choice">${cardHTML(mkCard(id), 'big', `data-reward="${i}" title="Press ${i + 1} to take ${CARDS[id].name}"`)}
       <div class="price">${CARDS[id].rarity} · press ${i + 1}</div></div>`).join('')}</div>
    <button class="btn" id="skip-reward">Skip — keep the deck lean</button>
  </div>`;
  $screen.querySelectorAll('[data-reward]').forEach((el) => {
    el.onclick = () => takeReward(Number(el.dataset.reward));
  });
  document.getElementById('skip-reward').onclick = () => { sfx.click(); reward = null; renderMap(); };
}
function takeReward(i) {
  const id = reward.choices[i];
  run.deck.push(mkCard(id));
  sfx.gold();
  toast(`${CARDS[id].name} added to your deck.`);
  reward = null;
  renderMap();
}

function renderRest() {
  run.screen = 'rest';
  renderTop();
  const heal = Math.floor(run.maxHp * 0.3);
  $screen.innerHTML = `<div class="panel-wrap">
    <h2>♨ Rest Site</h2>
    <div class="sub">A brazier still burns in the flooded arcade. Rest, or hone a card by its light.</div>
    <div class="choice-row">
      <div class="option-card" id="rest-heal"><div class="oicon">♨</div><h3>Rest</h3>
        <p>Heal ${heal} HP<br>(${run.hp} → ${Math.min(run.maxHp, run.hp + heal)})</p></div>
      <div class="option-card" id="rest-upgrade"><div class="oicon">⚒</div><h3>Upgrade</h3>
        <p>Choose a card in your deck<br>to upgrade it permanently</p></div>
    </div>
  </div>`;
  document.getElementById('rest-heal').onclick = () => {
    run.hp = Math.min(run.maxHp, run.hp + heal);
    sfx.heal(); toast(`You rest. +${heal} HP.`);
    renderMap();
  };
  document.getElementById('rest-upgrade').onclick = renderUpgradePicker;
}
function renderUpgradePicker() {
  const upgradable = run.deck.filter((c) => !c.up && CARDS[c.id].up);
  $screen.innerHTML = `<div class="panel-wrap">
    <h2>⚒ Choose a card to upgrade</h2>
    <div class="deck-grid" style="max-width:980px">${upgradable.map((c) =>
      cardHTML(c, 'mini', `data-upgrade="${c.uid}" title="Upgrade ${eff(c).name}"`, 'cursor:pointer')).join('')
      || '<p class="sub">Every card is already upgraded.</p>'}</div>
    <button class="btn" id="upgrade-back">Back</button>
  </div>`;
  $screen.querySelectorAll('[data-upgrade]').forEach((el) => {
    el.onclick = () => {
      const card = run.deck.find((c) => c.uid === Number(el.dataset.upgrade));
      card.up = true;
      sfx.gold(); toast(`${eff(card).name} + upgraded!`);
      renderMap();
    };
  });
  document.getElementById('upgrade-back').onclick = renderRest;
}

function renderChest() {
  run.screen = 'chest';
  const gold = ri(30, 55);
  const relic = gainRelic();
  run.gold += gold; run.goldEarned += gold;
  renderTop();
  sfx.gold();
  $screen.innerHTML = `<div class="panel-wrap">
    <div class="crown-big">⚜</div>
    <h2>Treasure</h2>
    <div class="sub">Inside a copper strongbox: <b style="color:var(--gold)">◉ ${gold} gold</b>
    ${relic ? `and the <b style="color:var(--gold)">${RELICS[relic].glyph} ${RELICS[relic].name}</b> — ${RELICS[relic].text}` : 'and a handful of polished seeds.'}</div>
    <button class="btn primary" id="chest-go">Onward →</button>
  </div>`;
  document.getElementById('chest-go').onclick = () => { sfx.click(); renderMap(); };
}

function renderShop() {
  run.screen = 'shop';
  if (!shop) {
    shop = {
      cards: draftChoices(3).map((id) => ({ id, price: CARDS[id].rarity === 'rare' ? ri(140, 170) : CARDS[id].rarity === 'uncommon' ? ri(80, 105) : ri(45, 65), sold: false })),
      potion: { id: pick(Object.keys(POTIONS)), price: 50, sold: false },
      removePrice: 75, removed: false,
    };
  }
  renderTop();
  $screen.innerHTML = `<div class="panel-wrap">
    <h2>⚖ The Drowned Merchant</h2>
    <div class="sub">“Cards for coin, ember-bearer. You have <b style="color:var(--gold)">◉ ${run.gold}</b>.”</div>
    <div class="choice-row">${shop.cards.map((item, i) => `<div class="choice">
        ${item.sold ? '<div class="option-card" style="width:196px;height:276px;justify-content:center"><div class="oicon">✓</div><h3>Sold</h3></div>'
          : cardHTML(mkCard(item.id), 'big', `data-shop="${i}" title="Buy ${CARDS[item.id].name}"`)}
        <div class="price">${item.sold ? '—' : `◉ ${item.price}`}</div></div>`).join('')}
      <div class="choice">
        <div class="option-card" id="shop-potion" style="width:196px;height:276px;justify-content:center">
          <div class="oicon">${shop.potion.sold ? '✓' : POTIONS[shop.potion.id].glyph}</div>
          <h3>${shop.potion.sold ? 'Sold' : POTIONS[shop.potion.id].name}</h3>
          <p>${shop.potion.sold ? '' : POTIONS[shop.potion.id].text}</p></div>
        <div class="price">${shop.potion.sold ? '—' : `◉ ${shop.potion.price}`}</div>
      </div>
    </div>
    <div style="display:flex;gap:16px">
      <button class="btn" id="shop-remove" ${shop.removed || run.gold < shop.removePrice ? 'disabled' : ''}>Remove a card from your deck — ◉ ${shop.removePrice}</button>
      <button class="btn primary" id="shop-leave">Leave →</button>
    </div>
  </div>`;
  $screen.querySelectorAll('[data-shop]').forEach((el) => {
    el.onclick = () => {
      const item = shop.cards[Number(el.dataset.shop)];
      if (item.sold || run.gold < item.price) { toast('Not enough gold.'); return; }
      run.gold -= item.price; item.sold = true;
      run.deck.push(mkCard(item.id));
      sfx.gold(); toast(`${CARDS[item.id].name} added to your deck.`);
      renderShop();
    };
  });
  document.getElementById('shop-potion').onclick = () => {
    if (shop.potion.sold) return;
    if (run.gold < shop.potion.price) { toast('Not enough gold.'); return; }
    if (run.potions.length >= 3) { toast('Potion belt full (3).'); return; }
    run.gold -= shop.potion.price; shop.potion.sold = true;
    run.potions.push(shop.potion.id);
    sfx.gold(); renderShop();
  };
  document.getElementById('shop-remove').onclick = renderRemovePicker;
  document.getElementById('shop-leave').onclick = () => { shop = null; sfx.click(); renderMap(); };
}
function renderRemovePicker() {
  $screen.innerHTML = `<div class="panel-wrap">
    <h2>Remove a card — ◉ ${shop.removePrice}</h2>
    <div class="deck-grid" style="max-width:980px">${run.deck.map((c) =>
      cardHTML(c, 'mini', `data-remove="${c.uid}" title="Remove ${eff(c).name}"`, 'cursor:pointer')).join('')}</div>
    <button class="btn" id="remove-back">Back</button>
  </div>`;
  $screen.querySelectorAll('[data-remove]').forEach((el) => {
    el.onclick = () => {
      const i = run.deck.findIndex((c) => c.uid === Number(el.dataset.remove));
      const [gone] = run.deck.splice(i, 1);
      run.gold -= shop.removePrice; shop.removed = true;
      sfx.click(); toast(`${eff(gone).name} removed from your deck.`);
      renderShop();
    };
  });
  document.getElementById('remove-back').onclick = renderShop;
}

// ---------------- run end ----------------
function runStats() {
  const mins = Math.max(1, Math.round((Date.now() - run.startedAt) / 60000));
  return `<div class="stats-line">
    <span>Battles won<br><b>${run.battlesWon}</b></span>
    <span>Cards played<br><b>${run.cardsPlayed}</b></span>
    <span>Deck size<br><b>${run.deck.length}</b></span>
    <span>Gold earned<br><b>◉ ${run.goldEarned}</b></span>
    <span>Time<br><b>${mins} min</b></span>
    <span>Seed<br><b>${SEED}</b></span>
  </div>`;
}
function winRun() {
  run.screen = 'win';
  renderTop();
  sfx.win();
  $screen.innerHTML = `<div class="panel-wrap">
    <div class="crown-big">♛</div>
    <h2>The Queen Falls</h2>
    <div class="sub">The Hollow Queen's crown rolls into the floodwater, and dawn comes
    back to the Verdigris Court. Your ember burns on — <b>${run.hp} HP</b> to spare.</div>
    ${runStats()}
    <button class="btn primary" id="again">▶ &nbsp;Climb again</button>
  </div>`;
  document.getElementById('again').onclick = () => { sfx.play(); newRun(); renderMap(); };
}
function loseRun(cause) {
  if (battle) battle.over = true;
  run.screen = 'lose';
  run.hp = Math.max(0, run.hp);
  renderTop();
  sfx.lose();
  $screen.innerHTML = `<div class="panel-wrap">
    <div class="crown-big" style="color:#5b7a6d;text-shadow:none">♨</div>
    <h2>The Ember Fades</h2>
    <div class="sub">${cause} The court resets its rooms and waits for the next bearer.</div>
    ${runStats()}
    <button class="btn primary" id="again">▶ &nbsp;Try again</button>
  </div>`;
  document.getElementById('again').onclick = () => { sfx.play(); newRun(); renderMap(); };
}

// ---------------- keyboard ----------------
document.addEventListener('keydown', (e) => {
  if (e.key === 'm' || e.key === 'M') { sfx.toggleMute(); renderTop(); return; }
  if (e.key === 'Escape') {
    if ($overlay.classList.contains('show')) hideOverlay();
    else if (battle && battle.selected >= 0) { battle.selected = -1; renderBattle(); }
    return;
  }
  if ($overlay.classList.contains('show')) return;
  if (run.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault(); sfx.play(); newRun(); renderMap(); return;
  }
  if (run.screen === 'reward' && ['1', '2', '3'].includes(e.key)) { takeReward(Number(e.key) - 1); return; }
  if (run.screen !== 'battle' || !battle || battle.busy) return;
  if (e.key === ' ') { e.preventDefault(); endTurn(); return; }
  if (e.key === 'Enter' && battle.selected >= 0) {
    const alive = aliveEnemies();
    if (alive.length) playCard(battle.selected, alive[battle.targetIdx % alive.length].uid);
    return;
  }
  if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && battle.selected >= 0) {
    battle.targetIdx += e.key === 'ArrowRight' ? 1 : -1;
    const alive = aliveEnemies();
    const t = alive[((battle.targetIdx % alive.length) + alive.length) % alive.length];
    if (t) toast(`Target: ${t.def.name} (Enter to strike)`);
    return;
  }
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= battle.hand.length) playCard(n - 1);
});

// ---------------- screenshot staging (?shot=…) ----------------
// Poses the game's own state for cover screenshots; every pixel is the real UI.
function stageShot(kind) {
  newRun();
  if (kind === 'map') {
    const first = run.map[0][1];
    run.current = first.id;
    run.visited.add(first.id);
    run.hp = 58; run.gold = 137;
    run.deck.push(mkCard('flurry'), mkCard('rally'));
    run.relics = ['emberheart'];
    renderMap();
  } else if (kind === 'reward') {
    run.hp = 51; run.gold = 164;
    run.current = run.map[1][0].id;
    run.visited.add(run.current);
    run.deck.push(mkCard('flurry'), mkCard('bulwark'));
    reward = { gold: 24, relic: null, potion: 'bomb', choices: ['execution', 'tempest', 'coronation'], elite: false };
    renderReward();
  } else if (kind === 'boss') {
    run.hp = 47; run.gold = 203;
    run.deck = ['strike', 'guard', 'flurry', 'heavy', 'rally', 'bulwark', 'venom', 'sweep', 'insight', 'mend', 'execution', 'guard', 'strike', 'phalanx']
      .map((id) => mkCard(id));
    run.relics = ['emberheart', 'warbanner'];
    run.potions = ['bomb', 'elixir'];
    const bossNode = nodeById('boss');
    run.current = 'boss'; run.visited.add('boss');
    startBattle(bossNode, ['queen', 'sprout']);
    battle.hand = [mkCard('execution'), mkCard('phalanx'), mkCard('flurry'), mkCard('venom'), mkCard('secondwind')];
    battle.energy = 3; battle.turn = 4; battle.pBlock = 8; battle.pStrength = 2;
    battle.enemies[0].hp = 84;
    battle.enemies[0].intent = { kind: 'attack', n: 8, hits: 2 };
    battle.enemies[1].intent = { kind: 'attack', n: 8 };
    battle.log = 'Her crown glints above the flood.';
    renderBattle();
  } else { // battle (cover)
    run.hp = 64; run.gold = 121;
    run.deck.push(mkCard('flurry'), mkCard('venom'));
    run.relics = ['thorncrown'];
    run.potions = ['tonic', 'bomb'];
    const node = run.map[0][1];
    run.current = node.id; run.visited.add(node.id);
    startBattle(node, ['jester', 'sprout', 'moth']);
    battle.hand = [mkCard('strike'), mkCard('flurry'), mkCard('guard'), mkCard('venom'), mkCard('rally')];
    battle.energy = 3; battle.turn = 2; battle.pBlock = 5; battle.pThorns = 2;
    battle.enemies[0].intent = { kind: 'attack', n: 7 };
    battle.enemies[1].intent = { kind: 'attack', n: 8 };
    battle.enemies[1].poison = 3;
    battle.enemies[2].intent = { kind: 'weak', n: 1 };
    battle.enemies[2].hp = 17;
    battle.log = 'Read their intents. Spend your ember wisely.';
    renderBattle();
  }
}

// Small read-only handle for automated play-testing.
window.__ember = {
  snapshot: () => ({
    screen: run.screen, hp: run.hp, gold: run.gold, deck: run.deck.length,
    battlesWon: run.battlesWon,
    battle: battle && {
      turn: battle.turn, energy: battle.energy, hand: battle.hand.map((c) => c.id),
      draw: battle.drawPile.length, discard: battle.discard.length,
      enemies: battle.enemies.map((e) => ({ kind: e.kind, hp: e.hp, intent: e.intent?.kind })),
    },
  }),
};

const shot = params.get('shot');
if (shot) stageShot(shot);
else { newRun(); renderTitle(); }
