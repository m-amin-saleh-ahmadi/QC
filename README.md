# M.A.S.A. QC

Browser-based engineering quality-control workspace.

## Deployment
This repository is intended for GitHub Pages:
- Source: Deploy from a branch
- Branch: `main`
- Folder: `/(root)`
- Expected site URL: https://m-amin-saleh-ahmadi.github.io/QC/

## Main entry points
- `advanced-engineering-calculators.html` / `assets/js/masa-advanced-engineering-calculators.js` — formula-transparent 49-calculator suite covering concrete quantities, reinforcement, fluid mechanics, open-channel and pipe hydraulics, pump power, beam response, torsion, combined stress, thermal expansion/conduction, geotechnical index/seepage/infinite-slope screening, steel tension/weld/bolt-group screening, coating WFT/coverage/quantity, corrosion rate and dew point; includes SI-aware inputs, input guards, calculation JSON export, Persian/English interface labels and dedicated numerical/browser QA. Models are preliminary analytical tools with explicit exclusions, not a universal code-compliance engine.
- `lifecycle-engineering.html` — integrated site-to-structure project engineering lifecycle, with site/geotechnical screening, structural member calculations, corrosion allowance screening, traceable calculation records and links into coating/blasting/QMS workbenches.
- `frame-analysis.html` / `assets/js/masa-planar-frame-engine.js` — 2D linear-elastic planar-frame direct-stiffness analysis (Euler–Bernoulli elements, 3 DOF/node, nodal loads, reactions and member end forces), with explicit model boundaries and a cantilever benchmark.
- `tests/planar-frame-engine.test.cjs` — cantilever displacement/rotation/reaction benchmark and mechanism/singularity guards.
- `assets/js/masa-site-structural-engine.js` — independent SI-based calculation engine for effective stress, Boussinesq point-load stress, Meyerhof strip-footing bearing, Rankine active earth pressure, 1D primary consolidation, immediate circular-footing settlement, section properties, beam response, Euler buckling, basic wind pressure and corrosion-allowance screening.
- `schemas/engineering-calculation-record.schema.json` — versioned project/asset calculation-record contract for interoperable discipline outputs.
- `schemas/ground-investigation-record.schema.json` — structured borehole, soil-layer, SPT/CPT and groundwater field-observation contract.
- `schemas/structural-system-basis.schema.json` — structural material/system, diaphragm, geometry, foundation concept, code basis and load-path record contract.
- `tests/site-structural-engine.test.cjs` and `.github/workflows/site-structural-engineering-qa.yml` — numerical and browser-script regression validation.
- `index.html` — M.A.S.A. QC dashboard and entry to specialist modules.
- `fractal-qms.html` — recursive project-to-evidence architecture, parent–child data contract, repeatable quality lifecycle, module navigation, roll-up KPIs and governance boundaries.
- `coating-lab.html` — coating, blasting, environment and defect-diagnosis calculators.
- `materials/advanced-mcda.html` and `materials/advanced-mcda.js` — advanced coating-system, lining and abrasive selection workspace with mandatory technical gates, TOPSIS, PROMETHEE II, VIKOR, ELECTRE III screening, MULTIMOORA, Pareto fronts, weight-sensitivity analysis, per-criterion preference/veto thresholds, live OpenAlex/Crossref scholarly metadata search, multi-layer primer/intermediate/topcoat DFT/WFT and procurement schedule, coating material quantities and abrasive demand calculations.
- `tests/advanced-mcda.test.cjs` — numerical regression checks for the advanced decision engine.
- `.github/workflows/advanced-decision-regression.yml` — pull-request and push validation for the new engine and existing engineering regression suites.
- `geometry-components.html` — detailed component geometry and paintable surface take-off.
- `cad-bim-takeoff.html` / `cad-bim-takeoff.js` — offline-first import and surface take-off for DXF entities, IFC4 triangulated face sets, tessellated STEP subsets, OBJ, STL and triangle CSV; topology screening, interactive orbit/zoom 3D mesh preview, unit scaling, per-group coating-scope classification, automatic IFC SI length-unit detection (when declared), DFT/volume-solids paint estimation, bilingual interface and CSV/JSON export.
- `tests/cad-bim-takeoff.test.cjs` — regression tests for mesh area, closed-shell volume, OBJ/STL/DXF/IFC/CSV import and coating volume estimation.
- `tests/geometric-calculators.test.cjs` — catalogue integrity and numerical regression tests for all 22 new geometric take-off calculators.
- `steel-tables.html` — user-dimensioned steel section properties and standards gateways.
- `engineering-schematics.html` — equations, engineering schematics, workflows and calculation governance.
- `engineering.html` — expanded engineering calculator catalogue.

