# Pollution Detective

An interactive HTML5 Canvas environmental detective game where you investigate polluted ecosystems, scan for hidden clues, follow pollution trails, and identify the true sources of air, water, and land pollution.

## How to Run
Open `index.html` directly in any modern web browser (Chrome, Edge, Firefox, or Safari). No build step or server is required.

## Controls
- **Move**: `W A S D` or `Arrow Keys`
- **Scanner**: Hold `SPACE` to reveal nearby hidden pollution clues
- **Investigate**: Press `E` near a revealed clue to identify the pollution source
- **Pause / Resume**: `P` or `Esc`

## Levels
1. **Riverside Park** (*Easy*) — Guided tutorial & first water pollution source
2. **Industrial Harbor** (*Easy*) — Competing hazard patterns & misleading decoys
3. **Hidden Dumping Ground** (*Medium*) — Dense forest & contaminated soil clues
4. **Toxic City** (*Medium*) — Factories, animated vehicles & wind-reactive air trails
5. **Contaminated River** (*Hard*) — Flowing river current & multiple discharge points
6. **Ultimate Mystery** (*Expert*) — Combined forest, river & industrial hazards

## Features
- HiDPI-scaled HTML5 Canvas (`900x540` logical resolution) with `requestAnimationFrame`
- Scanner energy & automatic recharge system
- Air, water, and land pollution trails
- Contaminated zones & moving hazards with invulnerability frames
- Countdown timer, safety/health meter, score bonuses, and 1–3 star ratings
- Persistent level unlocking via `localStorage`
- Synthesized Web Audio API background music, sound effects, mute, and volume controls
