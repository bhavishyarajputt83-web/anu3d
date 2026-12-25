# Contributing to Anu3D

Thank you for helping students learn chemistry in Hindi and English!

## Ground rules
- **Chemistry accuracy first.** Any change to molecule data (coordinates, bond
  lengths/angles, molar masses, facts) must cite a reliable source in the pull
  request — e.g. NCERT textbooks, IUPAC, PubChem, or a peer-reviewed reference.
  Unsourced chemistry changes will not be merged.
- Simplified/schematic structures must be labelled as simplified in the data
  (`geometry` field) and UI, like glucose in v0.1.0.
- Keep zero runtime dependencies: plain HTML/CSS/JS, no CDN links.
- Hindi text should be natural and checked; English text simple and clear.

## Adding a molecule
1. Add an entry to `data/molecules.json` (atoms in angstrom, bonds with order).
2. Add/extend tests in `test/anu3d.test.js` (composition, molar mass, key angle).
3. Document geometry sources/approximations in `docs/GEOMETRY.md`.
4. Run `npm test` — all tests must pass.

## Running locally
```bash
npm run serve   # then open http://localhost:8000
npm test
```