## Coating thickness mapping and inspection visualization

- `thickness-mapping.html` / `thickness-mapping.js` — bilingual, browser-local DFT inspection mapping for tank shells, pipe shells, I/H profiles, channels, angles, plates and projected formed heads; internal/external survey selection; numbered spot readings; inverse-distance-weighted (IDW) contour visualization; user-defined minimum/maximum screening; measurement register; SVG, PNG and CSV export; print/PDF output.
- `tests/thickness-mapping.test.cjs` — JavaScript syntax and feature-contract checks.
- Tank/pipe coordinates use circumferential angle (0–360°) and axial/vertical station (m). Flat/profile coordinates use normalized developed-face coordinates (0–100) and explicit face labels. Interpolated pixels are visualization only and never count as measurements. Acceptance screening is applied only to recorded readings; verify sampling density, gauge calibration, edge corrections and project-specific acceptance rules.

## Engineering calculation policy
Calculations run in the user's browser. Inputs are validated and calculations use SI units internally. Each model displays its governing equation and assumptions. Approximate models are explicitly identified; verify all outputs against approved drawings, project specifications and applicable standards before engineering or procurement use.

## Quality management workbench

- `quality-management.html` — offline-first ITP planner, inspection/test record evaluation against user-entered project limits, NCR/CAPA closure gates, I-MR statistical process monitoring, detection-probability sample-size estimate, local browser save and JSON/CSV export/import.
- `quality-management-engine.js` — testable calculation and workflow rules. Hold-point release is not inferred from a passing measurement; NCR closure requires documented containment, root cause, corrective action, effectiveness evidence, verification and explicit authorization.
- `tests/quality-management-engine.test.cjs` — regression tests for acceptance evaluation, hold-point release, NCR closure, I-MR statistics, detection sample sizing, ITP validation and CSV formula-injection protection.

The sampling calculator estimates the number of independent opportunities required to detect at least one defect at a specified defect probability and confidence. It is not an ISO 2859-1 / ANSI/ASQ Z1.4 acceptance-sampling table and does not generate Ac/Re values. I-MR capability indices are preliminary and require a stable, representative process and an appropriate distribution model. Browser-local records are not a controlled QMS repository or encrypted backup.

## Material assurance and batch / lot traceability

- `material-traceability.html` — local-first material register and workflow for batch/lot/heat/serial identification, quarantine, incoming inspection, certificate references, authorized release, stock issue, actual consumption, supplier return/disposal, quantity reconciliation, mix/kit genealogy and forward/backward asset trace.
- `material-traceability-engine.js` — testable release gates, quantity controls, transaction validation, mix-component identity checks and trace queries.
- `tests/material-traceability-engine.test.cjs` — regression tests for quarantine/release, expired-lot blocking, issue/consume limits, supplier return, reconciliation, traceability and CSV formula-injection protection.
- `docs/MATERIAL_TRACEABILITY_PROCEDURE.md` — systematic material-control procedure, role matrix, receipt and inspection workflow, material-specific requirements for coatings/hardeners/thinners, abrasives, steel/heat numbers, rebar, concrete, welding consumables, cables and instruments, storage/FEFO, issue/consumption, NCR disposition, audit drills and record retention.

