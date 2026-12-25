# Material Identification, Incoming Inspection and Batch/Lot Traceability Procedure

**Document type:** Engineering QC procedure / implementation guide  
**Applies to:** Coatings, hardeners, thinners, abrasives, steel, reinforcement, cementitious materials, concrete admixtures, welding consumables, piping items, valves, cables, instruments and other project-controlled materials.  
**Authority:** The contract, approved material submittal, purchase specification, ITP, applicable code/standard edition and manufacturer instructions take precedence over this generic guide. No generic numerical acceptance limits are created here.

## 1. Purpose and traceability objective

Establish documented identity, status, conformity, custody, location and use of every controlled material lot from procurement and receipt through inspection, storage, issue, installation/consumption, return, repair/replacement and final dossier.

A complete trace must support both directions:

- **Forward trace:** manufacturer/product/batch/lot/serial → receipt → inspection/release → stock transactions → every work package, asset, tag, spool, weld, coating zone or installed location.
- **Backward trace:** asset/tag/zone/spool/weld → all material batches and component lots used → supplier/manufacturer → certificates, incoming inspection, release approval and related NCRs.

A material identity must never be inferred from a similar product name, colour, package appearance or adjacent pallet. Preserve the manufacturer's original marking and label evidence.

## 2. Roles and responsibilities

| Role | Minimum responsibility |
|---|---|
| Procurement / expediting | Approved vendor and manufacturer, purchase specification, PO and delivery-document consistency |
| Warehouse / material controller | Receipt count, segregation, identification, storage conditions, FIFO/FEFO, stock movements and custody |
| QC inspector / material inspector | Independent incoming verification, sampling per approved ITP, inspection report, traceability and nonconformance initiation |
| Discipline engineer / material specialist | Technical review against approved submittal, design, code, compatibility and project specification |
| QA/QC manager or delegated authority | Formal release, concession/deviation approval within authority, NCR disposition and audit |
| Construction / applicator / foreman | Verify released status before issue/use, record actual batch and location, consumption and unused returns |
| Document controller | Controlled revisions, certificate index, retention, dossier and record retrieval |

The same individual should not self-approve a hold point where the project ITP or QMS requires independent/client/third-party witnessing.

## 3. Material master and unique lot identity

Maintain two separate identities:

1. **Material master / product identity:** internal material code, description, manufacturer, trade name, product/part code, grade/class, size and approved submittal revision.
2. **Receipt lot identity:** internal material record ID linked to the exact manufacturer batch/lot/heat/serial, receipt, PO, delivery note, quantity and unit.

Minimum data fields:

- Project, contract, package, discipline and material category.
- Internal material record ID; material description; manufacturer legal name; manufacturing site if relevant; product/part code and revision.
- Manufacturer's exact batch/lot/heat/cast/coil/serial number(s); do not normalize away leading zeros or punctuation.
- Supplier, PO line, delivery note, packing list, invoice/GRN and shipment/container reference where applicable.
- Manufacturing date, expiry / retest / shelf-life date and receipt date.
- Quantity received, package count, unit of measure, damaged/short quantity and accepted quantity.
- Storage location and preservation requirement.
- Approved material submittal, technical data sheet (TDS), safety data sheet (SDS), specification and revision.
- Certificate type, number, issuer, date, revision, heat/lot covered, test standard and scope.
- Incoming material inspection report (MIR/IR), sampling/testing reports, photographs and inspector.
- Current status, status history, release approver, date, restrictions and linked NCR/deviation.

One lot record must not combine different manufacturer batch numbers, steel heats, cable drums, coating components or any identity that must remain separately traceable. Where one delivery contains multiple lots, create separate lot records. If a single lot is split into sublots, preserve parent-child genealogy and quantity reconciliation.

## 4. Receipt and quarantine workflow

