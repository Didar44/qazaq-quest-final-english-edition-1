
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './styles.css';

const GAME_TITLE = 'Qazaq Quest';
const GAME_SUBTITLE = 'Khan Chase';
const ASSETS = {
  poster: '/assets/hero-poster.png',
  menu: '/assets/menu-art.png',
  gameplay: '/assets/gameplay-steppe.png',
  bazaar: '/assets/bazaar-choice.png',
  boss: '/assets/boss-jalmauyz.png',
  characters: '/assets/characters.png'
};

const AUDIO = {
  coin: '/assets/audio/coin.mp3',
  error: '/assets/audio/error.mp3',
  victory: '/assets/audio/victory.mp3',
  ambient: '/assets/audio/ambient.mp3'
};

let ambientAudio = null;
const sfxPool = {};

function getSavedAudioSettings() {
  try {
    const save = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    return {
      audioMuted: Boolean(save?.settings?.audioMuted),
      sfxVolume: Number.isFinite(save?.settings?.sfxVolume) ? save.settings.sfxVolume : 0.9,
      musicVolume: Number.isFinite(save?.settings?.musicVolume) ? save.settings.musicVolume : 0.28
    };
  } catch (_e) {
    return { audioMuted: false, sfxVolume: 0.9, musicVolume: 0.28 };
  }
}

function preloadAudio() {
  if (typeof window === 'undefined') return;
  Object.entries(AUDIO).forEach(([key, src]) => {
    if (!sfxPool[key]) {
      const audio = new Audio(src);
      audio.preload = 'auto';
      if (key === 'ambient') audio.loop = true;
      sfxPool[key] = audio;
    }
  });
}

function playSfx(name, volume = 1) {
  if (typeof window === 'undefined') return;
  const settings = getSavedAudioSettings();
  if (settings.audioMuted) return;
  const src = AUDIO[name];
  if (!src) return;
  try {
    const audio = new Audio(src);
    audio.volume = Math.max(0, Math.min(1, settings.sfxVolume * volume));
    audio.play().catch(() => {});
  } catch (_e) {}
}

function startAmbientMusic() {
  if (typeof window === 'undefined') return;
  const settings = getSavedAudioSettings();
  if (settings.audioMuted) return;
  try {
    if (!ambientAudio) {
      ambientAudio = new Audio(AUDIO.ambient);
      ambientAudio.loop = true;
      ambientAudio.preload = 'auto';
    }
    ambientAudio.volume = Math.max(0, Math.min(1, settings.musicVolume));
    ambientAudio.play().catch(() => {});
  } catch (_e) {}
}

function stopAmbientMusic() {
  if (ambientAudio) {
    ambientAudio.pause();
    ambientAudio.currentTime = 0;
  }
}

function applyAudioSettings() {
  const settings = getSavedAudioSettings();
  if (ambientAudio) {
    ambientAudio.volume = Math.max(0, Math.min(1, settings.musicVolume));
    if (settings.audioMuted) ambientAudio.pause();
  }
}


const WORLD_W = 900;
const WORLD_H = 520;
const GROUND = 430;
const GRAVITY = 1750;
const BEST_KEY = 'batyr-kose-best';
const SAVE_KEY = 'batyr-kose-save';
const GHOST_KEY = 'qazaq-quest-ghost-runs';
const RUNS_KEY = 'qazaq-quest-run-history';

const LEVELS = [
  {
    id: 1,
    title: 'LEVEL 1-1',
    subtitle: 'ESCAPE THE ENEMY!',
    mission: 'Reach the finish and collect 30 coins!',
    targetCoins: 30,
    length: 2850,
    theme: 'steppe',
    enemies: [
      { x: 760, type: 'guard' },
      { x: 1280, type: 'bay' },
      { x: 1720, type: 'wife' },
      { x: 2260, type: 'wolf' }
    ],
    platforms: [
      { x: 0, y: 430, w: 540, h: 70 },
      { x: 660, y: 390, w: 320, h: 110 },
      { x: 1120, y: 360, w: 300, h: 140 },
      { x: 1540, y: 400, w: 420, h: 100 },
      { x: 2140, y: 350, w: 340, h: 150 },
      { x: 2620, y: 410, w: 420, h: 90 }
    ],
    coins: [
      [620, 330], [690, 310], [760, 300], [830, 310], [900, 330],
      [1180, 295], [1260, 275], [1340, 295], [1610, 340], [1690, 320], [1770, 320],
      [2200, 290], [2280, 270], [2360, 290], [2680, 350], [2760, 330], [2840, 350]
    ],
    traps: [
      { x: 1010, y: 400, w: 72, h: 30 },
      { x: 1990, y: 400, w: 88, h: 30 }
    ]
  },
  {
    id: 2,
    title: 'LEVEL 1-2',
    subtitle: 'CROSS THE BAZAAR!',
    mission: 'Avoid obstacles and collect 45 coins!',
    targetCoins: 45,
    length: 3300,
    theme: 'bazaar',
    enemies: [
      { x: 680, type: 'guard' },
      { x: 1100, type: 'potter' },
      { x: 1550, type: 'bay' },
      { x: 2050, type: 'wife' },
      { x: 2520, type: 'guard' }
    ],
    platforms: [
      { x: 0, y: 430, w: 500, h: 70 },
      { x: 590, y: 375, w: 420, h: 125 },
      { x: 1110, y: 420, w: 360, h: 80 },
      { x: 1570, y: 340, w: 360, h: 160 },
      { x: 2070, y: 395, w: 370, h: 105 },
      { x: 2570, y: 350, w: 400, h: 150 },
      { x: 3060, y: 415, w: 360, h: 85 }
    ],
    coins: [
      [590, 310], [660, 285], [730, 285], [800, 310], [1160, 350], [1240, 330],
      [1640, 280], [1720, 260], [1800, 280], [2140, 330], [2220, 305], [2300, 330],
      [2640, 290], [2720, 270], [2800, 270], [2880, 290], [3120, 355], [3200, 335]
    ],
    traps: [
      { x: 520, y: 400, w: 70, h: 30 },
      { x: 1490, y: 400, w: 80, h: 30 },
      { x: 2450, y: 400, w: 90, h: 30 }
    ]
  },
  {
    id: 3,
    title: 'LEVEL 1-3',
    subtitle: 'ESCAPE THE BAI!',
    mission: 'Reach the finish and survive the chase!',
    targetCoins: 55,
    length: 3900,
    theme: 'sunset',
    enemies: [
      { x: 700, type: 'wolf' },
      { x: 1040, type: 'guard' },
      { x: 1480, type: 'bay' },
      { x: 1850, type: 'wife' },
      { x: 2250, type: 'wolf' },
      { x: 2750, type: 'bay' },
      { x: 3280, type: 'guard' }
    ],
    platforms: [
      { x: 0, y: 430, w: 480, h: 70 },
      { x: 620, y: 380, w: 300, h: 120 },
      { x: 1030, y: 345, w: 300, h: 155 },
      { x: 1450, y: 415, w: 330, h: 85 },
      { x: 1930, y: 360, w: 360, h: 140 },
      { x: 2390, y: 410, w: 330, h: 90 },
      { x: 2860, y: 335, w: 360, h: 165 },
      { x: 3390, y: 400, w: 520, h: 100 }
    ],
    coins: [
      [620, 320], [700, 300], [780, 320], [1040, 285], [1120, 260], [1200, 285],
      [1500, 350], [1580, 330], [1660, 350], [1980, 300], [2060, 280], [2140, 300],
      [2440, 355], [2520, 335], [2600, 355], [2910, 275], [2990, 255], [3070, 275],
      [3450, 340], [3530, 320], [3610, 340]
    ],
    traps: [
      { x: 530, y: 400, w: 84, h: 30 },
      { x: 1360, y: 400, w: 84, h: 30 },
      { x: 2300, y: 400, w: 84, h: 30 },
      { x: 3250, y: 400, w: 84, h: 30 }
    ]
  },
  {
    id: 4,
    title: 'LEVEL 2-1',
    subtitle: 'TRAVEL TO THE FUTURE!',
    mission: 'Escape AI drones and collect 70 coins!',
    targetCoins: 70,
    length: 4300,
    theme: 'future',
    enemies: [
      { x: 760, type: 'drone' },
      { x: 1320, type: 'robot' },
      { x: 1850, type: 'bay' },
      { x: 2350, type: 'drone' },
      { x: 2890, type: 'robot' },
      { x: 3500, type: 'wife' }
    ],
    platforms: [
      { x: 0, y: 430, w: 560, h: 70 },
      { x: 700, y: 365, w: 360, h: 135 },
      { x: 1180, y: 405, w: 320, h: 95 },
      { x: 1620, y: 330, w: 340, h: 170 },
      { x: 2120, y: 390, w: 420, h: 110 },
      { x: 2720, y: 345, w: 360, h: 155 },
      { x: 3240, y: 400, w: 360, h: 100 },
      { x: 3780, y: 365, w: 540, h: 135 }
    ],
    coins: [
      [700, 310], [780, 285], [860, 285], [940, 310], [1220, 340], [1300, 320],
      [1660, 270], [1740, 250], [1820, 270], [2160, 330], [2240, 310], [2320, 310], [2400, 330],
      [2760, 285], [2840, 265], [2920, 265], [3000, 285], [3280, 345], [3360, 325],
      [3820, 300], [3900, 280], [3980, 300]
    ],
    traps: [
      { x: 1100, y: 400, w: 85, h: 30 },
      { x: 2000, y: 400, w: 85, h: 30 },
      { x: 2580, y: 400, w: 100, h: 30 },
      { x: 3660, y: 400, w: 100, h: 30 }
    ]
  }
];


const EXTRA_LEVELS = [
  {
    id: 5,
    title: 'LEVEL 2-2',
    subtitle: 'MOUNTAIN PATH!',
    mission: 'Pass the AI trap on the Shymbulak road!',
    targetCoins: 78,
    length: 4700,
    theme: 'future',
    enemies: [
      { x: 760, type: 'drone' }, { x: 1320, type: 'wolf' }, { x: 1800, type: 'guard' },
      { x: 2380, type: 'robot' }, { x: 2920, type: 'drone' }, { x: 3550, type: 'bay' }
    ],
    platforms: [
      { x: 0, y: 430, w: 520, h: 70 }, { x: 680, y: 360, w: 350, h: 140 },
      { x: 1180, y: 410, w: 380, h: 90 }, { x: 1720, y: 330, w: 350, h: 170 },
      { x: 2250, y: 395, w: 430, h: 105 }, { x: 2860, y: 345, w: 390, h: 155 },
      { x: 3420, y: 410, w: 360, h: 90 }, { x: 3970, y: 350, w: 540, h: 150 }
    ],
    coins: [[700,300],[780,280],[860,300],[1240,340],[1320,320],[1780,265],[1860,245],[1940,265],[2320,330],[2400,310],[2480,330],[2920,280],[3000,260],[3080,280],[3500,350],[3580,330],[4040,300],[4120,280],[4200,300]],
    traps: [{ x: 560, y: 400, w: 90, h: 30 }, { x: 1610, y: 400, w: 90, h: 30 }, { x: 2730, y: 400, w: 100, h: 30 }, { x: 3820, y: 400, w: 110, h: 30 }]
  },
  {
    id: 6,
    title: 'LEVEL 2-3',
    subtitle: 'NEON BAZAAR!',
    mission: 'Collect 90 coins and 1 gem in the bazaar!',
    targetCoins: 90,
    length: 5200,
    theme: 'bazaar',
    enemies: [
      { x: 820, type: 'potter' }, { x: 1260, type: 'guard' }, { x: 1760, type: 'bay' },
      { x: 2360, type: 'wife' }, { x: 2980, type: 'wolf' }, { x: 3620, type: 'guard' }, { x: 4300, type: 'drone' }
    ],
    platforms: [
      { x: 0, y: 430, w: 520, h: 70 }, { x: 620, y: 380, w: 420, h: 120 },
      { x: 1160, y: 345, w: 360, h: 155 }, { x: 1670, y: 405, w: 420, h: 95 },
      { x: 2250, y: 360, w: 420, h: 140 }, { x: 2840, y: 405, w: 380, h: 95 },
      { x: 3400, y: 335, w: 460, h: 165 }, { x: 4100, y: 390, w: 620, h: 110 }
    ],
    coins: [[650,315],[730,295],[810,295],[890,315],[1190,280],[1270,260],[1350,280],[1710,345],[1790,325],[1870,345],[2290,300],[2370,280],[2450,300],[2890,345],[2970,325],[3050,345],[3450,275],[3530,255],[3610,275],[4150,330],[4230,310],[4310,330]],
    traps: [{ x: 535, y: 400, w: 80, h: 30 }, { x: 1550, y: 400, w: 90, h: 30 }, { x: 2120, y: 400, w: 90, h: 30 }, { x: 3260, y: 400, w: 110, h: 30 }, { x: 3920, y: 400, w: 120, h: 30 }]
  },
  {
    id: 7,
    title: 'LEVEL 3-1',
    subtitle: 'AI KHAN CASTLE!',
    mission: 'Reach the castle and defeat the AI Khan guards!',
    targetCoins: 105,
    length: 5900,
    theme: 'sunset',
    enemies: [
      { x: 760, type: 'guard' }, { x: 1320, type: 'drone' }, { x: 1880, type: 'bay' },
      { x: 2480, type: 'robot' }, { x: 3100, type: 'wolf' }, { x: 3740, type: 'guard' }, { x: 4520, type: 'bay' }
    ],
    platforms: [
      { x: 0, y: 430, w: 540, h: 70 }, { x: 690, y: 365, w: 360, h: 135 },
      { x: 1200, y: 405, w: 390, h: 95 }, { x: 1740, y: 330, w: 420, h: 170 },
      { x: 2360, y: 390, w: 450, h: 110 }, { x: 3000, y: 345, w: 420, h: 155 },
      { x: 3620, y: 400, w: 420, h: 100 }, { x: 4260, y: 330, w: 440, h: 170 }, { x: 4970, y: 390, w: 680, h: 110 }
    ],
    coins: [[700,305],[780,285],[860,305],[1250,340],[1330,320],[1810,265],[1890,245],[1970,265],[2420,330],[2500,310],[2580,330],[3060,285],[3140,265],[3220,285],[3680,340],[3760,320],[4340,265],[4420,245],[4500,265],[5030,330],[5110,310],[5190,330]],
    traps: [{ x: 560, y: 400, w: 90, h: 30 }, { x: 1610, y: 400, w: 90, h: 30 }, { x: 2220, y: 400, w: 110, h: 30 }, { x: 2860, y: 400, w: 120, h: 30 }, { x: 4100, y: 400, w: 130, h: 30 }, { x: 4800, y: 400, w: 130, h: 30 }]
  },
  {
    id: 8,
    title: 'FINAL',
    subtitle: 'JALMAUYZ BATTLE!',
    mission: 'Survive the final world and reach the finish!',
    targetCoins: 120,
    length: 6600,
    theme: 'future',
    enemies: [
      { x: 900, type: 'drone' }, { x: 1450, type: 'robot' }, { x: 2050, type: 'wolf' },
      { x: 2700, type: 'guard' }, { x: 3400, type: 'bay' }, { x: 4200, type: 'drone' }, { x: 5100, type: 'robot' }
    ],
    platforms: [
      { x: 0, y: 430, w: 560, h: 70 }, { x: 740, y: 355, w: 390, h: 145 },
      { x: 1290, y: 405, w: 390, h: 95 }, { x: 1840, y: 330, w: 460, h: 170 },
      { x: 2520, y: 395, w: 450, h: 105 }, { x: 3160, y: 340, w: 460, h: 160 },
      { x: 3840, y: 410, w: 440, h: 90 }, { x: 4480, y: 325, w: 450, h: 175 }, { x: 5260, y: 390, w: 760, h: 110 }
    ],
    coins: [[760,300],[840,280],[920,300],[1350,340],[1430,320],[1910,265],[1990,245],[2070,265],[2580,330],[2660,310],[2740,330],[3220,280],[3300,260],[3380,280],[3910,350],[3990,330],[4540,260],[4620,240],[4700,260],[5340,330],[5420,310],[5500,330],[5580,310]],
    traps: [{ x: 600, y: 400, w: 100, h: 30 }, { x: 1160, y: 400, w: 100, h: 30 }, { x: 2380, y: 400, w: 120, h: 30 }, { x: 3020, y: 400, w: 120, h: 30 }, { x: 4300, y: 400, w: 140, h: 30 }, { x: 5050, y: 400, w: 150, h: 30 }]
  }
];
LEVELS.push(...EXTRA_LEVELS);