The tool records one distinct manufacturer/product/batch identity per lot and links stock transactions to work packages and exact area/asset tags. Plural-component coating kits retain separate Part A/Part B and additive batch identities. The generic software release gate is an administrative completeness check, not a universal technical acceptance criterion. Certificate authenticity, project-specific limits, document-control approval, physical segregation, signatures and multi-user audit trail remain governed by the approved project QMS. Browser-local storage is a prototype record store, not a validated enterprise QMS.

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


## Multidisciplinary QC field toolkit

- `quality-control.html` — browser-based QC workbench for concrete, reinforcement, steel fabrication, welding, cutting and NDT.
- `quality-control-engine.js` — SI-first transparent calculation engine: concrete volume/order allowance, water–cement ratio, cement requirement, concrete compressive strength and sample statistics, aggregate moisture correction, rebar mass/lap allowance, plate mass, welding heat input, weld consumable estimate, bolt torque estimate, cutting kerf loss, NDT examination extent, thin-wall pipe hoop-stress screening and hydrotest pressure multiplier.
- `quality-control-library.html` — official standards gateways, open-source engineering software, research datasets and licensing guidance.
- `tests/quality-control-engine.test.cjs` — numerical regression tests for the new calculations.

The toolkit supplements, and does not replace, the existing coating, blasting, geometry, steel-section, material decision and defect-diagnosis engines. It intentionally links to publisher-controlled standards instead of redistributing copyrighted standards. External software is linked rather than copied unless its license explicitly permits redistribution. Verify all formulas, coefficients, material properties, procedures and acceptance criteria against the approved project documents and the applicable standard edition before field use.


## Engineering result transfer (cross-calculator)

The QC engineering workbench, CAD/BIM take-off page and coating-thickness mapping studio load `assets/js/result-transfer.js`. This is a browser-local exchange layer; it does not transmit clipboard data to a server.

- **Copy result** exports the primary finite numeric result and its displayed unit.
- **Copy full output** exports a versioned JSON package (`masa-qc-result/v2`) with source calculator, timestamp, primary value, unit, available sub-results, source inputs and metadata.
- **Paste result** is available beside numeric inputs. Full packages allow the operator to select the primary or an available numeric sub-result. Plain numeric clipboard values are also accepted.
- Supported conversions include length, area, volume, mass, pressure, thickness, temperature (including affine °C/°F/K conversion), time, ratio, force, moment, energy, density and selected engineering derived units. Unknown or dimensionally incompatible units are not silently converted.
- Target units are inferred only from explicit unit tokens in the input label or `data-unit` / `data-target-unit` attributes. When a unit is missing or not recognized, the operator receives a confirmation warning and must verify dimensional compatibility.
- Clipboard access requires a secure browser context (HTTPS or localhost) and browser permission. If unavailable, the UI reports the limitation; it does not pretend the transfer succeeded.
- Transfer is an operator-controlled convenience, not an engineering approval. Verify units, basis, coating scope, measurement method, uncertainty, applicable specification and assumptions before using a transferred value in a calculation or inspection decision.

Regression coverage: `node tests/result-transfer.test.cjs` (numeric parsing, invalid text rejection, unit conversions, temperature conversion, dimension mismatch, package integrity and output selection).


## Minimum calculator coverage on every QC page
- All 33 HTML pages load `assets/js/masa-page-calculator-suite.js`.
- Each page displays 12 context-ranked calculator cards and exposes the full 49-calculator cross-discipline catalogue through its selector and search.
- The common engine includes civil quantities, structural mechanics, geotechnical screening, hydraulics, tanks/piping, steel connections, coatings, blasting, corrosion/integrity and thermal calculations.
- `tests/page-calculator-coverage.test.cjs` enforces page coverage and engine catalogue size; `.github/workflows/page-calculator-coverage.yml` runs syntax, numerical and page-coverage QA.