1. Match PO and approved submittal against supplier, manufacturer, product code, grade, dimensions, quantity and delivery documents.
2. Inspect transport damage, contamination, moisture ingress, corrosion, broken seals, tampered packaging, missing labels and preservation condition.
3. Photograph package labels and material markings so the batch/lot/serial is legible; link each image to the receipt record.
4. Transcribe the batch/lot/heat/serial exactly. Independently verify the physical label against CoC/CoA/MTC and packing list.
5. Check certificate completeness, authenticity indicators, issuer, date, applicable product/lot/heat, scope, test results and standard edition. A certificate with a mismatched batch or heat is not evidence for the received material.
6. Verify manufacture/expiry/retest dates and required storage/transport conditions. Quarantine expired, damaged, unidentified, mixed, wet, contaminated or document-deficient items.
7. Perform project-defined sampling, tests, dimensional checks, PMI, visual checks or third-party verification only as required by approved specification/ITP.
8. Raise an MIR and record objective evidence, discrepancies, photographs, test reports and disposition recommendation.
9. Keep all received material in QUARANTINE until the authorized release authority has reviewed the required evidence. Receipt into the warehouse is not technical acceptance.

Typical statuses: QUARANTINE, UNDER INSPECTION, RELEASED, RELEASED WITH RESTRICTION (only where formally authorized), REJECTED, ON HOLD / NCR, EXPIRED, RETURNED TO SUPPLIER, CONSUMED, SCRAPPED. Every status change needs user, date/time, reason, evidence and authorization. Never silently overwrite a prior status.

## 5. Incoming inspection and release decision

Create a project-specific inspection checklist from the approved ITP and material submittal. The generic software gate is only an administrative completeness check.

At minimum assess:

- Identity: manufacturer, product code, grade/class, batch/heat/serial, labels and marking.
- Documentation: PO, delivery note, approved submittal, TDS/SDS, CoC/CoA/MTC and required third-party certificates.
- Technical compliance: correct specification, grade/class, dimensions, physical/chemical/mechanical properties, compatibility and revision.
- Condition: packaging, seal, contamination, corrosion, moisture, damage and preservation.
- Date control: manufacture, shelf life, expiry and retest validity at intended use date.
- Quantity and units: received, damaged, sampled, accepted, rejected and quarantined quantities.
- Tests: method, equipment ID, calibration status, sample identity, location, results, acceptance criterion and report number.

A release decision must identify the authorized approver, MIR, assessment date, evidence set and any restrictions. Passing a single inspection item or a certificate review does not automatically release a lot. Any deviation requires the formal concession/deviation workflow and customer/design authority approval where required.

## 6. Material-specific verification matrix

### 6.1 Protective coatings, linings, hardeners and thinners

- Record manufacturer, exact product/trade name, product code, colour/shade, component designation (Part A/base, Part B/hardener, thinner/additive), batch/lot, package size, manufacture date, expiry and storage conditions.
- Verify each component against the approved coating schedule, TDS/SDS, approved submittal, colour reference and specified coat function (primer/intermediate/topcoat/lining).
- Verify CoC/CoA where specified, batch label, unopened package, seal, leakage, skinning, gelling, settling, contamination, storage temperature excursion and shelf-life.
- For plural-component systems, record the actual paired Part A and Part B batch numbers for every mix. Also record thinner/additive batch if used, actual quantities, TDS mix ratio and basis (volume or mass), mixing time, induction time where applicable, pot-life expiry, ambient/material conditions, applicator, mix ID, coat/layer, asset and zone.
- Never combine different batches or components, substitute thinner, alter mix ratio or extend pot life unless expressly permitted by the manufacturer and approved project procedure.
- Retain batch-to-zone genealogy and link each mix to surface-preparation, environmental, WFT/DFT, adhesion and final inspection reports.
- If one paint batch is applied to multiple areas, record each area and actual issue/consumption. If multiple batches are used on one zone, retain every contributing batch and coat/layer.

### 6.2 Abrasives and surface-preparation media

- Record abrasive type/mineral, manufacturer, product code, batch/lot, grading/mesh, package mass, production date and supplier.
- Verify grading/particle-size distribution, shape, hardness, density, moisture, oil/organic contamination, soluble salts/conductivity/chloride where specified, recyclability and other project-defined properties.
- Link certificate/test report to the exact batch; do not assume one certificate covers a different delivery lot.
- Record abrasive batch and equipment/recycling cycle where required, blast area/asset/zone, operator, date, consumption, recovered/reused quantity, disposal and contamination controls.
- Verify surface cleanliness, profile, dust and soluble-salt results against project-specific criteria; abrasive conformity does not prove prepared-surface acceptance.
- Where recycled abrasive is used, define approved recycle limits, screening/separation, sampling frequency and batch genealogy in the procedure.