const POWER_SHOP = [
  { id: 'speed', name: 'Speed', icon: '👟', desc: 'The hero runs faster', cost: 0 },
  { id: 'magnet', name: 'Magnet Power', icon: '🧲', desc: 'Coins are pulled closer', cost: 80 },
  { id: 'shield', name: 'Shield Protection', icon: '🛡️', desc: 'Blocks one hit', cost: 120 },
  { id: 'wing', name: 'Wing Jump', icon: '🪽', desc: 'Unlocks double jump', cost: 150 },
  { id: 'slowmo', name: 'Slow Time', icon: '⏳', desc: 'Reduces danger during AI events', cost: 180 }
];

const SKINS = [
  { id: 'classic', name: 'Qazaq Batyr', price: 0, color: '#d7822a', hat: '#173b30', role: 'balanced', ability: '+balanced start' },
  { id: 'khan', name: 'Prince Outfit', price: 120, color: '#1c72a2', hat: '#172742', role: 'royal', ability: '+score style' },
  { id: 'sport', name: 'Athlete', price: 180, color: '#cf243f', hat: '#e92d2d', role: 'speed', ability: '+movement speed' },
  { id: 'future', name: 'Modern Look', price: 220, color: '#3e8754', hat: '#2a2d38', role: 'tech', ability: '+AI energy' },
  { id: 'nomad', name: 'Nomad Ranger', price: 260, color: '#8c5a2d', hat: '#2a2012', role: 'survival', ability: '+shield chance' },
  { id: 'samurai', name: 'Steppe Samurai', price: 320, color: '#7d1f36', hat: '#101927', role: 'attack', ability: '+enemy score' },
  { id: 'cyber', name: 'Cyber Batyr', price: 390, color: '#28b3d7', hat: '#08253a', role: 'dash', ability: '+dash recharge' },
  { id: 'golden', name: 'Golden Shapan', price: 470, color: '#d6a431', hat: '#5b3510', role: 'coin', ability: '+coin bonus' },
  { id: 'turan', name: 'Turan Guardian', price: 540, color: '#225d48', hat: '#0f2f26', role: 'tank', ability: '+extra heart' },
  { id: 'shadow', name: 'Shadow Trickster', price: 620, color: '#35234f', hat: '#12091f', role: 'stealth', ability: '+trap dodge' },
  { id: 'alatau', name: 'Alatau Rider', price: 700, color: '#4a83b8', hat: '#1a355a', role: 'jump', ability: '+higher jump' },
  { id: 'legend', name: 'Legend Skin', price: 900, color: '#ee6b2e', hat: '#181a2f', role: 'legend', ability: '+all bonuses small' }
];

const COMPANIONS = [
  { id: 'botai', name: 'Botai Drone', icon: '🤖', price: 0, desc: 'AI hint and small energy regen', bonus: 'energy' },
  { id: 'tulpar', name: 'Tulpar', icon: '🐎', price: 140, desc: 'Dash starts stronger', bonus: 'dash' },
  { id: 'samruk', name: 'Samruk', icon: '🦅', price: 180, desc: 'Higher jump on hard levels', bonus: 'jump' },
  { id: 'barys', name: 'Barys', icon: '🐆', price: 220, desc: 'Attack score bonus', bonus: 'attack' },
  { id: 'kumis', name: 'Kumis Spirit', icon: '🥛', price: 260, desc: 'More coin score', bonus: 'coins' },
  { id: 'shanyrak', name: 'Shanyraq Shield', icon: '🛡️', price: 320, desc: 'One extra shield at start', bonus: 'shield' },
  { id: 'dombra', name: 'Dombra Echo', icon: '🎵', price: 380, desc: 'Combo lasts longer', bonus: 'combo' },
  { id: 'aiwolf', name: 'AI Wolf', icon: '🐺', price: 460, desc: 'Slows AI Heat', bonus: 'heat' }
];

const TALENTS = [
  { id: 'guardian', name: 'Guardian Start', icon: '🛡️', cost: 1, tier: 1, type: 'Defense', desc: 'Start every run with a shield' },
  { id: 'energy_core', name: 'Energy Core', icon: '⚡', cost: 1, tier: 1, type: 'Skill', desc: 'Max energy becomes 130' },
  { id: 'double_jump', name: 'Double Jump', icon: '🪽', cost: 1, tier: 1, type: 'Movement', desc: 'Unlock double jump without buying wings' },
  { id: 'magnet_mind', name: 'Magnet Mind', icon: '🧲', cost: 1, tier: 1, type: 'Coins', desc: 'Coins pull from a larger distance' },

  { id: 'heart_plus', name: 'Extra Heart', icon: '❤️', cost: 2, tier: 2, type: 'Defense', desc: 'Start with 4 hearts' },
  { id: 'coin_master', name: 'Coin Master', icon: '🪙', cost: 2, tier: 2, type: 'Coins', desc: '+25% coin score' },
  { id: 'combo_keeper', name: 'Combo Keeper', icon: '🔥', cost: 2, tier: 2, type: 'Score', desc: 'Hit damage keeps half combo instead of full reset' },
  { id: 'trick_cooldown', name: 'Fast Tricks', icon: '🎭', cost: 2, tier: 2, type: 'AI', desc: 'AI trick challenge appears faster' },

  { id: 'dash_master', name: 'Dash Master', icon: '💨', cost: 3, tier: 3, type: 'Movement', desc: 'Dash cooldown reduced and dash costs less energy' },
  { id: 'shockwave_dash', name: 'Shockwave Dash', icon: '🌊', cost: 3, tier: 3, type: 'Attack', desc: 'Batyr Dash damages nearby enemies' },
  { id: 'heat_control', name: 'AI Heat Control', icon: '❄️', cost: 3, tier: 3, type: 'AI', desc: 'AI Heat grows slower' },
  { id: 'gem_finder', name: 'Gem Finder', icon: '💎', cost: 3, tier: 3, type: 'Rewards', desc: 'Adds an extra hidden gem to each level' },

  { id: 'boss_slayer', name: 'Boss Slayer', icon: '⚔️', cost: 4, tier: 4, type: 'Attack', desc: 'More damage to bosses' },
  { id: 'phoenix_revive', name: 'Phoenix Revive', icon: '🔥', cost: 4, tier: 4, type: 'Defense', desc: 'Once per run revive with 1 heart and shield' },
  { id: 'time_slow', name: 'Time Slow', icon: '⏳', cost: 4, tier: 4, type: 'Control', desc: 'Enemies move slower during AI events' },
  { id: 'ai_hacker', name: 'AI Hacker', icon: '👾', cost: 5, tier: 5, type: 'Legend', desc: 'AI events and Heat enemies are delayed' },
  { id: 'treasure_rain', name: 'Treasure Rain', icon: '🌧️', cost: 5, tier: 5, type: 'Legend', desc: 'Start each level with a bonus coin rain' },
  { id: 'trap_phantom', name: 'Trap Phantom', icon: '👻', cost: 5, tier: 5, type: 'Legend', desc: 'Chance to phase through traps safely' }
];

const CHAPTERS = [
  { id: 'steppe', title: 'Steppe Saga', text: 'Classic Kazakh fantasy levels with yurts, mountains and trick choices.', icon: '🏕️' },
  { id: 'bazaar', title: 'Bazaar Chaos', text: 'Fast neon bazaar levels with more enemies and coin routes.', icon: '🏺' },
  { id: 'future', title: 'Future Kazakhstan', text: 'Cyber levels with drones, AI Khan glitches and boss alerts.', icon: '🌆' },
  { id: 'legend', title: 'Legend Finale', text: 'Final Jalmauyz boss path and elite mission rewards.', icon: '🐉' }
];



function loadSave() {
  try {
    return JSON.parse(localStorage.getItem(SAVE_KEY)) || {};
  } catch (_e) {
    return {};
  }
}

function saveGame(data) {
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
}

function loadJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback;
  } catch (_e) {
    return fallback;
  }
}

function saveJson(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function createMission(level) {
  const missionSet = [
    {
      id: 'coin-hunter',
      title: 'Coin Hunter',
      text: `Collect at least ${Math.min(level.targetCoins, 35)} coins`,
      check: (g) => g.coins.filter(c => c.taken).length >= Math.min(level.targetCoins, 35),
      reward: 450
    },
    {
      id: 'trick-master',
      title: 'Trick Master',
      text: 'Use 2 trick choices',
      check: (g) => (g.metrics?.tricksUsed || 0) >= 2,
      reward: 600
    },
    {
      id: 'combo-run',
      title: 'Combo Run',
      text: 'Reach x3 combo',
      check: (g) => (g.combo || 1) >= 3,
      reward: 500
    },
    {
      id: 'clean-finish',
      title: 'Clean Finish',
      text: 'Finish with 2+ hearts',
      check: (g) => g.player.lives >= 2 && g.player.x > g.level.length - 260,
      reward: 800
    },
    {
      id: 'batyr-dash',
      title: 'Batyr Dash',
      text: 'Use Batyr Dash once',
      check: (g) => (g.metrics?.dashUsed || 0) >= 1,
      reward: 350
    }
  ];
  const today = new Date().toISOString().slice(0, 10);
  const seed = [...today].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) + level.id * 7;
  return missionSet[seed % missionSet.length];
}

function missionComplete(g) {
  try {
    return Boolean(g.dailyMission?.check?.(g));
  } catch (_e) {
    return false;
  }
}

function recordRunHistory(result) {
  const old = loadJson(RUNS_KEY, []);
  const next = [{ ...result, date: new Date().toLocaleString() }, ...old].slice(0, 8);
  saveJson(RUNS_KEY, next);
}

function saveGhostRun(levelId, score, ghostPath) {
  const ghosts = loadJson(GHOST_KEY, {});
  const old = ghosts[levelId];
  if (!old || score >= old.score) {
    ghosts[levelId] = { score, path: ghostPath.slice(0, 260), savedAt: Date.now() };
    saveJson(GHOST_KEY, ghosts);
    return true;
  }
  return false;
}

function loadGhostRun(levelId) {
  const ghosts = loadJson(GHOST_KEY, {});
  return ghosts[levelId]?.path || [];
}


