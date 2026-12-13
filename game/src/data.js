// Emberbound: The Verdigris Court — card, enemy, relic and potion tables.
// Every name, number and creature here is original to this game.

// Card fields: cost, type, target ('enemy' | 'all' | 'none'), and any of
// dmg (per hit) + hits, block, draw, energy, poison, weak, vuln (vulnerable),
// strength, dexterity, heal, gold, exhaust (removed for the battle),
// retainHand, thorns. `up` lists the fields an upgraded copy improves.
export const CARDS = {
  strike:    { name: 'Verdigris Strike', cost: 1, type: 'attack', target: 'enemy', rarity: 'starter', glyph: '⚔', hue: 168, dmg: 6, up: { dmg: 9 },
               text: 'Deal 6 damage.' },
  guard:     { name: 'Copper Guard', cost: 1, type: 'skill', target: 'none', rarity: 'starter', glyph: '⛨', hue: 32, block: 5, up: { block: 8 },
               text: 'Gain 5 Block.' },
  jab:       { name: 'Thorn Jab', cost: 0, type: 'attack', target: 'enemy', rarity: 'common', glyph: '✦', hue: 130, dmg: 3, poison: 2, up: { dmg: 4, poison: 3 },
               text: 'Deal 3 damage. Apply 2 Poison.' },
  flurry:    { name: 'Petal Flurry', cost: 1, type: 'attack', target: 'enemy', rarity: 'common', glyph: '❀', hue: 330, dmg: 3, hits: 3, up: { dmg: 4 },
               text: 'Deal 3 damage 3 times.' },
  sweep:     { name: 'Court Sweep', cost: 1, type: 'attack', target: 'all', rarity: 'common', glyph: '≋', hue: 190, dmg: 5, up: { dmg: 8 },
               text: 'Deal 5 damage to ALL enemies.' },
  bulwark:   { name: 'Garden Bulwark', cost: 2, type: 'skill', target: 'none', rarity: 'common', glyph: '⬢', hue: 150, block: 11, up: { block: 15 },
               text: 'Gain 11 Block.' },
  insight:   { name: 'Mirror Insight', cost: 1, type: 'skill', target: 'none', rarity: 'common', glyph: '◐', hue: 210, draw: 2, up: { draw: 3 },
               text: 'Draw 2 cards.' },
  venom:     { name: 'Nightshade Vial', cost: 1, type: 'skill', target: 'enemy', rarity: 'common', glyph: '☠', hue: 95, poison: 5, up: { poison: 8 },
               text: 'Apply 5 Poison.' },
  sap:       { name: 'Sap Strength', cost: 1, type: 'skill', target: 'enemy', rarity: 'common', glyph: '◍', hue: 260, weak: 2, vuln: 1, up: { weak: 3, vuln: 2 },
               text: 'Apply 2 Weak and 1 Vulnerable.' },
  rally:     { name: 'Ember Rally', cost: 1, type: 'power', target: 'none', rarity: 'uncommon', glyph: '♨', hue: 18, strength: 2, up: { strength: 3 },
               text: 'Gain 2 Strength.' },
  footwork:  { name: 'Duelist Footwork', cost: 1, type: 'power', target: 'none', rarity: 'uncommon', glyph: '♞', hue: 45, dexterity: 2, up: { dexterity: 3 },
               text: 'Gain 2 Dexterity.' },
  riposte:   { name: 'Thorn Riposte', cost: 1, type: 'skill', target: 'none', rarity: 'uncommon', glyph: '✜', hue: 120, block: 6, thorns: 3, up: { block: 9, thorns: 4 },
               text: 'Gain 6 Block and 3 Thorns.' },
  surge:     { name: 'Cinder Surge', cost: 0, type: 'skill', target: 'none', rarity: 'uncommon', glyph: '↯', hue: 38, energy: 2, exhaust: true, up: { energy: 3 },
               text: 'Gain 2 Energy. Exhaust.' },
  mend:      { name: 'Hearth Mend', cost: 1, type: 'skill', target: 'none', rarity: 'uncommon', glyph: '✚', hue: 350, heal: 6, exhaust: true, up: { heal: 10 },
               text: 'Heal 6 HP. Exhaust.' },
  heavy:     { name: 'Anvil Drop', cost: 2, type: 'attack', target: 'enemy', rarity: 'uncommon', glyph: '⬣', hue: 220, dmg: 16, up: { dmg: 22 },
               text: 'Deal 16 damage.' },
  drain:     { name: 'Leeching Bloom', cost: 1, type: 'attack', target: 'enemy', rarity: 'uncommon', glyph: '❧', hue: 300, dmg: 7, heal: 3, up: { dmg: 10, heal: 4 },
               text: 'Deal 7 damage. Heal 3 HP.' },
  shatter:   { name: 'Glasshouse Shatter', cost: 2, type: 'attack', target: 'all', rarity: 'uncommon', glyph: '✧', hue: 185, dmg: 9, vuln: 1, up: { dmg: 12 },
               text: 'Deal 9 damage to ALL enemies. Apply 1 Vulnerable to ALL.' },
  gamble:    { name: 'Courtier Gamble', cost: 0, type: 'skill', target: 'none', rarity: 'uncommon', glyph: '⚄', hue: 55, draw: 2, gold: 12, exhaust: true, up: { draw: 3 },
               text: 'Draw 2 cards. Gain 12 gold. Exhaust.' },
  phalanx:   { name: 'Verdigris Phalanx', cost: 2, type: 'skill', target: 'none', rarity: 'rare', glyph: '♜', hue: 165, block: 8, draw: 1, retainHand: true, up: { block: 12 },
               text: 'Gain 8 Block. Draw 1 card. Retain your hand this turn.' },
  execution: { name: 'Final Verdict', cost: 3, type: 'attack', target: 'enemy', rarity: 'rare', glyph: '♛', hue: 280, dmg: 24, up: { dmg: 32 },
               text: 'Deal 24 damage.' },
  tempest:   { name: 'Petal Tempest', cost: 2, type: 'attack', target: 'all', rarity: 'rare', glyph: '✿', hue: 320, dmg: 4, hits: 3, up: { dmg: 5 },
               text: 'Deal 4 damage 3 times to ALL enemies.' },
  plague:    { name: 'Plague Garden', cost: 2, type: 'skill', target: 'all', rarity: 'rare', glyph: '☣', hue: 85, poison: 6, up: { poison: 9 },
               text: 'Apply 6 Poison to ALL enemies.' },
  coronation:{ name: 'Coronation', cost: 2, type: 'power', target: 'none', rarity: 'rare', glyph: '♔', hue: 48, strength: 2, dexterity: 2, up: { strength: 3, dexterity: 3 },
               text: 'Gain 2 Strength and 2 Dexterity.' },
  secondwind:{ name: 'Second Wind', cost: 1, type: 'skill', target: 'none', rarity: 'rare', glyph: '♻', hue: 140, energy: 1, draw: 2, up: { draw: 3 },
               text: 'Gain 1 Energy. Draw 2 cards.' },
};