### 6.3 Structural steel, plates, pipes, fittings, flanges and valves

- Preserve heat number, cast number, coil/plate number, pipe number, item/serial and manufacturer's permanent marking.
- Verify MTC / inspection certificate type required by the purchase specification (e.g. applicable EN 10204 type), manufacturer, grade, dimensions, delivery condition, chemical composition, mechanical properties, heat treatment and test scope.
- Match every MTC to the exact heat/lot and item markings; one heat certificate cannot be assigned to an unrelated heat.
- Transfer heat identity to cut pieces, spools and assemblies using a controlled material transfer procedure before the original marking is removed.
- Link cut-piece ID to parent plate/pipe heat, nesting/cutting map, remnant, weld map, spool and installed tag.
- Perform PMI, dimensional, visual, pressure or additional tests only where specified; record equipment calibration and test reports.
- For valves, record manufacturer, model, pressure class, body/trim materials, serial number, test certificate and pressure-test report.

### 6.4 Reinforcing steel and couplers

- Record mill, grade, bar diameter, heat/lot, bundle tag, mass/length, mill certificate and delivery bundle.
- Maintain bundle-to-cut/bent-bar schedule, bar mark, drawing revision, location/element, pour card and installed zone.
- Verify bend geometry, dimensions, coupler type/lot and mechanical test evidence where required.
- Do not mix heats without preserving traceability at the element/pour level.

### 6.5 Cement, aggregates, concrete admixtures and ready-mix concrete

- Cement/binder: manufacturer, plant, product/type, bag or silo batch, delivery ticket, manufacture date, certificate and storage/age control.
- Aggregates: quarry/source, stockpile/lot, grading, moisture, contamination and test reports.
- Admixtures: product, batch, expiry, storage, compatibility and dosage records linked to mix design.
- Water: source and quality evidence where specified.
- Ready-mix: approved mix design/revision, batch plant, truck/ticket, batch time, quantities, water additions and authorization, delivery/placement location, temperature, slump/flow, air content and sample/cylinder IDs.
- Link each concrete sample and strength result to the exact truck/batch, pour card, element and placement location.

### 6.6 Welding consumables

- Record manufacturer, classification, diameter/size, batch/lot, package ID, certificate and applicable code classification.
- Control storage, sealed packaging, exposure time, rebaking/holding oven conditions and issue/return quantities for low-hydrogen consumables as required by manufacturer and approved WPS/QMS.
- Link consumable batch to WPS, welder, weld number, joint/spool, date, oven log, repair weld and NDT report.
- Do not pool opened consumables or transfer them between controlled storage locations without preserving identity and exposure history.

### 6.7 Cables, instruments and equipment

- Cables: manufacturer, type, voltage/rating, size, drum number, length, batch, test certificate, drum condition and cable route/from-to termination schedule.
- Instruments: manufacturer, model, serial, range, accuracy/class, calibration certificate, calibration due date, firmware/configuration if relevant, installation tag and loop-test report.
- Equipment: serial, asset ID, inspection/test certificate, calibration/maintenance status and location.

## 7. Storage, preservation and stock rotation

- Segregate by status and material compatibility. Physical quarantine must be visibly identified and access-controlled.
- Preserve original labels and batch identification on every package, rack, bundle, drum and container.
- Store in accordance with manufacturer TDS/SDS, project preservation specification and applicable safety requirements; monitor temperature/humidity where required.
- Apply FEFO (first-expiry-first-out) for shelf-life-controlled products and FIFO where expiry is not applicable, unless project/manufacturer instructions require otherwise.
- Record each movement between warehouse, container, controlled store, site laydown and point of use.
- Do not issue expired, rejected, unidentified, damaged or unreleased material.
- Periodically reconcile physical stock against register balances; investigate discrepancies and maintain signed cycle-count evidence.
- Segregate returned unopened material from opened, mixed, contaminated, expired or unverified material. Re-entry to released stock requires documented inspection and authorization.

## 8. Issue, consumption, installation and return

