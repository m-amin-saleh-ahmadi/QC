# M.A.S.A. QC

Browser-based engineering quality-control workspace.

## Deployment
This repository is intended for GitHub Pages:
- Source: Deploy from a branch
- Branch: `main`
- Folder: `/(root)`
- Expected site URL: https://m-amin-saleh-ahmadi.github.io/QC/

## Current pages
- `index.html` — platform dashboard and 12-module architecture.
- `geometry.html` — initial client-side geometry and surface-area calculator.

## Engineering calculation policy
Calculations run in the user's browser. Inputs are validated and calculations use SI units internally. Each model displays its governing equation and assumptions. Approximate models are explicitly identified; verify all outputs against approved drawings, project specifications and applicable standards before engineering or procurement use.

## Roadmap
1. Expand geometry library for tanks, piping, structural sections, concrete, timber, masonry and industrial assets.
2. Add coating, blasting, corrosion and environmental calculators.
3. Add inspection, ITP, NCR, statistical QC and reporting workflows.
4. Add local export formats and traceable calculation records.

© M.A.S.A. QC

## Expanded engineering suite

- `coating-engine.js` — original 24 paint, environment, preparation, inspection and cost calculators plus 18 coating-defect diagnostic guides.
- `engineering-calculators.js` — 25 additional engineering calculators for common geometry, tank/pipe surface area, theoretical mass, mixed volume solids, paint loss factors, abrasive balance, nozzle wear, corrosion screening, repair quantity, DFT and adhesion statistics.
- `coating-lab.html` — bilingual interactive calculator and defect-diagnosis interface.
- `engineering-schematics.html` — engineering formula catalogue, geometry schematics, process flowcharts and calculation governance.
- `tests/engineering-calculators.test.js` — numerical regression tests for the extended calculation library.

Run locally with Node.js:
```bash
node tests/coating-engine.test.js
node tests/engineering-calculators.test.js
node --check engineering-calculators.js
```

The current catalogue contains 49 calculators and 18 defect guides. This is a growing engineering library, not a claim that every possible equipment geometry, coating chemistry or code-specific assessment has been implemented. Each result remains conditional on validated inputs, the approved project specification, product data and the governing standard edition.


## Steel geometry and multidisciplinary engineering subsystem

- `steel-engine.js` — section property calculations for I/H, channel, angle, tee, RHS/SHS, CHS, round, hexagonal, plate and rectangular sections; 25 geometry, structural, mechanical, civil and architectural calculators.
- `steel-tables.html` — section-property interface, common material references, standards and links to licensed Key to Steel / Stahlschlüssel data.
- `geometry-components.html` — plate, pipe, tank shell, elbow, flange, reducer, box, sphere, spherical cap, annular plate and washer take-off tools.
- `tests/steel-engine.test.js` — numerical regression checks for section properties, surface take-off, pressure, beam deflection, shaft torsion and mass.

The section-property engine computes from user-entered dimensions; it does not silently assign a standard designation to a user-defined geometry. Standard section dimensions and material properties must be sourced from the exact applicable standard edition, manufacturer data or licensed database. Key to Steel / Stahlschlüssel is linked as an external licensed reference; its proprietary database is not copied into this repository.