export const STARTER_DECK = [
  'strike', 'strike', 'strike', 'strike', 'strike',
  'guard', 'guard', 'guard', 'guard',
  'jab', 'sweep',
];

// Enemy moves are picked in order (then shuffled by seed offset): each move is
// { kind, n } — attack n, block n, buff (+strength), weak/vuln on the player,
// poison on the player, heal n, or summon a minion (boss only).
export const ENEMIES = {
  sprout: { name: 'Bramble Sprout', hp: [24, 30], shape: 'sprout', body: '#3f9e6e', dark: '#1d5c3d', accent: '#b7e26b',
            moves: [{ kind: 'attack', n: 6 }, { kind: 'attack', n: 8 }, { kind: 'block', n: 6 }] },
  moth:   { name: 'Gilded Moth', hp: [20, 26], shape: 'moth', body: '#d9a441', dark: '#8a5a1d', accent: '#ffe9a8',
            moves: [{ kind: 'attack', n: 5 }, { kind: 'weak', n: 1 }, { kind: 'attack', n: 9 }] },
  snail:  { name: 'Copper Snail', hp: [34, 42], shape: 'snail', body: '#b87333', dark: '#6e3f16', accent: '#ffd9a0',
            moves: [{ kind: 'block', n: 9 }, { kind: 'attack', n: 7 }, { kind: 'attack', n: 11 }] },
  jester: { name: 'Porcelain Jester', hp: [30, 38], shape: 'jester', body: '#e8e3d5', dark: '#5b4a68', accent: '#c94f6d',
            moves: [{ kind: 'attack', n: 7 }, { kind: 'vuln', n: 1 }, { kind: 'attack', n: 6 }, { kind: 'buff', n: 2 }] },
  hound:  { name: 'Thorn Hound', hp: [28, 36], shape: 'hound', body: '#4a6b4f', dark: '#24382a', accent: '#e4572e',
            moves: [{ kind: 'attack', n: 4, hits: 2 }, { kind: 'attack', n: 10 }, { kind: 'attack', n: 4, hits: 2 }] },
  widow:  { name: 'Glass Widow', hp: [26, 34], shape: 'widow', body: '#2e2a3a', dark: '#14121d', accent: '#9fd8e8',
            moves: [{ kind: 'poison', n: 3 }, { kind: 'attack', n: 8 }, { kind: 'block', n: 8 }] },
  knight: { name: 'Verdigris Knight', hp: [52, 62], shape: 'knight', body: '#2f8f7a', dark: '#14532d', accent: '#f2c14e', elite: true,
            moves: [{ kind: 'attack', n: 11 }, { kind: 'block', n: 12 }, { kind: 'attack', n: 7, hits: 2 }, { kind: 'buff', n: 2 }] },
  queen:  { name: 'The Hollow Queen', hp: [105, 105], shape: 'queen', body: '#3b2d5c', dark: '#1c1433', accent: '#f2c14e', boss: true,
            moves: [{ kind: 'attack', n: 12 }, { kind: 'summon', n: 1 }, { kind: 'attack', n: 8, hits: 2 },
                    { kind: 'vuln', n: 1 }, { kind: 'attack', n: 14 }, { kind: 'block', n: 14 }] },
};

