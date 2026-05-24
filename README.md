# Qazaq Quest: Khan Chase

Kazakh cartoon-style runner/platformer game with AI Khan, Qazaq Batyr Kose, Botai companion, shop, powers, achievements, gallery and DeepSeek-powered live events.

## What is inside

- React + Vite
- Playable side-scrolling platformer
- 4 levels: steppe, bazaar, chase, future city
- Coins, gems, traps, enemies, finish flag
- Character wardrobe / skins
- Super powers shop
- Achievements screen
- Visual gallery with generated game art
- Botai AI companion in gameplay
- Keyboard + mobile touch controls
- DeepSeek AI narrator / game director through backend API
- Local fallback if API is missing

## Controls

- `A / D` or `← / →` — move
- `Space / W / ↑` — jump
- `E` — attack
- Touch buttons work on mobile

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev:full
```

Open:

```bash
http://localhost:5173
```

## .env.local

```env
DEEPSEEK_BASE_URL=http://167.172.161.45/v1
DEEPSEEK_MODEL=deepseek-v4-pro
DEEPSEEK_API_KEY=your_key_here
PORT=8787
```

Do not paste your API key into frontend code. Use `.env.local` or Vercel Environment Variables.

## Vercel

Set Environment Variables:

```env
DEEPSEEK_BASE_URL=http://167.172.161.45/v1
DEEPSEEK_MODEL=deepseek-v4-pro
DEEPSEEK_API_KEY=your_key_here
```

Build command:

```bash
npm run build
```

Output folder:

```bash
dist
```


## Ultimate Edition

This version develops the original Qazaq Quest idea instead of turning it into a Subway-style copy.

New features:

- 8 playable levels / chapters
- 12 playable hero skins
- 8 companions with bonuses
- Talent Tree with permanent upgrades
- World Map / chapters
- Settings screen
- more achievements
- companion abilities connected to gameplay
- skin roles connected to gameplay
- AI Heat adaptive difficulty
- Daily Mission System
- Best Run Ghost
- AI Khan Challenge choices
- Jalmauyz boss event

Gameplay upgrades:

- different companion bonuses: shield, dash, jump, coin bonus, combo, heat control
- different skin roles: speed, tech, attack, tank, coin, jump, legend
- talents: extra heart, energy core, boss slayer, coin master, dash master
- more levels and longer progression
- responsive UI for desktop and mobile


## Final Talent Tree Upgrade

Last version added a bigger Talent Tree and connected it to real gameplay:

- 18 talents total
- 5 talent tiers
- Double Jump talent
- Magnet Mind talent
- Combo Keeper talent
- Fast Tricks talent
- Shockwave Dash talent
- AI Heat Control talent
- Gem Finder talent
- Phoenix Revive talent
- Time Slow talent
- AI Hacker talent
- Treasure Rain talent
- Trap Phantom talent

Gameplay changes:

- talents are shown with tier and type
- talents affect jump, dash, coins, heat, traps, enemies and revive
- new in-game talent status card
- improved Talent Tree UI for defense presentation


## Audio Update

Uploaded audio files were added into the game:

- `public/assets/audio/coin.mp3` — coin / bonus sound
- `public/assets/audio/error.mp3` — damage / wrong choice sound
- `public/assets/audio/victory.mp3` — level win sound
- `public/assets/audio/ambient.mp3` — game background loop

Audio is controlled in the Settings screen:

- Audio ON/OFF
- SFX Volume
- Music Volume

Because browsers block autoplay, music starts after the first gameplay click/start.


## Background Music Replaced

The old background game audio was removed and replaced with the uploaded music file.
The project still uses the same internal path:

```text
public/assets/audio/ambient.mp3
```

So no code changes are required for background music playback.

## Lite Edition

Large 4K asset pack was removed to reduce the project size for GitHub and Vercel deployment. Core gameplay, audio, English UI, AI API, characters, levels, talents and main visual assets remain.
