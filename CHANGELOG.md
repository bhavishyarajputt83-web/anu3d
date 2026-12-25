# Changelog

## v0.1.0 — 2026-12-25
- Interactive 3D ball-and-stick molecule viewer (custom canvas renderer, no dependencies)
- Drag rotate, scroll/pinch zoom, auto-rotate, atom labels and bond toggles
- Click an atom for element info (Hindi + English, atomic number, atomic mass)
- 10 molecules: water, carbon dioxide, methane, ammonia, oxygen, nitrogen,
  benzene, ethanol, glucose (simplified open-chain), sodium chloride lattice fragment
- Hindi/English UI toggle and bilingual molecule facts
- Core library (`src/anu3d.js`) with 3D math, validation and molar-mass calculation
- Node test suite validating geometry, compositions and molar masses