export const RELICS = {
  emberheart: { name: 'Ember Heart', glyph: '♥', text: 'Heal 4 HP after every battle.' },
  brasskey:   { name: 'Brass Key', glyph: '⚿', text: 'Start each battle with 8 Block.' },
  thorncrown: { name: 'Thorn Crown', glyph: '♕', text: 'Start each battle with 2 Thorns.' },
  warbanner:  { name: 'War Banner', glyph: '⚑', text: 'Start each battle with 1 Strength.' },
  deeppocket: { name: 'Deep Pocket', glyph: '◉', text: 'Draw 1 extra card on turn 1.' },
  gildedseed: { name: 'Gilded Seed', glyph: '✿', text: 'Gain 15 extra gold after every battle.' },
};

export const POTIONS = {
  tonic:  { name: 'Ember Tonic', glyph: '⚗', text: 'Heal 14 HP.' },
  bomb:   { name: 'Cinder Bomb', glyph: '✸', text: 'Deal 14 damage to ALL enemies.' },
  elixir: { name: 'Swift Elixir', glyph: '↯', text: 'Gain 2 Energy and draw 2 cards.' },
};

// Room types on the map. `icon` is drawn on the node, `label` in the legend.
export const ROOMS = {
  battle: { icon: '⚔', label: 'Battle' },
  elite:  { icon: '♞', label: 'Elite' },
  rest:   { icon: '♨', label: 'Rest site' },
  chest:  { icon: '⚜', label: 'Treasure' },
  shop:   { icon: '⚖', label: 'Shop' },
  boss:   { icon: '♛', label: 'The Hollow Queen' },
};