Every stock transaction must include unique transaction ID, date/time, material record ID, batch/lot, quantity, unit, source/destination, work package, asset/area/tag, person issuing/receiving and voucher reference.

At consumption/installation record:
- Actual quantity consumed/installed (not only quantity issued).
- Work package/job card, drawing/isometric/spool/element, equipment tag, coating zone and coat/layer.
- Crew/applicator/welder/operator and shift/date.
- Related ITP, daily report, inspection/test record and photographs where required.
- For coatings: component batches and mix ID, ratio, mix time, pot life, thinner/additive and coat.
- For abrasives: abrasive batch, blast zone, equipment/recycle cycle and disposal.
- For steel: heat-to-cut-piece transfer and installed location.
- For welding: consumable lot to weld/joint and welder.
- For concrete: truck batch to pour/element and sample IDs.

Unused stock returned to the warehouse must be identified, inspected for package integrity, contamination and shelf-life, then re-released by an authorized person before reuse. Supplier return, scrap and disposal are separate dispositions and must reduce usable stock only after authorization.

## 9. Quantity reconciliation

Maintain separate ledgers for receipt, acceptance/release, issue, consumption, unused return to warehouse, supplier return, rejection, sample/testing loss, scrap and adjustment.

Basic reconciliation for each lot:

- Received quantity = accepted/released + rejected + held/quarantined + documented sampling/loss + other approved dispositions.
- Released stock balance = released quantity − issue quantity − supplier return/disposal quantity ± approved adjustments.
- Issued unconsumed balance = cumulative issue − cumulative consumption − authorized return from issued custody.

Do not use one ambiguous "used" quantity for both issue and consumption. Every adjustment needs reason, evidence and authorized approval. A non-zero unexplained variance triggers investigation and, where required, NCR.

## 10. Nonconformance and disposition

Raise NCR / material nonconformance for wrong grade/product, mismatched batch/certificate, missing or forged/invalid documents, expired material, damage, contamination, test failure, unidentified items, unauthorized substitution, traceability loss or unexplained quantity variance.

Physically and electronically block affected stock. Define scope by supplier, product, batch/heat, delivery, storage location, work package and installed areas. Disposition must be authorized: reject/return, repair/rework, concession/use-as-is (only with required approvals), scrap or further testing. Assess whether the same batch was already issued or installed; initiate forward/backward trace and impact assessment.

NCR closure requires containment, root-cause analysis, corrective action, effectiveness evidence, independent verification and authorized closure. Reinspection or repair must retain the original batch genealogy and link replacement material as a new lot.

## 11. Traceability drills and audit KPIs

Perform periodic mock recalls / traceability drills using a randomly selected material batch and a randomly selected installed asset/location. Measure:
- Time to retrieve supplier, manufacturer, PO, delivery, certificate and incoming inspection evidence.
- Percentage of sampled packages/items with legible batch/heat/serial identity.
- Percentage of installed locations linked to all material batches and mix/issue records.
- Percentage of certificates matched to exact batch/heat and approved revision.
- Inventory reconciliation variance and unresolved transactions.
- Expired/unreleased material issue count (target: zero).
- Open NCRs related to material identity, substitution and traceability.

A traceability drill is successful only when both directions are complete and independently verifiable: batch-to-all-uses and asset-to-all-input-batches.

## 12. Records and retention

Retain the material master, lot register, approved submittal, TDS/SDS, certificates, receipt photographs, MIR, sample/test reports, storage logs, issue/return vouchers, consumption logs, mix sheets, heat-transfer maps, weld maps, pour cards, inspection reports, NCRs, concessions, traceability drill records and final material dossier.

Retention period, electronic signatures, access control, backups, audit trails and record format must follow contract, law, client QMS and document-control procedure. The browser-only prototype is not a validated QMS record repository.

## 13. Implementation safeguards

- No universal acceptance limits are hard-coded; criteria are project and material specific.
- Certificate presence is not certificate validity; verify issuer, scope, lot match, revision and authenticity through approved channels.
- Do not treat a material release as an installation acceptance or an installation inspection as a batch release.
- Never change or erase original batch identifiers; use controlled correction/audit trail.
- Do not infer the contents of proprietary standards. Use authorized current editions and the exact project requirements.
- Keep material status, quantity ledger and physical segregation aligned.
