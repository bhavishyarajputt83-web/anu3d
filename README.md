# Anu3D — Interactive 3D Molecule Viewer

![Anu3D banner](assets/banner.svg)

**Anu3D** (अणु = molecule) is a free, open-source 3D molecule viewer for
students, in **Hindi + English**. Drag to rotate molecules, zoom in, click
atoms to learn element names — no installation, no dependencies, works in
any modern browser.

**Anu3D** छात्रों के लिए मुफ़्त, ओपन-सोर्स 3D अणु दर्शक है — **हिन्दी + English**
में। अणुओं को खींचकर घुमाएँ, ज़ूम करें, परमाणु पर क्लिक करके तत्व का नाम जानें।
कोई installation नहीं, कोई dependency नहीं।

## Features / विशेषताएँ

- 🧪 **10 molecules**: water, carbon dioxide, methane, ammonia, oxygen,
  nitrogen, benzene, ethanol, glucose (simplified open-chain), and a sodium
  chloride lattice fragment
- 🖱️ Drag to rotate · scroll/pinch to zoom · auto-rotate toggle
- 🏷️ Atom labels and bond display toggles (single/double/triple bonds drawn distinctly)
- 👆 Click any atom → element name (Hindi + English), atomic number, atomic mass
- 📋 Info panel: formula, molar mass, facts, uses, geometry notes
- 🔍 Search molecules in Hindi, English or formula
- 🌐 Hindi/English UI toggle
- 🎨 Custom canvas 3D renderer — zero CDN, zero tracking, works offline after load

## Run locally / लोकल चलाएँ

```bash
git clone https://github.com/bhavishyarajputt83-web/anu3d.git
cd anu3d
npm run serve        # open http://localhost:8000
npm test             # geometry, composition & molar-mass tests
```

Or just open the GitHub Pages site for this repository in your browser.

## Chemistry accuracy / रसायन शुद्धता

Small-molecule geometry uses standard experimental bond lengths/angles
(water 104.5°, methane tetrahedral 109.5°, linear CO₂, ammonia ≈107.8°).
Glucose is a **labelled simplified schematic** (open-chain form), benzene
shows one Kekulé form of delocalised bonds, and NaCl is shown as a lattice
fragment because salt is an ionic crystal, not separate molecules. Details
and sources: [docs/GEOMETRY.md](docs/GEOMETRY.md). Molar masses are computed
from standard atomic weights and verified by the test suite.

## Project structure

```
index.html        Web app shell
app.js            Canvas 3D renderer + interaction
style.css         Styling
src/anu3d.js      Core library: 3D math, validation, molar mass
data/molecules.json  Molecule library (atoms in angstrom, bonds)
test/             Node test suite
docs/             Geometry notes & roadmap
```

## Contributing / योगदान

New molecules and Hindi improvements are welcome — chemistry changes must
cite a source (NCERT / IUPAC / PubChem). See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE) © 2026 Bhavishya Rajput