function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function hit(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

const canvasImages = {};
function getCanvasImage(src) {
  if (typeof window === 'undefined') return null;
  if (!canvasImages[src]) {
    const img = new Image();
    img.src = src;
    canvasImages[src] = img;
  }
  return canvasImages[src];
}

function coverImage(ctx, img, W, H) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return false;
  const scale = Math.max(W / iw, H / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
  return true;
}

function App() {
  useEffect(() => {
    preloadAudio();
    return () => stopAmbientMusic();
  }, []);

  const [screen, setScreen] = useState('menu');
  const [levelId, setLevelId] = useState(1);
  const [save, setSave] = useState(() => ({
    coins: 0,
    gems: 0,
    unlocked: 1,
    skin: 'classic',
    ownedSkins: ['classic'],
    companion: 'botai',
    ownedCompanions: ['botai'],
    talents: [],
    settings: { particles: true, reducedMotion: false, language: 'kk', audioMuted: false, sfxVolume: 0.9, musicVolume: 0.28 },
    powers: ['speed'],
    best: Number(localStorage.getItem(BEST_KEY) || 0),
    ...loadSave()
  }));
  const [lastRun, setLastRun] = useState(null);

  const updateSave = useCallback((patch) => {
    setSave((old) => {
      const next = { ...old, ...(typeof patch === 'function' ? patch(old) : patch) };
      saveGame(next);
      return next;
    });
  }, []);

  const startLevel = (id) => {
    startAmbientMusic();
    playSfx('coin', 0.35);
    setLevelId(id);
    setScreen('game');
  };

  const finishRun = (result) => {
    stopAmbientMusic();
    playSfx(result.win ? 'victory' : 'error', result.win ? 0.95 : 0.75);
    recordRunHistory(result);
    setLastRun(result);
    setSave((old) => {
      const bonusCoins = result.missionComplete ? 25 : 0;
      const next = {
        ...old,
        coins: old.coins + result.coins + bonusCoins,
        gems: old.gems + result.gems + (result.win && result.missionComplete ? 1 : 0),
        unlocked: result.win ? Math.max(old.unlocked, Math.min(LEVELS.length, result.levelId + 1)) : old.unlocked,
        best: Math.max(old.best, result.score)
      };
      localStorage.setItem(BEST_KEY, String(next.best));
      saveGame(next);
      return next;
    });
    setScreen('result');
  };

  return (
    <div className="app">
      {screen === 'menu' && <MainMenu save={save} onPlay={() => setScreen('levels')} onWardrobe={() => setScreen('wardrobe')} onPowers={() => setScreen('powers')} onHow={() => setScreen('how')} onAchievements={() => setScreen('achievements')} onGallery={() => setScreen('gallery')} onCompanions={() => setScreen('companions')} onTalents={() => setScreen('talents')} onWorld={() => setScreen('world')} onSettings={() => setScreen('settings')} />}
      {screen === 'levels' && <LevelSelect save={save} onBack={() => setScreen('menu')} onStart={startLevel} />}
      {screen === 'wardrobe' && <Wardrobe save={save} updateSave={updateSave} onBack={() => setScreen('menu')} />}
      {screen === 'powers' && <Powers save={save} updateSave={updateSave} onBack={() => setScreen('menu')} />}
      {screen === 'companions' && <Companions save={save} updateSave={updateSave} onBack={() => setScreen('menu')} />}
      {screen === 'talents' && <Talents save={save} updateSave={updateSave} onBack={() => setScreen('menu')} />}
      {screen === 'world' && <WorldMap save={save} onBack={() => setScreen('menu')} onStart={startLevel} />}
      {screen === 'settings' && <Settings save={save} updateSave={updateSave} onBack={() => setScreen('menu')} />}
      {screen === 'achievements' && <Achievements save={save} onBack={() => setScreen('menu')} />}
      {screen === 'gallery' && <Gallery onBack={() => setScreen('menu')} />}
      {screen === 'how' && <How onBack={() => setScreen('menu')} />}
      {screen === 'game' && <Game levelId={levelId} save={save} onExit={() => setScreen('levels')} onFinish={finishRun} />}
      {screen === 'result' && <Result run={lastRun} save={save} onNext={() => startLevel(Math.min(LEVELS.length, (lastRun?.levelId || 1) + 1))} onReplay={() => startLevel(lastRun?.levelId || 1)} onMenu={() => setScreen('menu')} />}
    </div>
  );
}

function MainMenu({ save, onPlay, onWardrobe, onPowers, onHow, onAchievements, onGallery, onCompanions, onTalents, onWorld, onSettings }) {
  return (
    <section className="menu page">
      <img className="menu-bg-art" src={ASSETS.boss} alt="Qazaq Quest menu art" />
      <div className="menu-dark" />
      <div className="top-wallet">
        <span>🪙 {save.coins}</span>
        <span>💎 {save.gems}</span>
        <button onClick={onSettings}>⚙</button>
      </div>
      <div className="logo new-logo">
        <h1>{GAME_TITLE}</h1>
        <p>{GAME_SUBTITLE}</p>
      </div>
      <div className="menu-hero premium-hero-stage">
        <img className="main-menu-character" src="/assets/main-role-character.png" alt="Qazaq Quest main hero" />
        <div className="hero-nameplate">
          <b>QAZAQ BATYR</b>
          <span>AI Khan Chase · Botai Companion</span>
        </div>
        <div className="ai-khan-badge">🤖 AI Khan Online</div>
      </div>
      <div className="menu-buttons new-menu-buttons">
        <button onClick={onPlay}>▶ PLAY</button>
        <button onClick={onPlay}>🗺 LEVELS</button>
        <button onClick={onPowers}>⚡ SUPER POWERS</button>
        <button onClick={onWardrobe}>👕 HEROES</button>
        <button onClick={onCompanions}>🤖 COMPANIONS</button>
        <button onClick={onTalents}>🌟 TALENT TREE</button>
        <button onClick={onWorld}>🌍 WORLD MAP</button>
        <button onClick={onAchievements}>🏆 ACHIEVEMENTS</button>
        <button onClick={onGallery}>🖼 GALLERY</button>
      </div>
      <div className="bottom-nav">
        <button onClick={onWardrobe}>Heroes</button>
        <button onClick={onCompanions}>Pets</button>
        <button onClick={onWorld}>Map</button>
        <button onClick={onTalents}>Talents</button>
      </div>
      <div className="quest-card">
        <b>Daily Challenge</b>
        <span>Active: {COMPANIONS.find(c => c.id === save.companion)?.name || 'Botai'} · {save.ownedSkins.length} heroes unlocked</span>
      </div>
    </section>
  );
}

function Achievements({ save, onBack }) {
  const items = [
    { name: 'First Step', desc: 'Unlock level 1', done: save.unlocked >= 1, icon: '👣' },
    { name: 'Steppe Runner', desc: 'Unlock level 2', done: save.unlocked >= 2, icon: '🏃' },
    { name: 'Bazaar Master', desc: 'Unlock level 3', done: save.unlocked >= 3, icon: '🏺' },
    { name: 'Road to the Future', desc: 'Future level unlock', done: save.unlocked >= 4, icon: '🌆' },
    { name: 'Coin Collector', desc: 'Collect 100+ coins', done: save.coins >= 100, icon: '🪙' },
    { name: 'Stylish Hero', desc: 'Unlock 2+ skins', done: save.ownedSkins.length >= 2, icon: '👕' },
    { name: 'Power Owner', desc: 'Get 3+ super powers', done: save.powers.length >= 3, icon: '⚡' },
    { name: 'Record Breaker', desc: '5000+ best score', done: save.best >= 5000, icon: '🏆' },
    { name: 'Team Collector', desc: 'Unlock 3+ companions', done: save.ownedCompanions.length >= 3, icon: '🤖' },
    { name: 'Talent Hero', desc: 'Unlock 3+ talents', done: save.talents.length >= 3, icon: '🌟' },
    { name: 'Legend Path', desc: 'Unlock the final level', done: save.unlocked >= 8, icon: '🐉' },
    { name: 'Collector', desc: 'Collect 500+ coins', done: save.coins >= 500, icon: '💰' }
  ];
  return (
    <section className="page achievements">
      <Panel title="Achievements" onBack={onBack} wallet={save}>
        <div className="achievement-grid">
          {items.map((a) => (
            <div key={a.name} className={`achievement-card ${a.done ? 'done' : ''}`}>
              <strong>{a.icon}</strong>
              <b>{a.name}</b>
              <span>{a.desc}</span>
              <em>{a.done ? 'UNLOCKED' : 'LOCKED'}</em>
            </div>
          ))}
        </div>
      </Panel>
    </section>
  );
}

function Gallery({ onBack }) {
  const arts = [
    { src: ASSETS.poster, title: 'Hero Poster' },
    { src: ASSETS.gameplay, title: 'Steppe Gameplay' },
    { src: ASSETS.bazaar, title: 'Bazaar Choice' },
    { src: ASSETS.boss, title: 'Jalmauyz Boss' },
    { src: ASSETS.characters, title: 'Characters' },
  ];
  return (
    <section className="page gallery">
      <Panel title="Gallery" onBack={onBack}>
        <div className="gallery-grid">
          {arts.map((art) => (
            <article key={art.title} className="gallery-card">
              <img src={art.src} alt={art.title} />
              <b>{art.title}</b>
            </article>
          ))}
        </div>
      </Panel>
    </section>
  );
}


function Companions({ save, updateSave, onBack }) {
  const buyCompanion = (companion) => {
    if (save.ownedCompanions.includes(companion.id)) {
      updateSave({ companion: companion.id });
      return;
    }
    if (save.coins >= companion.price) {
      updateSave((old) => ({
        ...old,
        coins: old.coins - companion.price,
        ownedCompanions: [...old.ownedCompanions, companion.id],
        companion: companion.id
      }));
    } else {
      alert('Not enough coins!');
    }
  };

  return (
    <section className="page companions">
      <Panel title="Companions" onBack={onBack} wallet={save}>
        <div className="companion-grid">
          {COMPANIONS.map((c) => {
            const owned = save.ownedCompanions.includes(c.id);
            const active = save.companion === c.id;
            return (
              <button key={c.id} className={`companion-card ${active ? 'selected' : ''}`} onClick={() => buyCompanion(c)}>
                <strong>{c.icon}</strong>
                <b>{c.name}</b>
                <span>{c.desc}</span>
                <em>{active ? 'ACTIVE' : owned ? 'SELECT' : `🪙 ${c.price}`}</em>
              </button>
            );
          })}
        </div>
      </Panel>
    </section>
  );
}

function Talents({ save, updateSave, onBack }) {
  const unlock = (talent) => {
    if (save.talents.includes(talent.id)) return;
    if (save.gems >= talent.cost) {
      updateSave((old) => ({
        ...old,
        gems: old.gems - talent.cost,
        talents: [...old.talents, talent.id]
      }));
    } else {
      alert('Not enough gems!');
    }
  };

  return (
    <section className="page talents">
      <Panel title="Talent Tree" onBack={onBack} wallet={save}>
        <div className="talent-layout">
          <div className="talent-tree">
            {TALENTS.map((t, index) => {
              const owned = save.talents.includes(t.id);
              return (
                <button key={t.id} className={`talent-node node-${index} ${owned ? 'unlocked' : ''}`} onClick={() => unlock(t)}>
                  <strong>{t.icon}</strong>
                  <b>{t.name}</b>
                  <small>Tier {t.tier} · {t.type}</small>
                  <span>{t.desc}</span>
                  <em>{owned ? 'UNLOCKED' : `💎 ${t.cost}`}</em>
                </button>
              );
            })}
          </div>
          <div className="talent-info">
            <h3>Final Talent Tree</h3>
            <p>Unlock passive abilities that change gameplay: double jump, revive, shockwave dash, AI Heat control, hidden gems and trap phasing.</p>
            <div className="build-chips">
              <span>Owned talents: {save.talents.length}/{TALENTS.length}</span>
              <span>Gems: {save.gems}</span>
              <span>Best score: {save.best}</span>
            </div>
          </div>
        </div>
      </Panel>
    </section>
  );
}

function WorldMap({ save, onBack, onStart }) {
  return (
    <section className="page world-map">
      <Panel title="World Map" onBack={onBack} wallet={save}>
        <div className="chapter-grid">
          {CHAPTERS.map((chapter, i) => (
            <article key={chapter.id} className={`chapter-card chapter-${chapter.id}`}>
              <strong>{chapter.icon}</strong>
              <h3>{chapter.title}</h3>
              <p>{chapter.text}</p>
              <button onClick={() => onStart(Math.min(LEVELS.length, i * 2 + 1))}>
                PLAY CHAPTER
              </button>
            </article>
          ))}
        </div>
        <div className="level-timeline">
          {LEVELS.map((level) => (
            <button key={level.id} className={level.id <= save.unlocked ? 'open' : 'closed'} onClick={() => level.id <= save.unlocked && onStart(level.id)}>
              <b>{level.id}</b>
              <span>{level.subtitle}</span>
            </button>
          ))}
        </div>
      </Panel>
    </section>
  );
}

function Settings({ save, updateSave, onBack }) {
  const current = save.settings || {};
  const toggle = (key) => {
    updateSave((old) => ({
      ...old,
      settings: { ...(old.settings || {}), [key]: !((old.settings || {})[key]) }
    }));
  };
  const setLang = (language) => {
    updateSave((old) => ({
      ...old,
      settings: { ...(old.settings || {}), language }
    }));
  };

  return (
    <section className="page settings-page">
      <Panel title="Settings" onBack={onBack} wallet={save}>
        <div className="settings-grid">
          <button className={current.particles ? 'setting-on' : ''} onClick={() => toggle('particles')}>
            <b>Particles</b><span>{current.particles ? 'ON' : 'OFF'}</span>
          </button>
          <button className={current.reducedMotion ? 'setting-on' : ''} onClick={() => toggle('reducedMotion')}>
            <b>Reduced Motion</b><span>{current.reducedMotion ? 'ON' : 'OFF'}</span>
          </button>
          <button className={!current.audioMuted ? 'setting-on' : ''} onClick={() => { toggle('audioMuted'); setTimeout(applyAudioSettings, 0); }}>
            <b>Audio</b><span>{current.audioMuted ? 'OFF' : 'ON'}</span>
          </button>
          <button onClick={() => { updateSave((old) => ({ ...old, settings: { ...(old.settings || {}), sfxVolume: Math.max(0.2, Math.min(1, ((old.settings?.sfxVolume ?? 0.9) + 0.1) > 1 ? 0.2 : (old.settings?.sfxVolume ?? 0.9) + 0.1)) } })); setTimeout(() => { applyAudioSettings(); playSfx('coin', 0.7); }, 0); }}>
            <b>SFX Volume</b><span>{Math.round((current.sfxVolume ?? 0.9) * 100)}%</span>
          </button>
          <button onClick={() => { updateSave((old) => ({ ...old, settings: { ...(old.settings || {}), musicVolume: Math.max(0.1, Math.min(0.7, ((old.settings?.musicVolume ?? 0.28) + 0.1) > 0.7 ? 0.1 : (old.settings?.musicVolume ?? 0.28) + 0.1)) } })); setTimeout(applyAudioSettings, 0); }}>
            <b>Music Volume</b><span>{Math.round((current.musicVolume ?? 0.28) * 100)}%</span>
          </button>
          <button onClick={() => setLang('kk')} className={current.language === 'kk' ? 'setting-on' : ''}>
            <b>English UI</b><span>Language</span>
          </button>
          <button onClick={() => setLang('en')} className={current.language === 'en' ? 'setting-on' : ''}>
            <b>English</b><span>Language</span>
          </button>
        </div>
        <div className="settings-note">
          <h3>Adaptive UI</h3>
          <p>The interface is responsive for desktop, tablet and mobile. Touch controls work inside the game screen.</p>
        </div>
      </Panel>
    </section>
  );
}


function HeroPreview({ skin }) {
  const selected = SKINS.find((s) => s.id === skin) || SKINS[0];
  return (
    <div className="hero-preview">
      <div className="hero-head"><span /></div>
      <div className="hero-hat" style={{ background: selected.hat }} />
      <div className="hero-body" style={{ background: selected.color }} />
      <div className="hero-leg l" /><div className="hero-leg r" />
      <div className="dombra">⌕</div>
    </div>
  );
}

function LevelSelect({ save, onBack, onStart }) {
  return (
    <section className="page levels">
      <Panel title="Levels" onBack={onBack}>
        <div className="level-grid">
          {LEVELS.map((level) => {
            const locked = level.id > save.unlocked;
            return (
              <button key={level.id} className={`level-card ${level.theme} ${locked ? 'locked' : ''}`} onClick={() => !locked && onStart(level.id)}>
                <b>{locked ? '🔒' : '⭐'} {level.title}</b>
                <span>{level.subtitle}</span>
                <small>{level.mission}</small>
              </button>
            );
          })}
        </div>
      </Panel>
    </section>
  );
}

function Wardrobe({ save, updateSave, onBack }) {
  const buySkin = (skin) => {
    if (save.ownedSkins.includes(skin.id)) {
      updateSave({ skin: skin.id });
      return;
    }
    if (save.coins >= skin.price) {
      updateSave((old) => ({
        ...old,
        coins: old.coins - skin.price,
        ownedSkins: [...old.ownedSkins, skin.id],
        skin: skin.id
      }));
    } else {
      alert('Not enough coins!');
    }
  };

  return (
    <section className="page wardrobe">
      <Panel title="Wardrobe" onBack={onBack} wallet={save}>
        <div className="shop-layout">
          <div className="skins-grid">
            {SKINS.map((skin) => {
              const owned = save.ownedSkins.includes(skin.id);
              const selected = save.skin === skin.id;
              return (
                <button key={skin.id} className={`skin-card ${selected ? 'selected' : ''}`} onClick={() => buySkin(skin)}>
                  <HeroPreview skin={skin.id} />
                  <b>{skin.name}</b>
                  <span>{selected ? 'SELECTED' : owned ? 'SELECT' : `🪙 ${skin.price}`}</span>
                </button>
              );
            })}
          </div>
          <div className="stats-card">
            <HeroPreview skin={save.skin} />
            <h3>Stats</h3>
            <p>Speed</p><div className="bar"><i style={{ width: '76%' }} /></div>
            <p>Jump</p><div className="bar"><i style={{ width: '68%' }} /></div>
            <p>Coin Collection</p><div className="bar"><i style={{ width: '82%' }} /></div>
          </div>
        </div>
      </Panel>
    </section>
  );
}

function Powers({ save, updateSave, onBack }) {
  const buyPower = (power) => {
    if (save.powers.includes(power.id)) return;
    if (save.coins >= power.cost) {
      updateSave((old) => ({ ...old, coins: old.coins - power.cost, powers: [...old.powers, power.id] }));
    } else {
      alert('Not enough coins!');
    }
  };

  return (
    <section className="page powers">
      <Panel title="Super Powers" onBack={onBack} wallet={save}>
        <div className="power-grid">
          {POWER_SHOP.map((p) => (
            <button key={p.id} className="power-card" onClick={() => buyPower(p)}>
              <div className="power-icon">{p.icon}</div>
              <div>
                <b>{p.name}</b>
                <span>{p.desc}</span>
              </div>
              <strong>{save.powers.includes(p.id) ? 'ACTIVE' : `🪙 ${p.cost}`}</strong>
            </button>
          ))}
        </div>
      </Panel>
    </section>
  );
}

function How({ onBack }) {
  return (
    <section className="page how">
      <Panel title="How to Play" onBack={onBack}>
        <div className="how-list">
          <p><b>Goal:</b> Qazaq Batyr reaches the finish and collects coins.</p>
          <p><b>Controls:</b> Use ← → or A/D to move, Space/↑ to jump, and E to attack.</p>
          <p><b>AI:</b> DeepSeek AI reads the game state and creates advice or events.</p>
          <p><b>Mobile:</b> Use the on-screen buttons to play.</p>
        </div>
      </Panel>
    </section>
  );
}

function Panel({ title, onBack, wallet, children }) {
  return (
    <div className="panel">
      <div className="panel-top">
        <button onClick={onBack}>←</button>
        <h2>{title}</h2>
        {wallet ? <div className="mini-wallet">🪙 {wallet.coins} 💎 {wallet.gems}</div> : <span />}
      </div>
      {children}
    </div>
  );
}

function Result({ run, save, onNext, onReplay, onMenu }) {
  const win = run?.win;
  return (
    <section className={`page result ${win ? 'win' : 'lose'}`}>
      <div className="result-box">
        <h2>{win ? 'CONGRATULATIONS!' : 'RETRY!'}</h2>
        <p>{win ? 'You completed the level!' : 'The hero can try again.'}</p>
        <div className="result-stats">
          <span>⭐ Score: {run?.score || 0}</span>
          <span>🪙 Coins: {run?.coins || 0}</span>
          <span>💎 Gems: {run?.gems || 0}</span>
          <span>🏆 Best: {save.best}</span>
          <span>🎯 Mission: {run?.missionComplete ? 'Done +25 coins' : 'Not done'}</span>
          <span>👻 Ghost: {run?.ghostSaved ? 'Best route saved' : 'Old best kept'}</span>
          <span>⚔️ Enemies: {run?.enemiesDefeated || 0}</span>
          <span>🔥 Max combo: x{run?.maxCombo || 1}</span>
        </div>
        <div className="ai-analysis">
          <b>AI Coach</b>
          <p>{run?.win ? 'Strong run. Use Batyr Dash before traps and keep combo for S rank.' : 'Try to collect energy first, use Escape when enemy is close, then dash before spikes.'}</p>
        </div>
        <div className="result-actions">
          <button onClick={onReplay}>PLAY AGAIN</button>
          {win && run?.levelId < LEVELS.length && <button onClick={onNext}>NEXT LEVEL</button>}
          <button onClick={onMenu}>MENU</button>
        </div>
      </div>
    </section>
  );
}

function Game({ levelId, save, onExit, onFinish }) {
  const canvasRef = useRef(null);
  const level = useMemo(() => LEVELS.find((l) => l.id === levelId) || LEVELS[0], [levelId]);
  const keys = useRef(new Set());
  const pointer = useRef({ left: false, right: false, jump: false, attack: false });
  const game = useRef(null);
  const raf = useRef(null);
  const [hud, setHud] = useState(null);
  const [aiTip, setAiTip] = useState({ text: 'AI assistant is ready!', kind: 'normal' });
  const [paused, setPaused] = useState(false);
  const [choiceEvent, setChoiceEvent] = useState(null);
  const pausedRef = useRef(false);
  const choiceRef = useRef(null);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    choiceRef.current = choiceEvent;
  }, [choiceEvent]);

  const initGame = useCallback(() => {
    const selectedSkin = SKINS.find((s) => s.id === save.skin) || SKINS[0];
    const selectedCompanion = COMPANIONS.find((c) => c.id === save.companion) || COMPANIONS[0];
    const hasTalent = (id) => (save.talents || []).includes(id);
    game.current = {
      t: 0,
      level,
      skinRole: selectedSkin.role,
      companion: selectedCompanion.id,
      player: {
        x: 95, y: 300, w: 50, h: 82, vx: 0, vy: 0, onGround: false, dir: 1,
        lives: 3 + (hasTalent('heart_plus') || selectedSkin.role === 'tank' ? 1 : 0),
        inv: 0, attack: 0, jumps: 0,
        shield: save.powers.includes('shield') || selectedCompanion.bonus === 'shield' || hasTalent('guardian') ? 1 : 0
      },
      powers: save.powers,
      talents: save.talents || [],
      camera: 0,
      coins: level.coins.map((c, i) => ({ id: i, x: c[0], y: c[1], r: 15, taken: false })),
      gems: [
        { x: Math.floor(level.length * 0.55), y: 240, r: 16, taken: false },
        ...(hasTalent('gem_finder') ? [{ x: Math.floor(level.length * 0.78), y: 210, r: 16, taken: false, hidden: true }] : [])
      ],
      enemies: level.enemies.map((e, i) => ({ id: i, ...e, y: 0, w: 54, h: 62, vx: e.type === 'wolf' || e.type === 'drone' ? -40 : -18, hp: 1, dead: false, phase: Math.random() * 3 })),
      traps: level.traps.map((tr, i) => ({ id: i, ...tr })),
      particles: [],
      floatingTexts: [],
      ghostPath: [],
      lastGhostSample: 0,
      bestGhost: loadGhostRun(level.id),
      dailyMission: createMission(level),
      missionRewarded: false,
      heat: 0,
      heatSpawnAt: hasTalent('ai_hacker') ? 28 : 18,
      metrics: { dashUsed: 0, tricksUsed: 0, enemiesDefeated: 0, maxCombo: 1 },
      score: 0,
      combo: selectedCompanion.bonus === 'combo' ? 2 : 1,
      streak: 0,
      energy: (save.talents || []).includes('energy_core') || selectedCompanion.bonus === 'energy' ? 130 : 100,
      phoenixUsed: false,
      dashCooldown: 0,
      trickNext: hasTalent('trick_cooldown') ? 6 : 9,
      choiceActive: false,
      bossSpawned: false,
      bossAlert: 0,
      screenShake: 0,
      finished: false,
      win: false,
      nextAI: 2.5,
      aiEventUntil: 0,
      aiEvent: null
    };
    if (hasTalent('treasure_rain')) {
      spawnCoinRain(game.current);
      game.current.score += 300;
    }
  }, [level, save.powers, save.skin, save.companion, save.talents]);

  const finish = useCallback((win) => {
    const g = game.current;
    cancelAnimationFrame(raf.current);
    const finalScore = Math.max(0, Math.floor(g.score));
    const ghostSaved = saveGhostRun(level.id, finalScore, g.ghostPath || []);
    onFinish({
      win,
      levelId: level.id,
      score: finalScore,
      coins: g.coins.filter((c) => c.taken).length,
      gems: g.gems.filter((c) => c.taken).length,
      missionComplete: missionComplete(g),
      missionTitle: g.dailyMission?.title,
      enemiesDefeated: g.metrics?.enemiesDefeated || 0,
      maxCombo: g.metrics?.maxCombo || 1,
      ghostSaved
    });
  }, [level.id, onFinish]);

  const requestAI = useCallback(async () => {
    const g = game.current;
    if (!g) return;
    const state = {
      level: level.title,
      lives: g.player.lives,
      coins: g.coins.filter(c => c.taken).length,
      targetCoins: level.targetCoins,
      progress: Math.round((g.player.x / level.length) * 100),
      enemiesAlive: g.enemies.filter(e => !e.dead).length,
      powers: save.powers,
      companion: save.companion,
      talents: save.talents || [],
      skin: save.skin
    };
    try {
      const res = await fetch('/api/ai-narrator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ state })
      });
      if (!res.ok) throw new Error('AI failed');
      const data = await res.json();
      applyAIEvent(data);
    } catch (_e) {
      applyAIEvent(fallbackAI(state));
    }
  }, [level, save.powers, save.companion, save.talents, save.skin]);

  const applyAIEvent = (data) => {
    const g = game.current;
    if (!g) return;
    const event = data.event || 'hint';
    playSfx(event === 'hint' ? 'coin' : 'coin', 0.45);
    setAiTip({ text: data.message || data.tip || 'AI gave advice!', kind: event });
    g.aiEvent = event;
    g.aiEventUntil = g.t + 7;
    if (event === 'shield') g.player.shield = Math.max(g.player.shield, 1);
    if (event === 'coin-rain') spawnCoinRain(g);
    if (event === 'heal' && g.player.lives < 3) g.player.lives += 1;
    addFloatingText(g, g.player.x + 40, g.player.y - 20, 'AI EVENT!');
    emitBurst(g, g.player.x + 25, g.player.y + 35, '#4eeaff', 14);
  };

  const openTrickChoice = useCallback((reason = 'AI Khan challenge') => {
    const g = game.current;
    if (!g || g.choiceActive || g.finished) return;
    g.choiceActive = true;
    g.screenShake = 10;
    setAiTip({ text: 'AI Khan: Choose your trick!', kind: 'trick' });
    setChoiceEvent({
      reason,
      options: [
        { id: 'clever', title: 'Trick', icon: '🎭', text: 'Nearest enemy confused + combo bonus' },
        { id: 'escape', title: 'Escape', icon: '💨', text: 'Dash forward and become untouchable' },
        { id: 'magic', title: 'Magic Trick', icon: '✨', text: 'Coin burst + temporary shield' }
      ]
    });
  }, []);

  const chooseTrick = useCallback((id) => {
    const g = game.current;
    if (!g) return;
    const p = g.player;
    g.metrics.tricksUsed += 1;
    if (id === 'clever') {
      const enemy = g.enemies
        .filter(e => !e.dead)
        .sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
      if (enemy) {
        enemy.dead = true;
        g.metrics.enemiesDefeated += 1;
        g.score += 1200;
        g.combo += 1;
        g.streak += 1;
        addFloatingText(g, enemy.x, enemy.y, 'TRICKED!');
        emitBurst(g, enemy.x + 24, enemy.y + 30, '#d975ff', 18);
      }
    }
    if (id === 'escape') {
      p.vx = 560;
      p.inv = 1.6;
      p.shield = Math.max(p.shield, 1);
      g.score += 550;
      addFloatingText(g, p.x + 40, p.y - 10, 'DASH!');
      emitBurst(g, p.x, p.y + 40, '#55d8ff', 22);
    }
    if (id === 'magic') {
      spawnCoinRain(g);
      p.shield = Math.max(p.shield, 1);
      g.score += 450;
      addFloatingText(g, p.x + 40, p.y - 10, 'COIN MAGIC!');
      emitBurst(g, p.x + 25, p.y + 35, '#ffd35a', 24);
    }
    playSfx('coin', 0.8);
    g.choiceActive = false;
    g.trickNext = g.t + 16;
    setChoiceEvent(null);
  }, []);

  const useHeroSkill = useCallback(() => {
    const g = game.current;
    if (!g || g.energy < 35 || g.dashCooldown > 0) return;
    const p = g.player;
    const dashCost = g.companion === 'tulpar' || g.skinRole === 'dash' || (g.talents || []).includes('dash_master') ? 25 : 35;
    g.energy -= dashCost;
    g.dashCooldown = (g.talents || []).includes('dash_master') ? 2.0 : 3.5;
    g.metrics.dashUsed += 1;
    playSfx('coin', 0.55);
    p.vx = ((g.talents || []).includes('shockwave_dash') ? 760 : 650) * p.dir;
    p.inv = 1;
    g.score += 300;
    if ((g.talents || []).includes('shockwave_dash')) {
      for (const e of g.enemies) {
        if (!e.dead && Math.abs(e.x - p.x) < 185 && Math.abs(e.y - p.y) < 130) {
          e.dead = true;
          g.metrics.enemiesDefeated += 1;
          g.score += 650;
          addFloatingText(g, e.x, e.y, 'SHOCKWAVE!');
        }
      }
      g.screenShake = 14;
    }
    addFloatingText(g, p.x + 50, p.y - 20, (g.talents || []).includes('shockwave_dash') ? 'SHOCKWAVE DASH' : 'BATYR DASH');
    emitBurst(g, p.x + 25, p.y + 42, (g.talents || []).includes('shockwave_dash') ? '#d975ff' : '#6ff0ff', 32);
  }, []);

  useEffect(() => {
    startAmbientMusic();
    initGame();
    const down = (e) => {
      if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','Space','KeyE','KeyQ','ShiftLeft'].includes(e.code)) e.preventDefault();
      keys.current.add(e.code);
      if (e.code === 'KeyQ' || e.code === 'ShiftLeft') useHeroSkill();
    };
    const up = (e) => keys.current.delete(e.code);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    let last = performance.now();

    const loop = (now) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      if (!pausedRef.current) {
        update(dt);
        draw();
      }
      raf.current = requestAnimationFrame(loop);
    };

    raf.current = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf.current);
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [initGame, useHeroSkill]);

  const update = (dt) => {
    const g = game.current;
    const p = g.player;
    g.t += dt;

    updateParticles(g, dt);

    if (g.t - g.lastGhostSample > 0.18) {
      g.ghostPath.push({ t: Math.round(g.t * 10) / 10, x: Math.round(p.x), y: Math.round(p.y) });
      if (g.ghostPath.length > 260) g.ghostPath.shift();
      g.lastGhostSample = g.t;
    }

    if (g.choiceActive || choiceRef.current) {
      g.screenShake = Math.max(0, g.screenShake - 40 * dt);
      setHud(makeHud(g));
      return;
    }

    if (g.t >= g.nextAI) {
      g.nextAI = g.t + ((g.talents || []).includes('ai_hacker') ? 17 : 12);
      requestAI();
    }

    const currentEvent = g.t < g.aiEventUntil ? g.aiEvent : null;
    const left = keys.current.has('ArrowLeft') || keys.current.has('KeyA') || pointer.current.left;
    const right = keys.current.has('ArrowRight') || keys.current.has('KeyD') || pointer.current.right;
    const jumpDown = keys.current.has('ArrowUp') || keys.current.has('KeyW') || keys.current.has('Space') || pointer.current.jump;
    const attack = keys.current.has('KeyE') || pointer.current.attack;
    if ((keys.current.has('KeyQ') || keys.current.has('ShiftLeft') || pointer.current.skill) && g.dashCooldown <= 0 && g.energy >= 35) useHeroSkill();

    const maxEnergy = (g.talents || []).includes('energy_core') || g.companion === 'botai' ? 130 : 100;
    const regen = (g.companion === 'botai' || g.skinRole === 'tech' ? 11 : 8) + ((g.talents || []).includes('energy_core') ? 2 : 0);
    g.energy = Math.min(maxEnergy, g.energy + dt * regen);
    g.dashCooldown = Math.max(0, g.dashCooldown - dt);
    g.screenShake = Math.max(0, g.screenShake - 45 * dt);
    const heatSlow = (g.companion === 'aiwolf' ? 0.72 : 1) * ((g.talents || []).includes('heat_control') ? 0.70 : 1) * ((g.talents || []).includes('ai_hacker') ? 0.82 : 1);
    g.heat = Math.min(100, g.heat + dt * (2.5 + Math.max(0, g.combo - 1) * 0.8) * heatSlow);

    if (g.t > g.heatSpawnAt && g.heat > 42) {
      g.heatSpawnAt = g.t + 13;
      const type = g.level.theme === 'future' ? 'drone' : 'guard';
      g.enemies.push({ id: 'heat-' + Date.now(), type, x: p.x + 780, y: 0, w: 54, h: 62, vx: -58, hp: 1, dead: false, phase: Math.random() * 3 });
      addFloatingText(g, p.x + 250, 120, 'AI HEAT + ENEMY', '#ff8ad7');
      emitBurst(g, p.x + 260, 160, '#ff5bd1', 14);
      setAiTip({ text: 'AI Heat spawned a new hunter!', kind: 'boss' });
    }

    if (!g.missionRewarded && missionComplete(g)) {
      g.missionRewarded = true;
      g.score += g.dailyMission.reward;
      g.energy = Math.min(maxEnergy, g.energy + 25);
      addFloatingText(g, p.x + 40, p.y - 24, 'MISSION COMPLETE!');
      emitBurst(g, p.x + 25, p.y + 30, '#ffe66d', 28);
    }

    if (g.t >= g.trickNext && !g.choiceActive) {
      openTrickChoice('AI Khan opened a trick gate');
    }

    const progressRatio = g.player.x / g.level.length;
    if (!g.bossSpawned && g.level.id >= 3 && progressRatio > 0.68) {
      g.bossSpawned = true;
      g.bossAlert = 4.5;
      g.screenShake = 22;
      g.enemies.push({ id: 'boss-' + Date.now(), type: 'jalmauyz', x: g.player.x + 620, y: 210, w: 112, h: 130, vx: -70, hp: 4, dead: false, phase: 0 });
      setAiTip({ text: '⚠ AI Khan summoned JALMAUYZ!', kind: 'boss' });
    }
    g.bossAlert = Math.max(0, g.bossAlert - dt);

    const speedBonus = save.powers.includes('speed') ? 1.12 : 1;
    const slowmo = save.powers.includes('slowmo') && currentEvent ? 0.92 : 1;
    const aiSpeed = currentEvent === 'speed' ? 1.18 * slowmo : 1;
    const maxSpeed = 265 * speedBonus * aiSpeed;
    if (left) { p.vx -= 1900 * dt; p.dir = -1; }
    if (right) { p.vx += 1900 * dt; p.dir = 1; }
    if (!left && !right) p.vx *= Math.pow(0.001, dt);
    p.vx = clamp(p.vx, -maxSpeed, maxSpeed);

    const canDouble = save.powers.includes('wing') || currentEvent === 'wing' || (g.talents || []).includes('double_jump');
    if (jumpDown && !p.jumpHeld) {
      if (p.onGround || (canDouble && p.jumps < 2)) {
        p.vy = g.companion === 'samruk' || g.skinRole === 'jump' ? -720 : -610;
        p.onGround = false;
        p.jumps += 1;
      }
      p.jumpHeld = true;
    }
    if (!jumpDown) p.jumpHeld = false;

    if (attack && p.attack <= 0) p.attack = 0.25;
    p.attack = Math.max(0, p.attack - dt);

    p.vy += GRAVITY * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.x = clamp(p.x, 20, level.length - 60);
    p.inv = Math.max(0, p.inv - dt);

    resolvePlatforms(g);

    g.camera = clamp(p.x - 270, 0, level.length - 900);

    updateEnemies(g, dt);
    collectItems(g);
    checkDamage(g);
    if (checkFinish(g)) {
      playSfx('victory', 0.65);
      finish(true);
      return;
    }

    g.metrics.maxCombo = Math.max(g.metrics.maxCombo, g.combo || 1);
    g.score += dt * 10 + (Math.abs(p.vx) / 600) * dt * 10;
    if (p.lives <= 0 && !g.finished) {
      if ((g.talents || []).includes('phoenix_revive') && !g.phoenixUsed) {
        g.phoenixUsed = true;
        p.lives = 1;
        p.shield = Math.max(p.shield, 1);
        p.inv = 2.2;
        g.energy = Math.min((g.talents || []).includes('energy_core') || g.companion === 'botai' ? 130 : 100, g.energy + 70);
        addFloatingText(g, p.x, p.y - 20, 'PHOENIX REVIVE!', '#ff8a3d');
        emitBurst(g, p.x + 25, p.y + 35, '#ff8a3d', 34);
      } else {
        g.finished = true;
        playSfx('error', 0.7);
      finish(false);
      }
    }
    setHud(makeHud(g));
  };

  const makeHud = (g) => ({
    lives: g.player.lives,
    coins: g.coins.filter(c => c.taken).length,
    gems: g.gems.filter(c => c.taken).length,
    score: Math.floor(g.score),
    target: level.targetCoins,
    progress: Math.min(100, Math.floor((g.player.x / (level.length - 220)) * 100)),
    shield: g.player.shield,
    combo: g.combo,
    streak: g.streak,
    energy: Math.floor(g.energy),
    maxEnergy: (g.talents || []).includes('energy_core') || g.companion === 'botai' ? 130 : 100,
    companion: g.companion,
    skinRole: g.skinRole,
    heat: Math.floor(g.heat || 0),
    talents: g.talents || [],
    phoenixReady: (g.talents || []).includes('phoenix_revive') && !g.phoenixUsed,
    mission: g.dailyMission,
    missionComplete: missionComplete(g),
    ghostActive: (g.bestGhost || []).length > 0,
    bossAlert: g.bossAlert,
    skillReady: g.energy >= 35 && g.dashCooldown <= 0,
    rank: g.score > 9000 ? 'S' : g.score > 6000 ? 'A' : g.score > 3000 ? 'B' : 'C',
    title: level.title,
    subtitle: level.subtitle
  });

  const draw = () => {
    const c = canvasRef.current;
    const g = game.current;
    if (!c || !g) return;
    const ctx = c.getContext('2d');
    const W = c.width, H = c.height;
    const cam = g.camera;
    const shake = g.screenShake ? Math.sin(g.t * 80) * Math.min(8, g.screenShake * 0.25) : 0;
    ctx.save();
    ctx.translate(shake, 0);
    drawBackground(ctx, W, H, g.level, cam);
    drawPlatforms(ctx, g.level, cam, g.t);
    drawCoins(ctx, g.coins, cam, g.t);
    drawGems(ctx, g.gems, cam, g.t);
    drawTraps(ctx, g.traps, cam, g.t);
    drawEnemies(ctx, g.enemies, cam, g.t);
    drawFinish(ctx, g.level.length - 130, cam);
    drawGhost(ctx, g.bestGhost, cam, g.t);
    drawHero(ctx, g.player, cam, save.skin, g.t);
    drawCompanion(ctx, g.player, cam, g.t, g.companion);
    drawParticles(ctx, g, cam);
    drawFloatingTexts(ctx, g, cam);
    if (g.heat > 70) drawHeatOverlay(ctx, W, H, g.heat);
    if (g.t < g.aiEventUntil) drawAIOverlay(ctx, W, g.aiEvent);
    if (g.bossAlert > 0) drawBossAlert(ctx, W, H, g.bossAlert);
    ctx.restore();
  };

  return (
    <section className="game-page">
      <div className="game-hud">
        <div className="hud-profile"><div className="face-sm">⚡</div><b>QAZAQ QUEST HERO</b><span>{'❤️'.repeat(hud?.lives || 0)}{'🖤'.repeat(Math.max(0, 3 - (hud?.lives || 0)))}</span></div>
        <div className="mission"><b>{hud?.title || level.title}</b><span>{hud?.subtitle || level.subtitle}</span></div>
        <div className="hud-money"><span>🪙 {hud?.coins || 0}/{level.targetCoins}</span><span>💎 {hud?.gems || 0}</span><span>⚡ {hud?.energy || 0}/{hud?.maxEnergy || 100}</span><span>🤖 {COMPANIONS.find(c => c.id === hud?.companion)?.icon || '🤖'}</span><span>⭐ {hud?.score || 0}</span><button onClick={() => setPaused(!paused)}>{paused ? '▶' : 'Ⅱ'}</button></div>
      </div>
      <div className="canvas-wrap">
        <canvas ref={canvasRef} width={900} height={520} />
        {paused && <div className="pause-cover"><h2>Pause</h2><button onClick={() => setPaused(false)}>Continue</button><button onClick={onExit}>Exit</button></div>}
        <div className={`ai-tip ${aiTip.kind}`}>🤖 {aiTip.text}</div>
        <div className="combo-card"><b>RANK {hud?.rank || 'C'}</b><span>x{hud?.combo || 1} combo</span></div>
        <div className="skill-card"><b>Q / SHIFT</b><span>{hud?.skillReady ? 'BATYR DASH READY' : 'Charging...'}</span></div>
        <div className="talent-status-card"><b>🌟 Talents</b><span>{hud?.talents?.length || 0} active · {hud?.phoenixReady ? 'Phoenix ready' : 'Build active'}</span></div>
        <div className="heat-card"><b>AI HEAT</b><i style={{ width: `${hud?.heat || 0}%` }} /></div>
        <div className={`daily-card ${hud?.missionComplete ? 'done' : ''}`}><b>🎯 {hud?.mission?.title || 'Daily Mission'}</b><span>{hud?.mission?.text || 'Complete challenge'}</span></div>
        {hud?.ghostActive && <div className="ghost-card">👻 Best-run ghost enabled</div>}
        <div className="objective-card">MISSION: reach the finish and collect {level.targetCoins} coins!</div>
        <div className="touch left">
          <button onPointerDown={() => pointer.current.left = true} onPointerUp={() => pointer.current.left = false} onPointerLeave={() => pointer.current.left = false}>←</button>
          <button onPointerDown={() => pointer.current.right = true} onPointerUp={() => pointer.current.right = false} onPointerLeave={() => pointer.current.right = false}>→</button>
        </div>
        <div className="touch right">
          <button onPointerDown={() => pointer.current.attack = true} onPointerUp={() => pointer.current.attack = false}>⚔</button>
          <button onPointerDown={useHeroSkill}>⚡</button>
          <button onPointerDown={() => pointer.current.jump = true} onPointerUp={() => pointer.current.jump = false} onPointerLeave={() => pointer.current.jump = false}>↑</button>
        </div>
        {choiceEvent && (
          <div className="trick-choice">
            <div className="trick-panel">
              <p>AI KHAN CHALLENGE</p>
              <h2>Choose your trick</h2>
              <span>{choiceEvent.reason}</span>
              <div className="trick-options">
                {choiceEvent.options.map((opt) => (
                  <button key={opt.id} onClick={() => chooseTrick(opt.id)}>
                    <strong>{opt.icon}</strong>
                    <b>{opt.title}</b>
                    <small>{opt.text}</small>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      <div className="game-bottom">
        <button onClick={onExit}>← Map</button>
        <div className="progress"><i style={{ width: `${hud?.progress || 0}%` }} /></div>
        <b>FINISH</b>
      </div>
    </section>
  );
}

function fallbackAI(state) {
  if (state.lives <= 1) return { event: 'shield', message: 'Shield activated! Stay safe!' };
  if (state.coins < state.targetCoins * 0.45 && state.progress > 35) return { event: 'coin-rain', message: 'Coin rain! Collect more now!' };
  if (state.progress > 70) return { event: 'speed', message: 'Final boost! Speed increased!' };
  return { event: 'hint', message: 'Jump and collect the coins ahead!' };
}

function spawnCoinRain(g) {
  const start = g.player.x + 250;
  for (let i = 0; i < 14; i++) {
    g.coins.push({ id: `ai-${Date.now()}-${i}`, x: start + i * 48, y: 230 + Math.sin(i) * 55, r: 15, taken: false });
  }
  emitBurst(g, g.player.x + 230, 250, '#ffd35a', 22);
}

function addFloatingText(g, x, y, text, color = '#fff1a8') {
  if (!g.floatingTexts) g.floatingTexts = [];
  g.floatingTexts.push({ x, y, text, color, life: 1.1, vy: -40 });
}

function emitBurst(g, x, y, color = '#6ff0ff', count = 14) {
  if (!g.particles) g.particles = [];
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + Math.random() * 0.25;
    const sp = 80 + Math.random() * 160;
    g.particles.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 30,
      r: 2 + Math.random() * 4,
      color,
      life: 0.55 + Math.random() * 0.45
    });
  }
}

function updateParticles(g, dt) {
  if (!g.particles) g.particles = [];
  if (!g.floatingTexts) g.floatingTexts = [];
  for (const p of g.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    p.life -= dt;
  }
  for (const f of g.floatingTexts) {
    f.y += f.vy * dt;
    f.life -= dt;
  }
  g.particles = g.particles.filter(p => p.life > 0);
  g.floatingTexts = g.floatingTexts.filter(f => f.life > 0);
}

function resolvePlatforms(g) {
  const p = g.player;
  p.onGround = false;
  for (const pl of g.level.platforms) {
    const box = { x: p.x, y: p.y, w: p.w, h: p.h };
    if (hit(box, pl)) {
      const prevBottom = p.y + p.h - p.vy * 0.016;
      if (p.vy >= 0 && prevBottom <= pl.y + 22) {
        p.y = pl.y - p.h;
        p.vy = 0;
        p.onGround = true;
        p.jumps = 0;
      } else if (p.vx > 0 && p.x < pl.x) {
        p.x = pl.x - p.w;
        p.vx = 0;
      } else if (p.vx < 0 && p.x > pl.x) {
        p.x = pl.x + pl.w;
        p.vx = 0;
      }
    }
  }
  if (p.y > WORLD_H + 80) {
    p.x = Math.max(40, p.x - 220);
    p.y = 250;
    p.vx = 0;
    p.vy = 0;
    if (p.inv <= 0) {
      p.lives -= 1;
      p.inv = 1.5;
    }
  }
}

function updateEnemies(g, dt) {
  const p = g.player;
  const enemyDt = dt * (((g.talents || []).includes('time_slow') && g.t < g.aiEventUntil) ? 0.58 : 1);
  for (const e of g.enemies) {
    if (e.dead) continue;

    if (e.type === 'jalmauyz') {
      e.y = 245 + Math.sin(g.t * 2.5 + e.phase) * 18;
      const dist = p.x - e.x;
      e.vx += Math.sign(dist) * 55 * enemyDt;
      e.vx = clamp(e.vx, -135, 135);
      e.x += e.vx * enemyDt;
      if (Math.abs(dist) < 560 && Math.random() < dt * 0.45) {
        addFloatingText(g, e.x, e.y - 18, 'ROAR!', '#ff7aa8');
        emitBurst(g, e.x + 55, e.y + 40, '#ff4d9b', 7);
      }
      continue;
    }

    const platform = findPlatformBelow(g.level, e.x);
    e.y = (platform ? platform.y : GROUND) - e.h;
    if (e.type === 'drone') e.y -= 85 + Math.sin(g.t * 3 + e.phase) * 14;
    const dist = p.x - e.x;
    if (Math.abs(dist) < 360) e.vx += Math.sign(dist) * 34 * enemyDt;
    e.vx = clamp(e.vx, -85, 85);
    e.x += e.vx * enemyDt;
    const floor = findPlatformBelow(g.level, e.x + 25);
    if (!floor && e.type !== 'drone') e.vx *= -1;
  }
}

function findPlatformBelow(level, x) {
  return level.platforms.find(pl => x >= pl.x && x <= pl.x + pl.w);
}

function collectItems(g) {
  const p = g.player;
  const magnet = g.aiEvent === 'magnet' || g.player.shield || (g.powers || []).includes('magnet') || (g.talents || []).includes('magnet_mind');
  const magnetRange = (g.talents || []).includes('magnet_mind') ? 210 : 140;
  for (const coin of g.coins) {
    if (coin.taken) continue;
    if (magnet && Math.abs(coin.x - p.x) < magnetRange && Math.abs(coin.y - p.y) < 150) {
      coin.x += (p.x + p.w / 2 - coin.x) * 0.12;
      coin.y += (p.y + p.h / 2 - coin.y) * 0.12;
    }
    if (hit({ x: p.x, y: p.y, w: p.w, h: p.h }, { x: coin.x - coin.r, y: coin.y - coin.r, w: coin.r * 2, h: coin.r * 2 })) {
      coin.taken = true;
      playSfx('coin', 0.75);
      const coinBonus = (g.talents || []).includes('coin_master') || g.companion === 'kumis' || g.skinRole === 'coin' ? 1.25 : 1;
      g.score += 120 * Math.max(1, Math.min(4, g.combo)) * coinBonus;
      g.streak += 1;
      if (g.streak % 5 === 0) g.combo = Math.min(5, g.combo + 1);
      addFloatingText(g, coin.x, coin.y - 10, '+₸', '#ffd35a');
      emitBurst(g, coin.x, coin.y, '#ffd35a', 7);
    }
  }
  for (const gem of g.gems) {
    if (gem.taken) continue;
    if (hit({ x: p.x, y: p.y, w: p.w, h: p.h }, { x: gem.x - gem.r, y: gem.y - gem.r, w: gem.r * 2, h: gem.r * 2 })) {
      gem.taken = true;
      playSfx('coin', 1);
      g.score += 900;
      g.energy = Math.min((g.talents || []).includes('energy_core') || g.companion === 'botai' ? 130 : 100, g.energy + 35);
      p.shield = Math.max(p.shield, 1);
      g.combo = Math.min(5, g.combo + 1);
      addFloatingText(g, gem.x, gem.y - 12, 'GEM POWER!', '#74ffcf');
      emitBurst(g, gem.x, gem.y, '#74ffcf', 18);
    }
  }
}

function checkDamage(g) {
  const p = g.player;
  const playerBox = { x: p.x + 7, y: p.y + 8, w: p.w - 14, h: p.h - 8 };
  const attackBox = { x: p.dir > 0 ? p.x + p.w : p.x - 42, y: p.y + 16, w: 48, h: 36 };
  for (const e of g.enemies) {
    if (e.dead) continue;
    const eBox = { x: e.x, y: e.y, w: e.w, h: e.h };
    if (p.attack > 0 && hit(attackBox, eBox)) {
      if (e.type === 'jalmauyz' && e.hp > 1) {
        e.hp -= (g.talents || []).includes('boss_slayer') ? 2 : 1;
        g.score += 850;
        g.screenShake = 16;
        addFloatingText(g, e.x + 35, e.y, 'BOSS HIT!');
        emitBurst(g, e.x + e.w / 2, e.y + 45, '#ff4d9b', 20);
      } else {
        e.dead = true;
        g.score += (e.type === 'jalmauyz' ? 2500 : 700) * (g.companion === 'barys' || g.skinRole === 'attack' ? 1.25 : 1);
        g.combo = Math.min(5, g.combo + 1);
        addFloatingText(g, e.x + 20, e.y, 'K.O.!');
        emitBurst(g, e.x + e.w / 2, e.y + 35, '#ffcf5a', 18);
      }
      continue;
    }
    if (hit(playerBox, eBox) && p.inv <= 0) {
      if (p.shield > 0) {
        p.shield -= 1;
        p.inv = 0.75;
        e.vx *= -1;
        playSfx('coin', 0.45);
        addFloatingText(g, p.x, p.y, 'SHIELD!');
        emitBurst(g, p.x + 25, p.y + 40, '#74dfff', 12);
      } else {
        playSfx('error', 0.8);
        p.lives -= 1;
        g.combo = (g.talents || []).includes('combo_keeper') ? Math.max(1, Math.floor(g.combo / 2)) : 1;
        g.streak = (g.talents || []).includes('combo_keeper') ? Math.floor(g.streak / 2) : 0;
        g.screenShake = 18;
        p.inv = 1.4;
        p.vx = p.x < e.x ? -330 : 330;
        p.vy = -360;
      }
    }
  }
  for (const tr of g.traps) {
    if (hit(playerBox, tr) && p.inv <= 0) {
      if ((g.talents || []).includes('trap_phantom') && Math.random() < 0.35) {
        p.inv = 0.8;
        g.score += 450;
        addFloatingText(g, p.x, p.y, 'PHASED!', '#b8f8ff');
        emitBurst(g, p.x + 25, p.y + 35, '#b8f8ff', 14);
        continue;
      }
      if (p.shield > 0) {
        p.shield -= 1;
        playSfx('coin', 0.45);
      }
      else {
        playSfx('error', 0.8);
        p.lives -= 1;
      }
      g.combo = (g.talents || []).includes('combo_keeper') ? Math.max(1, Math.floor(g.combo / 2)) : 1;
      g.streak = (g.talents || []).includes('combo_keeper') ? Math.floor(g.streak / 2) : 0;
      g.screenShake = 18;
      addFloatingText(g, p.x, p.y, 'OUCH!', '#ff8a8a');
      p.inv = 1.4;
      p.vy = -450;
    }
  }
}

function checkFinish(g) {
  if (g.player.x > g.level.length - 190 && !g.finished) {
    g.finished = true;
    const collected = g.coins.filter(c => c.taken).length;
    g.score += collected >= g.level.targetCoins ? 1500 : 300;
    return true;
  }
  return false;
}

function drawBackground(ctx, W, H, level, cam) {
  const artMap = {
    steppe: ASSETS.gameplay,
    bazaar: ASSETS.bazaar,
    sunset: ASSETS.boss,
    future: ASSETS.poster
  };
  const img = getCanvasImage(artMap[level.theme] || ASSETS.gameplay);
  ctx.clearRect(0, 0, W, H);

  if (img && img.complete && (img.naturalWidth || img.width)) {
    coverImage(ctx, img, W, H);
  } else {
    // Temporary fallback only while image loads: bright original style, not black screen.
    const themes = {
      steppe: ['#82c8ff', '#f5ce83', '#4faa59'],
      bazaar: ['#f1a66d', '#db8c51', '#c7823e'],
      sunset: ['#ef915c', '#6e4763', '#3c8247'],
      future: ['#7fd6ff', '#eef8ff', '#79b7cc']
    };
    const [sky, glow, ground] = themes[level.theme] || themes.steppe;
    const grd = ctx.createLinearGradient(0, 0, 0, H);
    grd.addColorStop(0, sky);
    grd.addColorStop(0.55, glow);
    grd.addColorStop(1, ground);
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(255,255,255,.72)';
    for (let i = 0; i < 7; i++) {
      const x = (i * 250 - cam * 0.16) % (W + 220) - 110;
      const y = 42 + (i % 3) * 34;
      cloud(ctx, x, y, 44);
    }
  }

  // Keep the art visible, only add small cinematic contrast.
  const overlay = ctx.createLinearGradient(0, 0, 0, H);
  overlay.addColorStop(0, 'rgba(0, 8, 24, .08)');
  overlay.addColorStop(.55, 'rgba(0, 0, 0, .00)');
  overlay.addColorStop(1, 'rgba(0, 0, 0, .18)');
  ctx.fillStyle = overlay;
  ctx.fillRect(0, 0, W, H);

  // Small particles only, background stays visible.
  for (let i = 0; i < 18; i++) {
    const px = (i * 137 - cam * 0.05) % (W + 80);
    const py = 54 + (i % 7) * 42;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(86, 226, 255, .16)' : i % 3 === 1 ? 'rgba(190, 120, 255, .14)' : 'rgba(255, 215, 98, .12)';
    ctx.fillRect(px, py, 5 + (i % 3), 5 + (i % 3));
  }
}

function cloud(ctx, x, y, s) {
  ctx.beginPath();
  ctx.arc(x, y, s * .45, 0, Math.PI * 2);
  ctx.arc(x + s * .35, y - s * .18, s * .38, 0, Math.PI * 2);
  ctx.arc(x + s * .72, y, s * .48, 0, Math.PI * 2);
  ctx.arc(x + s * 1.05, y + s * .1, s * .33, 0, Math.PI * 2);
  ctx.fill();
}

function yurt(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#f4dfbf';
  ctx.beginPath(); ctx.ellipse(0, 35, s * .55, s * .26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 35, s * .54, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a53d2d';
  ctx.fillRect(-s * .5, 36, s, 12);
  ctx.fillStyle = '#5b2f1e'; ctx.fillRect(-14, 42, 28, 42);
  ctx.restore();
}

function levelPalette(theme) {
  const palettes = {
    steppe: { top: '#2dbb8c', top2: '#58e2c5', base: '#2d2942', side: '#17162a', glow: 'rgba(67, 255, 204, .25)', coin: '#ffd15c' },
    bazaar: { top: '#2ec8ff', top2: '#8ff2ff', base: '#2a1940', side: '#130c22', glow: 'rgba(55, 200, 255, .28)', coin: '#ffd15c' },
    sunset: { top: '#ff7a59', top2: '#ffc07e', base: '#341423', side: '#190812', glow: 'rgba(255, 122, 89, .24)', coin: '#ffd15c' },
    future: { top: '#55d3ff', top2: '#d5f6ff', base: '#16283e', side: '#0a1220', glow: 'rgba(85, 211, 255, .32)', coin: '#7be5ff' }
  };
  return palettes[theme] || palettes.steppe;
}

function drawPlatforms(ctx, level, cam, t) {
  const pal = levelPalette(level.theme);
  for (const pl of level.platforms) {
    const x = pl.x - cam;
    if (x + pl.w < -40 || x > WORLD_W + 40) continue;
    ctx.save();
    ctx.shadowColor = pal.glow;
    ctx.shadowBlur = 14;
    const base = ctx.createLinearGradient(0, pl.y, 0, pl.y + pl.h);
    base.addColorStop(0, pal.base);
    base.addColorStop(1, pal.side);
    ctx.fillStyle = base;
    roundRect(ctx, x, pl.y, pl.w, pl.h + 8, 14);
    ctx.fill();

    const top = ctx.createLinearGradient(0, pl.y - 10, 0, pl.y + 14);
    top.addColorStop(0, pal.top2);
    top.addColorStop(1, pal.top);
    ctx.fillStyle = top;
    roundRect(ctx, x, pl.y - 12, pl.w, 24, 16);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = 'rgba(255,255,255,.08)';
    for (let i = 10; i < pl.w - 30; i += 42) {
      ctx.fillRect(x + i, pl.y + 16, 24, 8);
    }
    ctx.fillStyle = 'rgba(255, 219, 117, .22)';
    ctx.fillRect(x + 12, pl.y + pl.h - 10, pl.w - 24, 3);

    // edge runes
    ctx.fillStyle = 'rgba(100, 235, 255, .20)';
    for (let i = 12; i < pl.w - 16; i += 70) {
      ctx.beginPath();
      ctx.moveTo(x + i, pl.y + 5 + Math.sin(t * 2 + i) * 1.5);
      ctx.lineTo(x + i + 10, pl.y + 1);
      ctx.lineTo(x + i + 20, pl.y + 5 + Math.sin(t * 2 + i) * 1.5);
      ctx.lineTo(x + i + 10, pl.y + 9);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawCoins(ctx, coins, cam, t) {
  for (const coin of coins) {
    if (coin.taken) continue;
    const x = coin.x - cam, y = coin.y + Math.sin(t * 5 + coin.x * 0.01) * 3;
    const pulse = 1 + Math.sin(t * 7 + coin.x * 0.03) * 0.08;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(pulse, pulse);
    ctx.shadowColor = 'rgba(255, 206, 78, .55)';
    ctx.shadowBlur = 18;
    const g = ctx.createRadialGradient(-4, -5, 2, 0, 0, coin.r + 4);
    g.addColorStop(0, '#fff4ba');
    g.addColorStop(.45, '#ffd65c');
    g.addColorStop(1, '#c67d0d');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, coin.r, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#6a3700'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.42)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, coin.r - 5, .6, 2.5); ctx.stroke();
    ctx.fillStyle = '#7a4308'; ctx.font = 'bold 17px system-ui'; ctx.textAlign = 'center'; ctx.fillText('₸', 0, 6);
    ctx.restore();
  }
}

function drawGems(ctx, gems, cam, t) {
  for (const gem of gems) {
    if (gem.taken) continue;
    const x = gem.x - cam, y = gem.y + Math.sin(t * 4 + gem.x * 0.02) * 5;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * 2 + gem.x * 0.01) * .08);
    ctx.shadowColor = 'rgba(53, 239, 171, .6)'; ctx.shadowBlur = 20;
    const grad = ctx.createLinearGradient(0, -18, 0, 18);
    grad.addColorStop(0, '#eaffff');
    grad.addColorStop(.35, '#59f0ba');
    grad.addColorStop(1, '#139a75');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(18, -3); ctx.lineTo(10, 18); ctx.lineTo(-10, 18); ctx.lineTo(-18, -3); ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }
}

function drawTraps(ctx, traps, cam, t) {
  for (const tr of traps) {
    const x = tr.x - cam;
    if (x + tr.w < -30 || x > WORLD_W + 30) continue;
    ctx.save();
    ctx.fillStyle = 'rgba(16, 18, 32, .8)';
    ctx.fillRect(x, tr.y + tr.h - 10, tr.w, 10);
    for (let i = 0; i < tr.w; i += 18) {
      const glow = 0.45 + Math.sin(t * 7 + i) * 0.2;
      const spike = ctx.createLinearGradient(0, tr.y - 22, 0, tr.y + tr.h);
      spike.addColorStop(0, '#fff2cf');
      spike.addColorStop(.3, '#ffb56f');
      spike.addColorStop(1, '#60210f');
      ctx.fillStyle = spike;
      ctx.beginPath();
      ctx.moveTo(x + i, tr.y + tr.h);
      ctx.lineTo(x + i + 9, tr.y - 20 - (i % 2 ? 4 : 0));
      ctx.lineTo(x + i + 18, tr.y + tr.h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = `rgba(255, 123, 71, ${glow * .35})`;
      ctx.fillRect(x + i + 3, tr.y + tr.h - 3, 12, 3);
    }
    ctx.restore();
  }
}

function drawEnemies(ctx, enemies, cam, t) {
  for (const e of enemies) {
    if (e.dead) continue;
    const x = e.x - cam, y = e.y;
    if (x + 80 < -40 || x > WORLD_W + 40) continue;
    if (e.type === 'jalmauyz') {
      drawJalmauyz(ctx, x + 56, y + 62, t + e.phase, e.hp || 4);
      continue;
    }
    if (e.type === 'drone') {
      ctx.save();
      ctx.translate(x + 26, y + 26 + Math.sin(t * 5 + e.phase) * 5);
      ctx.shadowColor = 'rgba(67, 223, 255, .55)'; ctx.shadowBlur = 18;
      ctx.fillStyle = '#ecfbff'; ctx.beginPath(); ctx.ellipse(0, 0, 24, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#071828'; ctx.beginPath(); ctx.ellipse(0, 0, 17, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#53e4ff'; ctx.beginPath(); ctx.arc(-5, -1, 2.8, 0, Math.PI * 2); ctx.arc(6, -1, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#7be6ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 2, 7, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.shadowBlur = 0; ctx.strokeStyle = '#182942'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-22, -6); ctx.lineTo(-36, -14); ctx.moveTo(22, -6); ctx.lineTo(36, -14); ctx.moveTo(-12, 12); ctx.lineTo(-20, 22); ctx.moveTo(12, 12); ctx.lineTo(20, 22); ctx.stroke();
      ctx.restore();
      continue;
    }
    if (e.type === 'wolf') {
      drawWolf(ctx, x + 26, y + 58, t + e.phase);
      continue;
    }
    const palette = e.type === 'bay'
      ? { coat: '#27172f', trim: '#ffd15a', skin: '#d9a06f', hat: '#1b1120', bulky: 1.25, icon: '⚔' }
      : e.type === 'wife'
      ? { coat: '#214a61', trim: '#9ff7ff', skin: '#f2bf93', hat: '#4b395f', bulky: 1.12, icon: '✦' }
      : { coat: '#5a3822', trim: '#ffbd70', skin: '#ebb587', hat: '#3d281a', bulky: 0.95, icon: '!' };
    drawChaser(ctx, x + 27, y + 62, palette, t + e.phase, e.vx < 0 ? -1 : 1);
  }
}

function drawWolf(ctx, x, feetY, t) {
  ctx.save();
  ctx.translate(x, feetY);
  const step = Math.sin(t * 10) * 5;
  ctx.shadowColor = 'rgba(170, 215, 255, .18)'; ctx.shadowBlur = 10;
  ctx.fillStyle = '#1b2435';
  ctx.beginPath();
  ctx.moveTo(-30, -8); ctx.lineTo(-6, -28); ctx.lineTo(20, -24); ctx.lineTo(30, -16); ctx.lineTo(32, 6); ctx.lineTo(10, 14); ctx.lineTo(-18, 12); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4b5872';
  ctx.beginPath(); ctx.moveTo(12, -24); ctx.lineTo(38, -18); ctx.lineTo(44, -6); ctx.lineTo(32, 2); ctx.lineTo(18, -4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f4d2b1'; ctx.beginPath(); ctx.arc(35, -11, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff5868'; ctx.beginPath(); ctx.arc(34, -12, 2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#18212d'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, 4); ctx.lineTo(-18 - step, 22);
  ctx.moveTo(0, 6); ctx.lineTo(-2 + step, 24);
  ctx.moveTo(16, 6); ctx.lineTo(14 - step, 24);
  ctx.moveTo(30, 4); ctx.lineTo(32 + step, 22);
  ctx.stroke();
  ctx.strokeStyle = '#71819b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-30, -6); ctx.lineTo(-44, -24); ctx.stroke();
  ctx.restore();
}

function drawChaser(ctx, x, feetY, palette, t, dir = 1) {
  ctx.save();
  ctx.translate(x, feetY);
  ctx.scale(dir, 1);
  const step = Math.sin(t * 10) * 4;
  const bodyW = 24 * palette.bulky;
  const bodyH = 42 * palette.bulky;
  ctx.shadowColor = 'rgba(0,0,0,.28)'; ctx.shadowBlur = 12;
  ctx.strokeStyle = '#201015'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-10, -8); ctx.lineTo(-14 - step, 18); ctx.moveTo(10, -8); ctx.lineTo(14 + step, 18); ctx.stroke();
  ctx.lineWidth = 7; ctx.strokeStyle = palette.skin;
  ctx.beginPath(); ctx.moveTo(-bodyW * .7, -bodyH + 18); ctx.lineTo(-bodyW - 18, -bodyH + 30); ctx.moveTo(bodyW * .7, -bodyH + 18); ctx.lineTo(bodyW + 16, -bodyH + 24); ctx.stroke();
  const coat = ctx.createLinearGradient(0, -bodyH, 0, 0);
  coat.addColorStop(0, palette.coat); coat.addColorStop(1, '#151018');
  ctx.fillStyle = coat; roundRect(ctx, -bodyW, -bodyH, bodyW * 2, bodyH, 14); ctx.fill();
  ctx.fillStyle = palette.trim; ctx.fillRect(-bodyW + 3, -bodyH + 4, bodyW * 2 - 6, 4);
  ctx.fillRect(-4, -bodyH + 8, 8, bodyH - 16);
  ctx.fillStyle = palette.skin; ctx.beginPath(); ctx.arc(0, -bodyH - 12, 18 * palette.bulky, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1e130e'; ctx.beginPath(); ctx.arc(-6, -bodyH - 14, 2.5, 0, Math.PI * 2); ctx.arc(6, -bodyH - 14, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6d2816'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -bodyH - 8, 8, 0.2, Math.PI - 0.2); ctx.stroke();
  ctx.fillStyle = palette.hat; roundRect(ctx, -18 * palette.bulky, -bodyH - 32, 36 * palette.bulky, 12, 8); ctx.fill();
  ctx.fillStyle = palette.hat; ctx.beginPath(); ctx.arc(0, -bodyH - 24, 14 * palette.bulky, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = 'bold 14px system-ui'; ctx.textAlign = 'center'; ctx.fillText(palette.icon, 0, -bodyH + 12);
  ctx.restore();
}

function drawFinish(ctx, finishX, cam) {
  const x = finishX - cam;
  ctx.save();
  ctx.shadowColor = 'rgba(255, 191, 69, .3)'; ctx.shadowBlur = 16;
  ctx.fillStyle = '#3c2317';
  ctx.fillRect(x, 286, 16, 134);
  const flag = ctx.createLinearGradient(x + 16, 0, x + 126, 0);
  flag.addColorStop(0, '#ff5353'); flag.addColorStop(1, '#ffbf53');
  ctx.fillStyle = flag;
  ctx.beginPath();
  ctx.moveTo(x + 16, 294); ctx.lineTo(x + 126, 320); ctx.lineTo(x + 16, 354); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff3c0'; ctx.font = 'bold 22px system-ui'; ctx.fillText('FINISH', x + 34, 334);
  ctx.restore();
}

function drawCompanion(ctx, p, cam, t, companionId = 'botai') {
  const companion = COMPANIONS.find(c => c.id === companionId) || COMPANIONS[0];
  const x = p.x - cam - 50;
  const y = p.y + 34 + Math.sin(t * 4) * 6;
  const colorMap = {
    botai: '#35e5ff',
    tulpar: '#ffd35a',
    samruk: '#b7f3ff',
    barys: '#ffb347',
    kumis: '#fff4c2',
    shanyrak: '#7cff91',
    dombra: '#d975ff',
    aiwolf: '#ff5b8a'
  };
  const color = colorMap[companion.id] || '#35e5ff';

  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 18;

  if (companion.id === 'tulpar') {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y + 5, 28, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2b1408';
    ctx.beginPath();
    ctx.arc(x + 20, y - 5, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2b1408';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x - 12, y + 16); ctx.lineTo(x - 20, y + 28);
    ctx.moveTo(x + 8, y + 17); ctx.lineTo(x + 14, y + 30);
    ctx.stroke();
  } else if (companion.id === 'samruk') {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - 30, y);
    ctx.lineTo(x, y - 18);
    ctx.lineTo(x + 30, y);
    ctx.lineTo(x, y + 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#071422';
    ctx.beginPath(); ctx.arc(x + 5, y - 4, 4, 0, Math.PI * 2); ctx.fill();
  } else if (companion.id === 'barys' || companion.id === 'aiwolf') {
    ctx.fillStyle = companion.id === 'barys' ? '#ffb347' : '#2b3147';
    ctx.beginPath();
    ctx.ellipse(x, y + 6, 28, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 22, y - 4, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = companion.id === 'barys' ? '#2b1b0c' : '#ff5b8a';
    ctx.beginPath(); ctx.arc(x + 26, y - 7, 3, 0, Math.PI * 2); ctx.fill();
  } else if (companion.id === 'dombra') {
    ctx.strokeStyle = color;
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(x, y - 24); ctx.lineTo(x, y + 20); ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(x, y + 22, 16, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1a0d25';
    ctx.beginPath(); ctx.ellipse(x, y + 22, 8, 12, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    const body = ctx.createRadialGradient(x - 6, y - 4, 4, x, y, 24);
    body.addColorStop(0, '#ffffff');
    body.addColorStop(1, color);
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(x, y, 23, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#061523'; ctx.beginPath(); ctx.ellipse(x + 1, y, 15, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x - 5, y - 1, 2.8, 0, Math.PI * 2); ctx.arc(x + 7, y - 1, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + 1, y + 2, 7, 0.1, Math.PI - 0.1); ctx.stroke();
  }

  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 12px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText(companion.icon, x, y - 26);
  ctx.restore();
}

function drawBotai(ctx, p, cam, t) {
  drawCompanion(ctx, p, cam, t, 'botai');
}

function drawHero(ctx, p, cam, skinId, t) {
  const skin = SKINS.find(s => s.id === skinId) || SKINS[0];
  const x = p.x - cam, y = p.y;
  ctx.save();
  ctx.globalAlpha = p.inv > 0 && Math.floor(t * 12) % 2 ? 0.45 : 1;

  if (Math.abs(p.vx) > 120) {
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = `rgba(78, 234, 255, ${0.16 - i * 0.03})`;
      roundRect(ctx, x - i * 10 * Math.sign(p.vx), y + 12, 42, 56, 16);
      ctx.fill();
    }
  }

  if (p.shield > 0) {
    ctx.strokeStyle = 'rgba(41,210,255,.85)';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x + 21, y + 36, 56, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.35)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x + 21, y + 36, 46, .8, 2.8); ctx.stroke();
  }
  if (p.attack > 0) {
    ctx.strokeStyle = '#e8f1ff';
    ctx.lineWidth = 6;
    ctx.beginPath();
    if (p.dir > 0) ctx.arc(x + 56, y + 35, 36, -0.8, 0.8);
    else ctx.arc(x - 12, y + 35, 36, 2.35, 3.9);
    ctx.stroke();
  }
  person(ctx, x + 25, y + 78, skin.color, '', t, skin.hat, p.dir);
  ctx.restore();
}

function person(ctx, x, feetY, color, letter, t, hat = '#182d25', dir = 1) {
  ctx.save();
  ctx.translate(x, feetY);
  ctx.scale(dir, 1);
  const step = Math.sin(t * 12) * 5;
  const bob = Math.sin(t * 6) * 2;
  ctx.translate(0, bob);

  ctx.strokeStyle = '#24140d'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-10, -12); ctx.lineTo(-14 - step, 18); ctx.moveTo(10, -12); ctx.lineTo(14 + step, 18); ctx.stroke();

  // coat
  const coat = ctx.createLinearGradient(0, -68, 0, -14);
  coat.addColorStop(0, '#25a2c8');
  coat.addColorStop(.55, color || '#1f87aa');
  coat.addColorStop(1, '#12445e');
  ctx.fillStyle = coat;
  roundRect(ctx, -18, -66, 36, 50, 12); ctx.fill();
  ctx.fillStyle = '#ffd56e';
  ctx.fillRect(-15, -62, 30, 3);
  ctx.fillRect(-3, -58, 6, 34);
  ctx.fillRect(-15, -26, 12, 3);
  ctx.fillRect(3, -26, 12, 3);

  // arms
  ctx.strokeStyle = '#f3c397'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(-16, -52); ctx.lineTo(-29, -36); ctx.moveTo(16, -52); ctx.lineTo(30, -34); ctx.stroke();

  // legs/boots
  ctx.fillStyle = '#1b2233'; roundRect(ctx, -14, -18, 12, 22, 6); ctx.fill(); roundRect(ctx, 2, -18, 12, 22, 6); ctx.fill();
  ctx.fillStyle = '#2d1a0c'; roundRect(ctx, -17 - step * .18, 2, 15, 8, 5); ctx.fill(); roundRect(ctx, 2 + step * .18, 2, 15, 8, 5); ctx.fill();

  // belt
  ctx.fillStyle = '#5a3117'; roundRect(ctx, -16, -34, 32, 7, 4); ctx.fill();
  ctx.fillStyle = '#dba74e'; roundRect(ctx, -5, -35, 10, 9, 3); ctx.fill();

  // head/hair/hat
  ctx.fillStyle = '#f4bc86'; ctx.beginPath(); ctx.arc(0, -80, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#17100c';
  ctx.beginPath();
  ctx.moveTo(-17, -84); ctx.quadraticCurveTo(-2, -102, 16, -88); ctx.lineTo(14, -98); ctx.lineTo(20, -84); ctx.quadraticCurveTo(8, -98, -12, -94); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = hat; roundRect(ctx, -19, -100, 38, 12, 8); ctx.fill();
  ctx.strokeStyle = '#ffd86a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-12, -94); ctx.lineTo(12, -94); ctx.stroke();

  // face
  ctx.fillStyle = '#20150e'; ctx.beginPath(); ctx.arc(-7, -82, 3, 0, Math.PI * 2); ctx.arc(7, -82, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7c351d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -75, 8, 0.2, Math.PI - 0.2); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.beginPath(); ctx.arc(-6, -86, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}


function drawParticles(ctx, g, cam) {
  if (!g.particles) return;
  ctx.save();
  for (const p of g.particles) {
    const a = Math.max(0, Math.min(1, p.life));
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(p.x - cam, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFloatingTexts(ctx, g, cam) {
  if (!g.floatingTexts) return;
  ctx.save();
  ctx.font = '900 18px system-ui';
  ctx.textAlign = 'center';
  for (const f of g.floatingTexts) {
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
    ctx.fillStyle = f.color;
    ctx.strokeStyle = 'rgba(0,0,0,.7)';
    ctx.lineWidth = 4;
    ctx.strokeText(f.text, f.x - cam, f.y);
    ctx.fillText(f.text, f.x - cam, f.y);
  }
  ctx.restore();
}

function drawBossAlert(ctx, W, H, life) {
  ctx.save();
  const alpha = Math.min(1, life / 1.2);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(255, 22, 86, .13)';
  ctx.fillRect(0, 0, W, H);
  ctx.translate(W / 2, 82);
  ctx.fillStyle = 'rgba(12, 8, 18, .86)';
  ctx.strokeStyle = '#ff3b76';
  ctx.lineWidth = 3;
  roundRect(ctx, -255, -28, 510, 58, 16);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffe4ee';
  ctx.font = '900 25px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('⚠ AI KHAN SUMMONED JALMAUYZ!', 0, 10);
  ctx.restore();
}

function drawJalmauyz(ctx, x, y, t, hp = 4) {
  ctx.save();
  ctx.translate(x, y);
  ctx.shadowColor = 'rgba(255, 35, 145, .55)';
  ctx.shadowBlur = 22;
  const body = ctx.createRadialGradient(0, 25, 10, 0, 40, 80);
  body.addColorStop(0, '#5b2aff');
  body.addColorStop(.55, '#28143e');
  body.addColorStop(1, '#070611');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, 52, 58, 70, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#100718';
  ctx.beginPath();
  ctx.moveTo(-34, 5); ctx.lineTo(-58, -54); ctx.lineTo(-16, -8); ctx.closePath();
  ctx.moveTo(34, 5); ctx.lineTo(58, -54); ctx.lineTo(16, -8); ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b952ff'; ctx.lineWidth = 4; ctx.stroke();

  ctx.fillStyle = '#25133a';
  ctx.beginPath();
  ctx.arc(0, 10, 46, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ff3b76';
  ctx.beginPath(); ctx.arc(-16, 0, 7, 0, Math.PI * 2); ctx.arc(16, 0, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.moveTo(-22, 28); ctx.lineTo(-9, 48); ctx.lineTo(-2, 29); ctx.lineTo(8, 48); ctx.lineTo(22, 28); ctx.closePath(); ctx.fill();

  ctx.strokeStyle = '#12040a';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  const swing = Math.sin(t * 5) * 6;
  ctx.beginPath();
  ctx.moveTo(-48, 48); ctx.lineTo(-82, 88 + swing);
  ctx.moveTo(48, 48); ctx.lineTo(82, 88 - swing);
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(0,0,0,.55)';
  roundRect(ctx, -55, -82, 110, 10, 5); ctx.fill();
  ctx.fillStyle = '#ff3b76';
  roundRect(ctx, -55, -82, 110 * (hp / 4), 10, 5); ctx.fill();
  ctx.restore();
}


function drawGhost(ctx, path, cam, t) {
  if (!path || path.length < 2) return;
  ctx.save();
  ctx.globalAlpha = 0.32 + Math.sin(t * 4) * 0.08;
  ctx.strokeStyle = '#9ff4ff';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  let started = false;
  for (let i = 0; i < path.length; i += 3) {
    const p = path[i];
    const x = p.x - cam + 25;
    const y = p.y + 40;
    if (x < -60 || x > WORLD_W + 60) continue;
    if (!started) {
      ctx.moveTo(x, y);
      started = true;
    } else {
      ctx.lineTo(x, y);
    }
  }
  ctx.stroke();
  ctx.setLineDash([]);

  const visible = path.find(p => p.x - cam > 0 && p.x - cam < WORLD_W);
  if (visible) {
    ctx.fillStyle = 'rgba(159,244,255,.18)';
    ctx.strokeStyle = 'rgba(159,244,255,.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(visible.x - cam + 25, visible.y + 40, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#dffcff';
    ctx.font = '900 13px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('GHOST', visible.x - cam + 25, visible.y + 5);
  }
  ctx.restore();
}

function drawHeatOverlay(ctx, W, H, heat) {
  const alpha = Math.min(0.20, (heat - 70) / 160);
  ctx.save();
  ctx.fillStyle = `rgba(255, 35, 135, ${alpha})`;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255, 75, 160, .25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 80, 0);
    ctx.lineTo(i * 80 + 40, H);
    ctx.stroke();
  }
  ctx.restore();
}

function drawAIOverlay(ctx, W, event) {
  if (event === 'coin-rain') {
    ctx.fillStyle = 'rgba(255,200,60,.16)'; ctx.fillRect(0, 0, W, WORLD_H);
  } else if (event === 'speed') {
    ctx.strokeStyle = 'rgba(255,255,255,.25)';
    for (let i = 0; i < 15; i++) {
      ctx.beginPath(); ctx.moveTo(i * 80, 120 + (i % 6) * 48); ctx.lineTo(i * 80 + 65, 110 + (i % 6) * 48); ctx.stroke();
    }
  }
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
}

export default App;
