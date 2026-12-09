# SPACEMESHER Project Handbook

_Last updated: 8 December 2026_

This file is the repository's operational handbook. Read it before every project-specific response that proposes or performs repository work. After each approved implementation, update this file and the relevant technical documentation. If another handbook or BOGY diary exists in a separate storage location, do not claim it was synchronized unless that storage location was actually updated and verified.

## 1. Mandatory workflow before project work

1. Search for and read this handbook and the current project documentation before discussing or changing implementation details.
2. Inspect the actual current GitHub `main` head, recent commits, relevant backup branches and any in-progress feature branches.
3. Read the complete affected files and their directly related code, data, tests and runtime configuration. Do not rely only on previous chat summaries.
4. Create a named backup branch from the exact inspected `main` commit before making changes.
5. Make the smallest scoped change that satisfies the approved request. Do not alter unrelated UI positions, data, copy or behavior.
6. Add regression tests for the identified defect. Run available automated checks and distinguish automated test results from browser/manual verification.
7. Update this handbook and any affected README or technical guide in the same implementation branch. Record changed files, root causes, tests and any checks that could not be run.
8. Do not claim that a separate Library/Word diary or another external storage location was updated unless it was actually edited and verified.

## 2. Product boundaries

SPACEMESHER is a catalogue and geometry-preparation tool for space-related 3D models. It is not a slicer: it does not generate supports, calculate print time or produce G-code. The user remains responsible for final slicer inspection and print settings. Real-world dimensions must be source-backed; missing measurements must not be guessed.

## 3. STL conversion

The browser conversion pipeline loads supported source geometry into Three.js and exports binary STL with `STLExporter`. STEP/STP files are tessellated using OpenCascade. Blender scenes are parsed by the bundled importer. The converter is local to the browser; the conversion action does not upload the source model.

Supported conversion source formats:
- FBX, 3DS, LWO
- Blender `.blend`
- STEP and STP, including GZIP-compressed STEP packages

Important implementation constraints:
- A compressed STEP label such as `STEP (GZIP)` must be normalized to `STEP` before selecting the loader. The actual file bytes are then checked for the GZIP signature and decompressed.
- OpenCascade initialization failures must not leave a rejected promise cached permanently; a retry must be able to initialize the library again.
- The existing browser safeguards include a 75 MB file/output limit and a 5-million-triangle conversion limit.
- Successful export does not certify manifoldness, wall thickness or printability. The exported STL still requires inspection in a slicer.

## 4. Convert-button placement

The **Convert to STL** button belongs in the model **View details** card, in the title row at the upper right beside the model title (Position A). It must not appear on collection model-preview cards or archive cards. Do not change other card positions or functions as part of this UI move.

## 5. Implementation record — 27 November 2026

### Inspected repository state
- Repository: `Tymses/space-model-archive`
- Inspected `main` head: `26c123b9b3ab27708955400e678d5498a8925d62`
- Relevant pre-conversion backup inspected: `backup/before-model-links-descriptions-conversion-2026-11-27` at `3cb66a1a59d77b6414d039b872d6114df036c14f`
- The current main branch is two commits ahead of that backup; the conversion implementation was added in commit `5da6d5c`.
- No standalone handbook file existed in the repository tree before this file was added. The BOGY project diary exists separately in the personal Library.

### Confirmed conversion defects addressed in this change
- The catalogue labels the ExoMy source as `STEP (GZIP)`, but the loader dispatch originally compared only exact `STEP`/`STP` values. It therefore fell through to an undefined generic loader rather than reaching GZIP decompression and OpenCascade.
- A rejected OpenCascade initialization promise was cached, so a transient CDN/WASM initialization failure could make subsequent retries fail immediately without attempting initialization again.
- The Convert action was rendered on collection model/archive cards and sent users directly to the Scaling workspace, bypassing the model detail page.

### Changes implemented in this branch
- Normalize compressed STEP format labels to `STEP` for loader dispatch while retaining the original label for status text. The shared normalizer is at top-level scope so both the detail route and Scaling loader can use it.
- Clear failed OpenCascade initialization promises so the user can retry.
- Move the Convert action to the upper-right title row of View details (Position A), removing it from collection cards.
- Add regression coverage for STEP format normalization, retry behavior and button placement.
- Extend the existing repository validation workflow so it executes the Node model-workspace regression tests on relevant changes.

### Verification status
- Static repository inspection completed.
- Regression tests have been added to `tests/model-workspace.test.mjs`.
- Pull request #10 was merged into `main` as commit `01a399cbd48ba1a41bfa00c544f97693ea6ca14c`.
- Pull-request validation run `46009390809` completed successfully, including `node --test tests/model-workspace.test.mjs`, catalogue validation, catalogue tests, dimension tests and audit generation.
- Post-merge model-workspace test run `46009498873` completed successfully.
- Post-merge catalogue validation run `46009498863` completed successfully.
- Post-merge catalogue link audit run `46009499003` completed successfully.
- GitHub Pages build and deployment run `46009499817` completed successfully.
- Live interaction in a desktop browser was not performed through the GitHub connector; CI success and deployment success do not replace a manual browser check.
- The separate BOGY project diary in the personal Library was read during the initial review but was not edited or synchronized. This repository handbook and the repository README are the documentation locations updated and verified in this task.


## 6. Editorial readiness workflow

The binding editorial rules and release checklist live in [EDITORIAL_WORKFLOW.md](EDITORIAL_WORKFLOW.md). Primary categories must describe the geometry, not merely the scientific topic. Cross-listings are supplementary and should be visible. Source links must lead to a publisher page; a GitHub mirror folder must never be the primary source. If no individual NASA page is verified, use the official NASA 3D Resources catalogue and label it as a general catalogue source.

### Editorial correction — 27 November 2026
- Reclassified NASA ICESat, ICESat-2 and Jason-2 records from Planetary features to Spacecraft; moved the Deep Space Station antenna assembly into Spacecraft / mission hardware.
- Replaced NASA planetary-terrain GitHub folder links with verified NASA 3D Resources pages where available, including matching terrain cross-listings.
- Changed the unresolved NASA source resolver fallback to the official NASA 3D Resources catalogue instead of a GitHub mirror folder.
- Added regression coverage for NASA source links and satellite categories.
- The visible Terrain collection rename, visible cross-listing UI, scale wording and compact beginner workflow remain planned phases, not completed changes.


### Editorial readiness implementation — 27 November 2026
- Pull request #11 merged as commit `0015a1e9fa86e5dc4d4ea8d07fcd466baf60c79c`.
- Added `EDITORIAL_WORKFLOW.md` with category definitions, source and download-link rules, scale language, cross-listing policy, beginner workflow, per-record review process, acceptance checklist and phased definition of done.
- Reclassified six ICESat/ICESat-2/Jason-2 variants and the Deep Space Station antenna assembly into Spacecraft / mission hardware. Planetary feature NASA records no longer include those satellite models.
- Updated 20 NASA planetary feature source URLs to official NASA 3D Resources model pages where verified, and copied those source pages to their matching terrain cross-listings.
- For NASA raw-file records without a verified model-specific NASA page, the source resolver now uses the official NASA 3D Resources catalogue instead of a GitHub mirror folder. Five other NASA spacecraft entries use their official NASA catalogue or mission pages.
- PR validation runs `46024935554` (catalogue validation), `46024935075` (model workspace tests) and `46024935005` (catalogue link audit) all succeeded.
- Post-merge runs `46025013503` (catalogue validation), `46025013532` (model workspace tests), `46025013620` (catalogue link audit) and `46025013089` (GitHub Pages build/deployment) all succeeded.
- The visible Terrain collection rename, visible cross-listing labels, scale-percentage wording and compact beginner workflow are still editorial follow-up tasks documented in `EDITORIAL_WORKFLOW.md`; they were not implemented in this PR.

- Follow-up source-link check: the two Pahrump Hills terrain variants did not have a verified individual NASA 3D detail page in the current research. Their source links therefore point to the official NASA 3D Resources catalogue, not the GitHub mirror folder.

- Follow-up PR #12 merged as `2430c2d8bc18307007e216d146d7470e15f46920`: both Pahrump Hills variants now use the official NASA 3D Resources catalogue as their source because no model-specific NASA detail page was verified.
- PR #12 validation, model-workspace regression tests and full catalogue link audit all passed (runs `46025238601`, `46025238500`, `46025238489`). Post-merge validation and model-workspace tests passed (runs `46025295024`, `46025295061`); post-merge link audit passed (`46025295101`); GitHub Pages build and deployment passed (`46025295126`).

- Follow-up PR #13 merged as `ba569586cee16d089ec12e954d62ad437f6b03e9`: both Pahrump Hills terrain cross-listing records now use the official NASA 3D Resources catalogue, matching their primary records. No individual NASA model detail page was verified for these variants.
- PR #13 catalogue validation, model-workspace regression tests and catalogue link audit passed (runs `46025511805`, `46025511713`, `46025511571`). Post-merge catalogue validation, model-workspace tests and link audit passed (runs `46025590825`, `46025590882`, `46025590943`). The post-merge Pages build completed successfully; the deploy job was still running when this handbook entry was written (run `46025590626`).


## 7. Editorial finish — 27 November 2026

- Created safety branch `backup/before-editorial-finish-2026-11-27` from inspected `main` commit `6a6cc9fd644baf8e9941c976c052556920967293`.
- Implemented the public collection name **Terrain data & printable terrain** while preserving the internal `height-maps` route key and existing record IDs.
- Added explicit cross-listing cues to catalogue cards and model detail pages for paired NASA terrain records; no records or download relationships were duplicated or rewritten.
- Replaced ambiguous scale-factor wording with a source-file comparison against the verified real-world reference, expressed as a percentage larger/smaller and the calculated original scale.
- Rewrote the beginner workflow around the actual archive journey: find a model, check source/preview, prepare scale/build-volume, finish in the users slicer.
- Added regression tests for collection naming, cross-listing detection/display, percentage wording and workflow copy. Expanded pull-request validation path filters so UI-only changes run the Node regression suite.
- CI and deployment status will be recorded after GitHub Actions completes; no browser interaction or deployment is claimed before confirmation.


### Final verification and publication — 27 November 2026

- Pull request #14 merged into `main` by squash merge: `07b460d229637fe5eed112e21661b33dc0cfb18b`.
- Final PR-head checks on `aed852f9addf7a8b3be197b4e0eca8c33485d198` passed: model-workspace regression run `46026736306`; catalogue validation run `46026736322`; complete source/model link audit run `46026737627`.
- Post-merge `main` checks on `07b460d229637fe5eed112e21661b33dc0cfb18b` passed: model-workspace run `46026811175`; catalogue validation run `46026811416`; complete link audit run `46026811146`.
- GitHub Pages build and deployment run `46026810918` completed successfully, including the `Deploy to GitHub Pages` step.
- A manual interactive browser review was not performed in this session. Automated CI and deployment success do not substitute for checking the live website at desktop and mobile breakpoints.
- P3 automation now covers the new UI/editorial acceptance cases as regression tests. Human review is still required for source meaning, licensing and scientific identity; the tests do not certify every future catalogue record automatically.


## 8. STL conversion beta label — 27 November 2026

- Marked both supported conversion entry points (the model detail header and the Scaling workspace upload row) with a visible **BETA** label.
- The label appears only when the corresponding conversion action is available and is hidden again when the model is cleared or does not support conversion.
- Added the caution text: “Conversion may not work for all models or file formats.” The conversion implementation, supported formats, browser-only processing and safety limits are unchanged.
- Added a regression test covering both labels, conditional visibility, explanatory tooltip and badge styling.
- This label communicates the current reliability limitation; it does not claim that every supported file has been tested.
- Implementation branch: `ui/stl-conversion-beta-2026-11-27`; safety branch: `backup/before-stl-beta-2026-11-27`, created from inspected `main` commit `49e5772c20179f6d115e8bd2f66e4b0c9d0a4e36`.
- Pull request #15 merged into `main` as `d8b71bab5468c8f07fa666c9687063f9850ddc45`.
- Pull-request model-workspace regression run `46028214156` passed; catalogue validation run `46028214200` passed, including Node regression tests, JSON/catalogue validation, catalogue unit tests, dimension scanner tests and audit generation; complete source/model link audit run `46028214141` passed.
- The regression test for the beta labels passed in both the dedicated model-workspace job and the validation workflow.
- Safety branch for this verification-record update: `backup/before-stl-beta-verification-record-2026-11-27`, created from inspected `main` commit `d8b71bab5468c8f07fa666c9687063f9850ddc45`.
- No manual interactive browser review or post-merge Pages deployment check was performed in this task; the merge is confirmed, but live visual publication is not claimed.


## 9. Enforced project-workflow record — 27 November 2026

### Pre-flight completed
- Inspected actual GitHub `main` head: `27ec0c89a990509b25b968e294accdaf6a5d52c6` (*Record STL conversion beta verification*), recent commits, open PRs (none), all visible backup branches and active feature/work branches.
- Created safety branch `backup/before-workflow-enforcement-2026-11-27` directly from that inspected main commit, without changing existing backups.
- Created implementation branch `chore/workflow-enforcement-2026-11-27` from the same commit.
- Read the repository handbook, README, editorial workflow, existing GitHub workflows, local project instructions and the available documentation search results.
- The separate BOGY project diary is recorded as residing in a personal Library outside this repository. It is not accessible from this task environment; it was not read, edited or synchronized, and no synchronization is claimed.

### Changes in this branch
- Added `SPACEMESHER_WORKFLOW_CHECKLIST.md`, a visible binding pre-flight/post-flight checklist for every project-specific response and change.
- Added `.github/pull_request_template.md` with five mandatory process attestations and evidence fields.
- Added `.github/workflows/enforce-project-workflow.yml`. On every pull request to `main`, it fails unless all five PR attestations are checked and `PROJECT_HANDBOOK.md` is changed in the same PR.
- Updated this handbook and README to point to the new process control.

### Verification and limit
- Reviewed the generated workflow, template and checklist against the intended conditions. CI execution is pending the pull request; it must not be reported as passed before GitHub Actions finishes.
- This CI job is a real automated failure condition for incomplete pull requests. To turn it into a merge block, a repository administrator must configure the GitHub branch protection/ruleset for `main` to require the **Enforce project workflow** status check. No branch-protection configuration was visible or modifiable through the available repository tools.
- The job cannot prove that a person actually read documents, inspected a remote state, or updated an inaccessible external diary. It records and checks the required attestation and same-PR handbook update only.

### Documentation, tests and rollback
- Accessible documentation updated and verified: `PROJECT_HANDBOOK.md`, `README.md`, `SPACEMESHER_WORKFLOW_CHECKLIST.md`, and the PR template.
- Not updated because inaccessible: the separate BOGY personal-Library diary.
- Automated tests: pending CI on this pull request; no application code changed. Workflow syntax has been reviewed but no local GitHub Actions runner is available.
- Rollback reference: `backup/before-workflow-enforcement-2026-11-27` at `27ec0c89a990509b25b968e294accdaf6a5d52c6`.

- Pull-request CI verified: **Enforce project workflow** run `46047333620` passed. Both its process-attestation step and its same-PR handbook-update step succeeded on PR #16.


## 10. Scaling modes — 27 November 2026

- The existing **Original astronomical scale** mode remains the source-backed workflow: verified physical dimensions determine the original denominator and standard printable scales.
- **Fit to build plate** is independent of astronomical dimensions. It scales loaded geometry proportionally to the maximum bounding-box fit across six axis-aligned 90° orientations, after applying the configured safety margin on every side (default 5 mm). The proportional adjustment defaults to 100%; lower values shrink the maximum-fit model and higher values deliberately test a larger model, with a no-fit warning when safe limits are exceeded.
- **Custom original dimensions** accepts one user-entered real-world measurement (diameter, length, height, longest axis or other) in mm, m or km. The user maps that measurement to the longest model axis or an explicit X/Y/Z mesh axis. The derived original denominator is then used by the existing standard-scale recommender; all other model axes remain proportional.
- Custom dimensions are user-supplied and are not represented as scientifically verified. The astronomical lookup panel is hidden outside Original mode.
- STL export uses the currently calculated geometry in all three modes. Fit mode exports a -fit-to-build-plate.stl file; original/custom modes retain the selected 1-to-N filename convention. Fit mode tests six axis-aligned 90° orientations, but the exported STL retains the source orientation; the user may need to rotate it in the slicer to match the reported best orientation.
- Regression coverage is added for fit factors, safety margins, proportional adjustment, custom axis mapping and mode UI. The bounding-box result still does not certify wall thickness, supports, bed adhesion or printability.
- Implementation branch: feat/scaling-modes-2026-11-27; safety branch: backup/before-scaling-modes-2026-11-27, both based on inspected main commit ab9508c82bf77f178ca7a794be5c352d79daf13e.

- Pull request #18: https://github.com/Tymses/space-model-archive/pull/18. Implementation commit before this verification-record update: 7e65787c7f2ccce8da113388f69a53bae38a0d62.
- PR-head checks on that implementation commit passed: model-workspace regression suite (24/24 tests; run 46052035631), catalogue/application validation (run 46052035623), full source/model URL audit (run 46052035624), and Enforce project workflow (run 46052035629).
- An earlier test attempt exposed incorrectly escaped newline delimiters in the two helper-extraction tests. The tests were corrected; the final model-workspace run passed all 24 tests.
- The README paragraph break was corrected and verified before these final checks. No manual desktop/mobile browser review was performed. Automated tests verify the calculation helpers and UI hooks, not interactive rendering or slicer behavior.


## 11. Scaling modes merge and post-merge verification — 27 November 2026

- Pull request #18 was squash-merged into main as commit 9c6acd8915f71a991802979ad27862f78a771370.
- Post-merge main head was read back and matched the merge commit exactly.
- Post-merge checks passed: model-workspace regression suite (run 46052230611), catalogue/application validation (run 46052230800), full source/model URL audit (run 46052230543), GitHub Pages build (run 46052229473, build job 140686124352) and the Deploy to GitHub Pages job in that run (job 140686276470).
- The successful Pages deployment is confirmed by the completed Deploy to GitHub Pages step. No manual interactive desktop/mobile browser review was performed.
- Documentation-only follow-up branch: docs/scaling-modes-merge-record-2026-11-27. Safety branch: backup/after-scaling-modes-merge-2026-11-27, created from verified main commit 9c6acd8915f71a991802979ad27862f78a771370.


## 12. STL conversion memory guards — 27 November 2026

### Pre-flight
- Re-read this handbook and the README conversion section. Inspected actual `main` head `9edf7c70503b3cc7787f6097c54a4326c88b30f8`, recent history, open PRs, relevant backup branches, current conversion implementation in `app.js`, conversion UI in `index.html`, model-workspace tests and the Cloudflare asset proxy.
- Existing open PR #17 is unrelated documentation work and was left untouched. Its required process-attestation check is currently failing because its final checkbox wording does not match the current workflow's required wording; see the PR check rather than treating it as passed.
- Created `backup/before-conversion-memory-guards-2026-11-27` and `fix/conversion-memory-guards-2026-11-27` from the inspected `main` commit above.

### Findings and implementation
- The existing 75 MB local-file and Worker response limits applied to compressed GZIP STEP bytes, but decompression used `Response.arrayBuffer()` without bounding the expanded output. A highly compressed STEP package could therefore expand far beyond the documented browser memory limit.
- STL conversion checked the 75 MB output size only after `STLExporter.parse()` had allocated the complete binary STL. The 5-million-triangle limit alone permits an estimated binary STL of about 250 MB, so the output guard did not prevent the allocation it was intended to protect.
- Added bounded stream collection for GZIP decompression. The reader cancels as soon as uncompressed bytes exceed 75 MB; uncompressed STEP buffers are also checked against the same limit.
- Added a binary STL size estimator (`84 + 50 × triangle count`) and a mesh triangle counter. The converter now rejects scenes over the triangle limit or estimated 75 MB output limit before calling `STLExporter`; the actual output size remains checked after export as a final guard.
- Existing supported formats, loader selection, conversion action placement, browser-local processing and conversion workflow are unchanged.

### Documentation and verification
- Updated `README.md` conversion safeguards section and added regression tests for bounded stream reads, overflow cancellation, binary STL size thresholds and pre-export guard ordering.
- Automated validation is pending the pull request. No local Node runtime or browser interaction was available through the GitHub repository tools in this task; do not claim these new tests passed until CI reports success.
- Manual testing of representative FBX, 3DS, LWO, BLEND, STEP and GZIP STEP files remains separate from automated checks. No live desktop/mobile browser review is claimed.
- Safety branch: `backup/before-conversion-memory-guards-2026-11-27` at inspected `main` commit `9edf7c70503b3cc7787f6097c54a4326c88b30f8`.
- Implementation branch: `fix/conversion-memory-guards-2026-11-27`.


## 13. Blender mesh fidelity and button feedback — 27 November 2026

### Pre-flight
- Read this handbook, the workflow checklist, PR template and README conversion notes. Inspected `main` at `daed045b9267934e5574bad301f20e7ff45403bb`, recent commits, and the relevant converter backup branch `backup/before-conversion-memory-guards-2026-11-27`. The Blender importer matched the inspected pre-memory-guard version; the latest memory-guard commit changed only STEP decompression and STL output limits.
- Created safety branch `backup/before-blend-geometry-and-button-feedback-2026-11-27` and implementation branch `fix/blend-geometry-and-button-feedback-2026-11-27` from that exact main commit.
- The separate BOGY diary was located in the personal Library, but this repository task does not edit that separate file. No external-diary synchronization is claimed.

### Confirmed code-level defects and changes
- The modern Blender importer previously accepted any vertex CustomData layer whose item count matched `totvert`, and any loop layer whose count matched `totloop`. Those counts are not unique to geometry: attributes such as `orig_index`, `radius`, `corner_edge` or UV layers can have the same length. If the canonical `position` or `.corner_vert` layer was absent or not selected, the importer could build positions/indices from unrelated attributes and emit a geometrically incorrect mesh. The importer now requires the canonical position and corner-vertex layers (with known naming variants) and fails explicitly when they are missing or malformed.
- The legacy Blender triangulator allocated `floor(3n/2)` indices per polygon and stepped through corners in increments of two. This does not equal the correct `3(n-2)` indices for an n-gon: triangles received trailing degenerate indices and polygons with five or more corners could lose geometry. It now triangulates each polygon as a fan with exactly `n-2` triangles, validates loop/vertex references and coordinates, and allocates the exact index count.
- The BLEND loading path now requires at least one actual mesh and one triangle before presenting the model as loaded. It fails explicitly rather than allowing an empty/non-mesh scene to be mistaken for a valid preview.
- Added a shared delegated click-feedback animation for native buttons and button-like upload/action controls. It provides a brief scale pulse after activation and respects `prefers-reduced-motion`.

### Tests and documentation
- Added regression tests for strict modern attribute-layer selection, legacy triangle counts, rejection of BLEND scenes without mesh triangles, and global button feedback.
- Updated README conversion notes and this handbook. The separate BOGY Library diary was not edited.
- Automated tests and GitHub Actions validation are pending; no test success or live browser verification is claimed until the PR checks and a manual browser test are completed.
- Rollback reference: `backup/before-blend-geometry-and-button-feedback-2026-11-27` at `daed045b9267934e5574bad301f20e7ff45403bb`.
- Implementation branch: `fix/blend-geometry-and-button-feedback-2026-11-27`.


### Post-merge verification — 27 November 2026
- Pull request #21 was squash-merged into `main` as `e86b7e35c9a4404ff7b901bc5d2ba6b297f9b51d`.
- PR-head model-workspace regression suite passed all 31 tests (run `46064694914`); this includes the four new Blender and button-feedback tests.
- PR-head catalogue/application validation passed (run `46064695162`), the complete source/model link audit passed (run `46064694916`), and the mandatory project-workflow check passed (run `46064695011`).
- Read-back from `main` confirmed that the importer, application code, styles, tests, README and handbook match the merged PR contents.
- The NASA source record for Mars 2020 Perseverance Rover points to the original NASA/JPL Blender file. The binary `.blend` could not be downloaded through the available GitHub file connector (it returned no binary content), so no claim is made that this exact 20.92 MB file was manually converted or visually compared after the fix. The regression suite validates the importer logic, not this specific external binary.
- No post-merge GitHub Pages deployment run or interactive browser verification was available in the recorded workflow results. The live preview and actual rover appearance still require a manual browser check after the published site updates.
- Documentation follow-up branch: `docs/blend-fix-verification-record-2026-11-27`; safety branch: `backup/before-blend-verification-record-2026-11-27`, created from merge commit `e86b7e35c9a4404ff7b901bc5d2ba6b297f9b51d`.


## 14. Blender file diagnostics and partial scene recovery — 27 November 2026

### Pre-flight and rollback
- Re-read the current handbook, `SPACEMESHER_WORKFLOW_CHECKLIST.md`, README conversion notes and PR template. Read the available BOGY project diary from the personal Library; it distinguishes proposed conversion workflows from empirically verified file conversions and requires a concrete import/export test before claiming one.
- Inspected the actual `main` head `c224afb76b21e81de0e7a5742b7e443bc9fca6dc`, the latest commits, all visible backup branches, the existing Blender implementation/verification branches and open pull requests (none).
- Read the complete current `vendor/blend-importer.js`, `vendor/blend-parser.js`, `app.js`, `tests/model-workspace.test.mjs`, the relevant Cloudflare asset proxy code, `index.html`, README, validation workflow and workflow-enforcement files.
- Created safety branch `backup/before-blend-diagnostics-2026-11-27` and implementation branch `fix/blend-diagnostics-and-safe-mesh-recovery-2026-11-27` from the exact inspected main commit above.
- The separate BOGY diary was read but not edited. No external-diary synchronization is claimed.

### Findings and implementation
- The previous loader accepted any response body as a potential Blender file and delegated format detection to the parser. It did not expose the Blender header version or distinguish a returned HTML/error page from a binary model file.
- The importer now validates the 12-byte `BLENDER` header, pointer-width marker, byte-order marker and version code. It reports the detected Blender version and explicitly rejects big-endian files because the existing geometry reader assumes little-endian data.
- Input files are limited to 75 MB. GZIP decompression is streamed and cancelled if the expanded file exceeds 75 MB. Zstandard decompression is checked against the same expanded-size limit after decompression; this post-check does not prevent the Zstandard library from allocating the decompressed output first.
- Parser errors are reset between imports so one malformed file does not leave a stale error state for the next file. Invalid signatures, HTML/error responses, oversized downloads, decompression failures, unsupported byte order, parser failures and scenes without valid mesh triangles now have distinct diagnostic codes/messages.
- Mesh objects are isolated during scene construction: if one mesh object is malformed, it can be skipped while valid mesh objects from the same scene remain available. The UI reports how many meshes loaded and how many were skipped, with diagnostic examples. If no valid triangle mesh remains, loading stops with the mesh diagnostics.
- No missing faces, indices or topology are fabricated. Existing canonical geometry-layer checks and legacy polygon triangulation remain in place. Complex/unsupported scenes are directed to Blender for export to GLB or STL.

### Files changed
- `vendor/blend-importer.js`: header inspection, bounded GZIP decompression, Zstandard output-size check, parser error classification, version reporting and per-mesh skip callback.
- `vendor/blend-parser.js`: reset parser error state at the beginning of each parse.
- `app.js`: response-size checks, version/mesh diagnostics and BLEND-specific failure guidance.
- `tests/model-workspace.test.mjs`: header validation, compressed-file limits, parser reset and partial-import regression coverage.
- `README.md`: current Blender support behavior and limits.

### Verification status and limitations
- Initial PR validation runs `46066188896` (catalogue/application validation), `46066188915` (model-workspace tests) and `46066188953` (link audit) failed at the Node regression-test step. The same three test failures were repeated across the workflows: the old empty-scene assertion still expected the previous error text, the GZIP test expected single quotes after the implementation changed to double quotes, and the HTML fixture was shorter than the 12-byte header precondition. The implementation was not the reported cause of those assertions. The test assertions/fixture were corrected in later commits on the PR branch. No successful rerun for the latest PR head has been returned yet, so the current revision is unverified by CI and must not be described as passing.
- No local Node runtime or local browser was used in this task. The exact NASA Perseverance `.blend` binary was not retrieved or converted; the prior verification record explains the binary access limitation. No visual comparison of the rover model or live browser verification is claimed.
- Header validation confirms file-container identity and reports its version; it does not prove that every Blender release, datablock layout, modifier, dependency or scene feature is supported.
- GZIP expanded data is bounded while streaming. Zstandard output is checked only after the decompressor returns, so a highly compressed Zstandard input can still allocate memory before the post-check.
- Rollback reference: `backup/before-blend-diagnostics-2026-11-27` at `c224afb76b21e81de0e7a5742b7e443bc9fca6dc`.
- Implementation branch: `fix/blend-diagnostics-and-safe-mesh-recovery-2026-11-27`.

## 15. Automatic merge and publication policy — 27 November 2026

This is the user's standing instruction for SPACEMESHER implementation work:

1. For every approved implementation, complete the documented pre-flight, create a safety backup from the inspected current `main`, and work on a separate implementation branch and pull request.
2. Do not ask the user again whether to merge a completed implementation. Once the exact PR head has passed all applicable required checks (including **Enforce project workflow**, model-workspace tests, catalogue/application validation and link audit where triggered), the PR is mergeable, and the final diff has been reviewed, merge it into `main` automatically. Use the expected head SHA to prevent merging a branch that changed after review.
3. After merge, read back `main` and confirm it points to the merge commit. Then verify the GitHub Pages build and the **Deploy to GitHub Pages** job for that exact commit.
4. Say **published/live** only after the deployment job has completed successfully. A successful PR check or merge alone is not proof of publication. If deployment is pending, report that publication is pending; if it fails, investigate and repair before claiming success.
5. After each implementation, update this handbook and relevant technical documentation in the same implementation PR. Record PR/merge commit, exact CI run IDs and deployment result. If a separate documentation-only record is necessary, follow the same backup/PR/check/merge/deploy discipline.
6. Keep browser/manual verification distinct from CI and deployment. Do not claim the real-world model conversion or live interaction was tested unless it was actually exercised.

This standing policy does not authorize merging when checks fail, the diff is unsafe or unclear, the PR head changes unexpectedly, or required evidence is unavailable. In those cases stop, explain the blocker and continue only after it is resolved.

### Policy-record change

- User explicitly requested that this automatic merge-and-publication workflow be followed for future SPACEMESHER changes and that this handbook be updated.
- Safety branch: `backup/before-auto-publish-policy-2026-11-27`, created from inspected `main` commit `5d936894bcd3b357b3ee0ab553c4a57dbca2eb16`.
- Documentation branch: `docs/automatic-merge-and-publication-policy-2026-11-27`, created from the same commit.
- This change documents the workflow only; it does not change application code. CI and Pages deployment for this documentation PR must be checked before reporting it as merged or published.


## 16. CI checkbox matcher correction — 27 November 2026

- Root cause: `.github/workflows/enforce-project-workflow.yml` searched for attestation strings containing literal backslashes before Markdown backticks. The pull-request template and correctly completed PR bodies contain ordinary Markdown backticks without those backslashes. Therefore the attestation step failed even when all five required boxes were checked. This was introduced by the new workflow-enforcement CI; it was not a pre-existing application or Blender test failure.
- Fixed the five required attestation strings to match the exact Markdown text in `.github/pull_request_template.md`; the workflow still requires all five checked boxes and a same-PR `PROJECT_HANDBOOK.md` change.
- No application code, Blender importer, converter behavior, or unrelated CI jobs were changed.
- Backup branch: `backup/before-workflow-checkbox-ci-fix-2026-11-27`, created from inspected `main` commit `524263a57f3327eafb796dde2e665bd9006e943a`.
- Implementation branch: `fix/workflow-checkbox-matching-2026-11-27`.
- Changed files: `.github/workflows/enforce-project-workflow.yml`, `PROJECT_HANDBOOK.md`.
- Previous failing run: `46068626601` on PR #24; the **Require the process attestation** step failed and checkout/handbook check were skipped.
- Verification: PR-head workflow run `46070228527` passed. The **Require the process attestation** step and **Require handbook update in the same PR** step both completed successfully. The run covered the corrected matcher and same-PR handbook requirement; no application test suite was triggered because this PR changes only the workflow and handbook. GitHub Pages deployment remains pending until merge.
- Rollback reference: `backup/before-workflow-checkbox-ci-fix-2026-11-27` at `524263a57f3327eafb796dde2e665bd9006e943a`.


## 17. Blender scene geometry selection — 27 November 2026

### User-reported defect and investigation
- The user supplied a screenshot of the NASA **InSight Cruise Stage (final)** Blender model after browser conversion. The preview contained large inverted text geometry crossing the spacecraft, and the reported bounding dimensions were approximately 25,885.846 × 12,732.971 × 34,735.645 mm. This is direct evidence that the imported scene bounds include geometry unrelated to the intended printable spacecraft.
- The official NASA repository tree was inspected. It contains both `InSight Cruise Stage (final).blend` (21,801,160 bytes) and `InSight Cruise Stage.blend` (6,065,288 bytes), plus corresponding preview PNGs. The binary itself could not be read by the available GitHub text connector or web cache in this task; no claim is made that the exact NASA binary was locally parsed or visually regression-tested.
- The existing importer creates a Three.js object for every Blender mesh object and includes every one in the preview/export bounds. It had no exclusion policy for Blender text/annotation meshes.

### Implementation
- Added a conservative whole-name classifier for mesh objects named exactly like common scene annotations (Text, Label, Annotation, Caption, Title, Legend, Dimension, Scale Bar, Watermark or Copyright, including Blender numeric suffixes).
- These likely annotation meshes are excluded from printable scene geometry by default and reported separately to the user. Other mesh objects are preserved.
- Added an explicit importer option `excludeAnnotations: false` to retain all meshes when a user needs the original scene content.
- Updated the browser conversion status to report the count of excluded text/label meshes.
- This is a targeted mitigation for the demonstrated class of scene contamination, not a complete Blender runtime. Modifiers, linked libraries, geometry nodes, fonts not converted to mesh, and other unsupported Blender scene behavior are not evaluated by the current parser.

### Verification and limits
- Added regression tests for conservative object-name matching, avoiding substring false positives, explicit opt-out and UI diagnostics.
- Local verification: Node.js 22.16.0 was available. The isolated annotation-name classifier passed five positive/negative cases. A local Git clone was blocked by unavailable DNS/network access; Blender is not installed in the runtime.
- First PR-head CI attempt failed because an existing regression assertion expected the old `createObjects` callback argument exactly. The assertion was updated to include the new annotation-diagnostic callback; this was a test expectation mismatch, not a runtime failure.
- Final PR-head checks on `cb11a985eb0a4931171a10704114033d1f936603` passed: model-workspace regression suite run `46071652614`, catalogue/application validation run `46071652577`, workflow enforcement run `46071652573`, and complete catalogue link audit run `46071652607`.
- The exact NASA binary still requires an end-to-end import/visual comparison in a browser. The GitHub text connector rejected the binary response; the NASA repository tree and file sizes were verified, but the file bytes were not locally retrieved.
- Safety branch: `backup/before-blend-scene-filtering-2026-11-27`, created from inspected `main` commit `9a6681ddc239bb72878c7193fc29b1db8b5c486c`.
- Implementation branch: `fix/blend-scene-geometry-selection-2026-11-27`.
- Rollback: restore the implementation branch to the safety-branch commit; no changes were made to the NASA source files or catalogue records.

### Merge and publication verification — 27 November 2026

- Pull request #26 was squash-merged into `main` as `f0d7c3e6c00b134ffdd649cef8590fabde303383`; the main-branch read-back matched this exact merge commit.
- Final PR-head checks on `3ccd37d589fc063e8826ab63c3f65f3c696b5bd6` passed: model-workspace tests `46071718490`, catalogue/application validation `46071718480`, project-workflow enforcement `46071718483`, and complete catalogue link audit `46071718471`.
- Post-merge main checks passed on the merge commit: model-workspace tests `46071777088`, catalogue/application validation `46071777090`, and complete catalogue link audit `46071777027`.
- GitHub Pages build and deployment run `46071776448` completed successfully; the **Deploy to GitHub Pages** job completed with conclusion `success`.
- The website deployment is confirmed. A live interactive browser import of the exact InSight BLEND file was not performed: the available GitHub text connector does not return binary file contents, and no Blender executable was available. Do not equate successful deployment with verification of that exact model's geometry.
- Documentation follow-up safety branch: `backup/after-blend-scene-filtering-merge-2026-11-27`, created from merge commit `f0d7c3e6c00b134ffdd649cef8590fabde303383`; documentation branch: `docs/blend-scene-filtering-merge-record-2026-11-27`.


## Homepage SEO foundations — 8 December 2026

### Scope and pre-flight
- User approved homepage/site-level Google discoverability first; individual model pages and collection routes are explicitly out of scope.
- Repository: `Tymses/space-model-archive`; implementation base `main` head: `9ff3b0af5d1b6e356ae856ca08a306055bf15457`.
- Fully read this handbook, README, `EDITORIAL_WORKFLOW.md`, `SPACEMESHER_WORKFLOW_CHECKLIST.md`, the pull-request template, `index.html`, the Node regression suite and the relevant GitHub Actions workflows.
- Searched and read the separate BOGY SPACEMESHER project diary in the personal Library. It is a historical project diary, not an implementation guide; it was not edited or synchronized.
- Inspected visible backup/feature branches, recent commits and open PRs. Existing PR #31 also touches `index.html`, `README.md`, this handbook and model-workspace tests for Blender work; PR #17 is a handbook-only access record. The SEO patch was kept to separate head metadata, an early README insertion, a separate SEO test file and the catalogue-validation workflow.
- Safety branch `backup/before-homepage-seo-foundations-2026-12-08` and implementation branch `feat/homepage-seo-foundations-2026-12-08` were created from the inspected base commit. No existing branch was overwritten.

### Implemented
- Updated the homepage `<head>` with a descriptive title and meta description, canonical URL, explicit index/follow robots directive, Open Graph website metadata and a text-only Twitter summary card.
- Added root-level `robots.txt` allowing public crawlers and pointing to `sitemap.xml`.
- Added an XML sitemap containing only the canonical homepage URL. Individual model URLs and collection routes remain outside this phase.
- Documented Google Search Console ownership verification and sitemap submission in README. The exact verification tag must be generated by the user's Google account; no token is fabricated.
- Added four isolated homepage SEO regression tests in `tests/seo.test.mjs` and included them in the catalogue validation workflow.
- No catalogue records, individual model pages, application logic, Cloudflare Worker or UI behavior were changed.

### Verification and publication
- Pull request #32, **Add homepage-level Google SEO foundations**, was squash-merged into `main` as `50fde0a2c180ac849281155e6279dae3a716ca3a`. Read-back confirmed that `main` points to this exact merge commit.
- PR-head checks on `64be891cc4928dcc245037b1216d40264ad9fdc2` passed: Enforce project workflow run `48145279494`, model-workspace tests `48145279479`, catalogue validation run `48145279370` (including all four homepage SEO tests), and complete catalogue link audit run `48145279389`.
- The initial push-triggered catalogue validation run `48145221408` also passed, including the homepage SEO tests.
- Post-merge checks on `50fde0a2c180ac849281155e6279dae3a716ca3a` passed: model-workspace run `48145452520` and catalogue validation run `48145452581`, including the homepage SEO tests.
- GitHub Pages build and deployment run `48145452277` completed successfully. The `build`, `report-build-status` and `deploy` jobs all completed with conclusion `success`; the **Deploy to GitHub Pages** step succeeded.
- The homepage source, `robots.txt` and `sitemap.xml` were read back from `main`. A separate live interactive browser inspection was not available; successful Pages deployment is not evidence that Google has indexed the site.
- No Google Search Console property has been verified and no sitemap has been submitted. A Google account and the exact HTML verification tag generated by Search Console are still required.
- Rollback reference: `backup/before-homepage-seo-foundations-2026-12-08` at `9ff3b0af5d1b6e356ae856ca08a306055bf15457`.
- Implementation branch: `feat/homepage-seo-foundations-2026-12-08`.
- Documentation follow-up branch: `docs/homepage-seo-publication-record-2026-12-08`; safety branch: `backup/before-homepage-seo-publication-record-2026-12-08` at `50fde0a2c180ac849281155e6279dae3a716ca3a`.

## 18. Blender parser nested-structure byte offsets — 27 November 2026

### Scope and pre-flight
- User approved homepage/site-level Google discoverability first; individual model pages and collection routes are explicitly out of scope.
- Repository: `Tymses/space-model-archive`; inspected `main` head: `9ff3b0af5d1b6e356ae856ca08a306055bf15457`.
- Fully read this handbook, README, `EDITORIAL_WORKFLOW.md`, `SPACEMESHER_WORKFLOW_CHECKLIST.md`, the pull-request template, `index.html`, the Node regression suite and the relevant GitHub Actions workflows.
- Searched and read the separate BOGY SPACEMESHER project diary in the personal Library. It is a historical project diary, not an implementation guide; it was not edited or synchronized.
- Inspected all visible backup/feature branches and open PRs. Existing PR #31 also touches `index.html`, `README.md`, this handbook and model-workspace tests for Blender work; PR #17 is a handbook-only access record. The SEO patch is kept to separate head metadata, an early README insertion, a separate SEO test file and the catalogue-validation workflow to avoid overlapping those changes.
- The safety branch `backup/before-homepage-seo-foundations-2026-12-08` and implementation branch `feat/homepage-seo-foundations-2026-12-08` both exist at the inspected base commit. No existing branch was overwritten.

### Intended implementation
- Improve only the homepage `<head>`: descriptive title and meta description, canonical URL, explicit index/follow robots directive, Open Graph website metadata and a text-only Twitter summary card.
- Add root-level `robots.txt` and a valid sitemap containing only the canonical homepage URL.
- Document Google Search Console ownership verification and sitemap submission in README. The exact verification tag must be generated by the user's Google account; no token is fabricated.
- Add isolated SEO regression tests and run them in the existing catalogue validation workflow.
- No catalogue records, individual model pages, application logic, Cloudflare Worker or UI behavior are in scope.

### Verification status
- Baseline repository and affected source/test/workflow files were inspected before changes. Automated checks and publication status are pending the implementation PR.
- No Google Search Console property has been verified or sitemap submitted by this change. A Google account and the user-generated HTML verification tag are required.
- No live browser verification or Google indexing result is claimed at this stage.
- Rollback reference: `backup/before-homepage-seo-foundations-2026-12-08` at `9ff3b0af5d1b6e356ae856ca08a306055bf15457`.
- Implementation branch: `feat/homepage-seo-foundations-2026-12-08`.

## 18. Blender parser nested-structure byte offsets — 27 November 2026

### User report and evidence
- The user supplied a fresh screenshot of **InSight Cruise Stage (final)** after conversion. It shows large, connected flat geometry dominating the preview and the spacecraft meshes appearing much smaller and separated. The user correctly questioned whether the fault is in the converter rather than only unwanted scene annotations.
- Review of the current `vendor/blend-parser.js` found a concrete parser defect in `BLENDER_STRUCTURE.prototype.setData`: it declared a local `length` variable but never assigned it before using it to advance through inline nested SDNA structures. The method receives the parent datablock end as `data_block_length`, but did not use it to validate nested offsets. This could make nested structures be read at invalid offsets and corrupt parsed mesh/object data.
- The prior PR #26 annotation-name filter only excludes a narrow set of explicitly named text/label meshes. It cannot correct malformed datablock parsing and should be treated as a mitigation, not the root fix.

### Implementation
- Added `getBlenderStructByteLength(schemas, type)`, which reads the compiled byte size from the SDNA schema and rejects missing, zero or invalid sizes.
- Updated nested inline-structure parsing to advance by the exact compiled size, use correct per-element start/end offsets for struct arrays, and validate the nested range against the parent datablock boundary.
- Removed the previously uninitialized `length` stride from `setData`.
- Added regression coverage for known SDNA byte sizes, invalid schema sizes and use of bounded nested offsets.
- Updated README conversion documentation to describe the corrected offset handling and explicit rejection of invalid nested layouts.

### Verification and limits
- Inspected main commit: `9630b37c07ba7d06bda42e7c4132fabe5080b922`.
- Safety branch: `backup/before-blend-parser-struct-length-fix-2026-11-27`.
- Implementation branch: `fix/blend-parser-struct-length-2026-11-27`.
- Changed files: `vendor/blend-parser.js`, `tests/model-workspace.test.mjs`, `README.md`, `PROJECT_HANDBOOK.md`.
- The user screenshot is visual evidence of incorrect output, but it does not by itself prove which Blender datablock is malformed. This parser bug is confirmed by source inspection and is a credible cause of corrupted geometry; the exact InSight binary still needs a real end-to-end conversion after CI.
- Do not claim that the screenshot model is fixed until the exact NASA `.blend` file has been converted and its preview/bounds checked. Browser/Blender manual verification is not available through the GitHub source connector.
- Rollback: `backup/before-blend-parser-struct-length-fix-2026-11-27` at `9630b37c07ba7d06bda42e7c4132fabe5080b922`.


### Merge and publication verification — 27 November 2026

- Pull request #28 was squash-merged into `main` as `5a5426db35d28027098f9656f12a21fea5b6265f`; the main-branch read-back matched the merge commit.
- Final PR-head checks on `8a20df55e7bd1eaec523301264dbc7a5171801b5` passed: workflow enforcement `46072618558`, model-workspace tests `46072618607`, catalogue/application validation `46072618504`, and complete catalogue link audit `46072618548`.
- The dedicated model-workspace run `46072615936` and catalogue/application validation run `46072615912` also passed on the preceding code-identical PR head `899840a00c3668081ca0fcb82f3ff7bf57e911af`; the final head's complete checks are the four runs above.
- Post-merge main checks on `5a5426db35d28027098f9656f12a21fea5b6265f` passed: model-workspace `46072701687` and catalogue/application validation `46072701714`.
- GitHub Pages build and deployment run `46072701220` completed successfully, including the **Deploy to GitHub Pages** job.
- The website deployment is confirmed. The exact InSight `.blend` file has not yet been converted end-to-end in a browser, so the fix is not claimed to have visually resolved that specific file. The parser regression test and CI establish the code-level correction only.
- Documentation follow-up safety branch: `backup/after-blend-parser-offset-fix-2026-11-27`, created from merge commit `5a5426db35d28027098f9656f12a21fea5b6265f`; documentation branch: `docs/blend-parser-offset-fix-verification-2026-11-27`.


## Google Search Console HTML-file verification — 8 December 2026

### Pre-flight and scope
- Inspected current `main` head: `6a2646c5073f1dde63e2ffcf015fdd104cc3a9e3`; checked visible backup/feature branches, recent commits and open PRs (#31 Blender work; #17 diary-access record).
- Read the current handbook, README, workflow checklist, PR template, SEO regression tests and relevant GitHub Actions workflows. Searched the separate BOGY project diary in the personal Library; its contents concern the project's initial requirements and technical concept, not Search Console setup.
- User supplied the exact Google Search Console HTML verification file. Its filename is `google0dfcbaf5d8b49424.html`; its 53-byte UTF-8 content is preserved verbatim as `google-site-verification: google0dfcbaf5d8b49424.html`. No token was fabricated or edited.
- Created safety branch `backup/before-google-html-file-verification-2026-12-08` and implementation branch `fix/google-html-file-verification-2026-12-08` from the inspected main commit.

### Implementation
- Added `/google0dfcbaf5d8b49424.html` at the repository root, alongside `index.html`, preserving the exact Google-provided filename and content.
- Added a regression test that checks the verification file's exact content.
- Added the verification file to the catalogue-validation workflow path filters so changes to it trigger validation.
- Updated README Search Console instructions to document the HTML-file method, exact root placement, public URL check and Verify step; retained the HTML-tag method as an alternative.
- No application code, catalogue records, individual model pages or Cloudflare Worker were changed.

### Verification status
- PR #34 was squash-merged into `main` as `5f3aab6b7c811122478a6b2519b6de9ccf564026`; read-back confirmed that `main` points to this merge commit.
- PR-head checks on `97aa023ed6d7e8af83599d64b8d56851c7e0dc2c` passed: Enforce project workflow run `48147965974`, catalogue validation run `48147965992` (including the new exact-file regression test), and full link audit run `48147965966`.
- Post-merge catalogue validation run `48148088104` passed on the merge commit.
- GitHub Pages build and deployment run `48148088548` completed successfully; the `build`, `report-build-status` and `deploy` jobs all completed with conclusion `success`, including **Deploy to GitHub Pages**.
- The verification file was read back from `main` and its exact filename/content matched the upload. The web inspection tool could not retrieve the deployed GitHub Pages URL in this session, so public HTTP response verification is not claimed. Google Search Console ownership verification also remains pending until the user selects **Verify** in their Google account.
- Rollback reference: `backup/before-google-html-file-verification-2026-12-08` at `6a2646c5073f1dde63e2ffcf015fdd104cc3a9e3`.
- Implementation branch: `fix/google-html-file-verification-2026-12-08`.


### Publication record follow-up — 8 December 2026
- Inspected updated `main` head: `5f3aab6b7c811122478a6b2519b6de9ccf564026`; reread the current handbook and reviewed the latest README/setup guidance and open PRs. PR #31 also modifies the handbook and README for separate Blender work, so this follow-up changes only the handbook's Search Console record.
- Created safety branch `backup/before-google-html-verification-publication-record-2026-12-08` and documentation branch `docs/google-html-verification-publication-record-2026-12-08` from the inspected main commit.
- Recorded PR #34 merge commit, PR-head checks, post-merge catalogue validation and successful Pages deployment run `48148088548`.
- The exact verification file content was read back from `main`. The available web inspection could not fetch the deployed Pages URL, and the user's Google Search Console Verify action is not accessible from the repository connection. These two external checks remain user-side.
- No application files or verification tokens were changed in this documentation-only follow-up.
- Rollback reference: `backup/before-google-html-verification-publication-record-2026-12-08` at `5f3aab6b7c811122478a6b2519b6de9ccf564026`.


## Blender parser and NASA InSight conversion repair — isolated follow-up, 8 December 2026

- Re-inspected the current `main` head `f898f74430b651147cd175135db13fc8163b00e9`, PR #31, all visible backup/feature branches, the complete PR file list, and the current application/importer/parser/test/workflow sources.
- PR #31 is based on the older `9ff3b0af5d1b6e356ae856ca08a306055bf15457` and is not directly mergeable with current `main`; it also changes `index.html`, README and this handbook. Its latest head checks passed, including the Chromium NASA InSight fixture test, native Blender comparison, binary STL validation, catalogue validation, link audit and workflow enforcement.
- Created safety branch `backup/before-isolated-blender-fixes-2026-12-08` and implementation branch `fix/isolated-blender-repair-2026-12-08` from current `main` `f898f74430b651147cd175135db13fc8163b00e9`. The Google SEO metadata, `robots.txt`, `sitemap.xml` and exact Google verification file are retained.
- Transplanted only the Blender SDNA TLEN parsing, nested structure byte sizing, modern n-gon triangulation, Blender numeric-key vectors/quaternions/parent-inverse transforms, active-view-layer object filtering, triangle-referenced bounds for BLEND scaling, and binary STL degeneracy cleanup for BLEND exports. Generic non-Blender preview bounds and non-Blender STL export behavior remain unchanged.
- Added the exact NASA InSight browser fixture integration and native Blender 5.0.1 comparison to CI. The browser STL is checked for valid binary length, finite coordinates, zero-area facets, matching bounds and surface area within the documented tolerance.
- The user-reported moon error was investigated separately: all 37 entries in `data/moon-catalogue-index.json` are explicitly `catalogue-reference` records with `downloadDirect: false`; their `file` property points to the HTML listing `https://3d-asteroids.space/moons/`, not to an OBJ/PLY binary. Passing that HTML page to a geometry loader explains a malformed-buffer error. No moon catalogue or resolver changes are included in this Blender-only branch.
- No Cloudflare Worker, SEO configuration, Google verification token, catalogue record or moon record is changed by this implementation.
- Validation and deployment status must be recorded after the new branch CI and merge complete. Browser fixture execution is delegated to GitHub Actions; a green CI result is not a substitute for checking the live website manually.
- Rollback: `backup/before-isolated-blender-fixes-2026-12-08` at `f898f74430b651147cd175135db13fc8163b00e9`.


## BLEND exact-bounds Three.js scope fix — 8 December 2026

### Diagnosis
- Inspected `main` at `320de60d5dbc488802f07005b24641bd029c438a`, the current Blender importer/parser, the Scaling workspace, model-workspace tests, validation workflow, README and the available BOGY project diary.
- The reported `THREE is not defined` was caused by the top-level `exactMeshBounds(root)` helper in `app.js` (previously around line 117). It referenced `THREE.Box3` and `THREE.Vector3` even though Three.js is imported into a local variable inside the `initScalingWorkspace` closure. The BLEND path called this helper without passing that local namespace.
- This is a JavaScript scope error in BLEND bounds calculation, not a malformed BLEND binary and not a missing global script. The importer already imports Three.js as an ES module.

### Implementation
- Changed the helper signature to `exactMeshBounds(root, THREE)`.
- Changed the BLEND call site to pass the workspace-local `THREE` namespace. No global Three.js variable or duplicate script was added.
- Added a regression test that verifies the helper receives the local namespace and does not rely on `window.THREE` or `globalThis.THREE`.
- Updated README conversion documentation. No parser, catalogue, Cloudflare Worker, SEO or model data was changed.

### Verification status
- Safety branch: `backup/before-three-scope-fix-2026-12-08`, created from `320de60d5dbc488802f07005b24641bd029c438a`.
- Implementation branch: `fix/blend-three-scope-2026-12-08`.
- Regression tests and repository CI are pending the implementation pull request. Do not claim the live BLEND import is fixed until CI passes and the deployed site is checked.
- The separate BOGY project diary was located and relevant contents were reviewed; it was not edited or synchronized.


## BLEND runtime cache invalidation — 8 December 2026

### Follow-up diagnosis
- Re-read the current `main` implementation after the user reported that `THREE is not defined` persisted after PR #38.
- The current source already passes the Scaling workspace's local Three.js namespace into `exactMeshBounds`; `vendor/blend-importer.js` imports its own Three.js module and the parser has no unbound `THREE` dependency.
- Found that `index.html` still referenced `app.js?v=20261127-conversion-beta-1`, despite the app code having changed in the 8 December Blender repairs. The runtime import URLs for `vendor/blend-importer.js` and its `blend-parser.js` dependency were also unversioned. This left the changed runtime assets at stable URLs and allowed stale cached JavaScript to survive a deployment. It explains why the source-level scope repair could be present on `main` while a browser could continue executing an older bundle.
- This is a cache-invalidation defect, not evidence that the BLEND binary itself is malformed. The stale-cache explanation is strongly supported by the unchanged asset URLs; the exact user's browser cache contents are not directly observable from GitHub.

### Implementation
- Changed the `app.js` query string in `index.html` to `?v=20261208-blend-cache-fix-1`.
- Changed the dynamic BLEND importer URL in `app.js` to include the same version.
- Changed the importer's parser dependency URL in `vendor/blend-importer.js` to include the same version.
- Added a regression test that asserts all three runtime asset URLs carry the cache-busting version.
- Updated README with the rule to bump the corresponding asset versions whenever these runtime files change.
- No parser algorithms, model catalogue records, Cloudflare Worker, SEO configuration or global Three.js variables were changed.

### Verification status
- Pre-change `main`: `1e111f8333b3e4100ea871612bd1eca9f79dd09d`.
- Backup branch: `backup/before-blend-cache-bust-2026-12-08` at that exact commit.
- Implementation branch: `fix/blend-cache-bust-2026-12-08`.
- Regression tests, CI and Pages deployment are pending this change's PR. Do not claim that the user's live browser error is resolved until deployment succeeds and the versioned assets are confirmed to be published.
- The BOGY diary was not modified; this change follows the already-read SPACEMESHER Project Handbook.


## Moon catalogue resolver repair — 8 December 2026

### Diagnosis
- Inspected current `main` at `297bdc2006c565e48739f3d89fa639374c54b06a`, the 37-record moon index, the app's remote-catalogue resolver, the Cloudflare Worker source and deployed Worker metadata.
- All 37 moon records are catalogue references, not direct mesh files. Their `file` field intentionally points to the moon listing, while `sourceUrl` stores an individual detail page.
- The application previously ignored the supplied detail page for moon records and rebuilt the URL from a hard-coded slug map. That map contained an incorrect Callisto path (`J4-Callisto`); the catalogue's actual Callisto page is `J4-Amalthea`. Phoebe's stored source URL is incomplete (`S9-`), so its known slug still needs a fallback.
- The Worker is deployed separately from GitHub Pages. Its deployed script was last modified on 27 November 2026, matching the latest repository Worker source commit; this repair changes only the GitHub Pages app and does not require a Worker redeploy.

### Implementation
- Prefer a supplied, specific moon detail URL from `sourceUrl`/`sourcePageUrl` over reconstructing it from a slug map.
- Correct the moon designation normalizer so a prefixed name such as `J1 Io` resolves to the `Io` slug.
- Bump the `index.html` app-script cache key to `20261208-moon-resolver-fix-1`; the importer and parser URLs remain unchanged.
- Retain the slug map only as a fallback for incomplete legacy source URLs such as Phoebe.
- Correct the Callisto fallback slug to the catalogue's canonical `J4-Amalthea` page.
- Add a regression test covering all 37 moon records, ensuring each is a remote candidate and that no listing page is treated as a mesh file.

### Verification status
- Implementation branch: `fix/moon-catalogue-resolver-2026-12-08`.
- Safety branch: `backup/before-moon-resolver-fix-2026-12-08` at `297bdc2006c565e48739f3d89fa639374c54b06a`.
- Automated checks and publication are pending PR validation. A green static regression test does not prove that every external source page currently offers a downloadable mesh or that every moon has a shape model.
- The 3D Asteroid Catalogue currently documents 37 moons, but availability varies by object; at least one entry (Callisto) explicitly has no shape model.


## Space Radar map GLB validation — 8 December 2026

### Diagnosis
- Inspected main at 0501e13182312c96a20dcb98210e3f8165040130, the complete Space Radar Worker asset-fetch path, the browser's remote-fetch wrapper, the Space Radar model index, the model-workspace regression suite, README and current open branches/PRs.
- The Space Radar map index contains 11 moon assets (Atlas, Calypso, Daphnis, Epimetheus, Helene, Hyperion, Janus, Pan, Pandora, Prometheus and Telesto). All 11 are direct .glb URLs on www.spaceradar.ai.
- The browser routes these requests through the configured Cloudflare Worker. The Worker previously returned any successful upstream body as a GLB based only on the URL extension and HTTP status. It replaced the response Content-Type but did not inspect the binary payload. Therefore a 200 HTML challenge/error page, empty body or truncated response could reach Three.js and surface as Malformed buffer data: -1.
- The Worker is deployed separately from GitHub Pages. Updating cloudflare/jpl-proxy.js in GitHub does not publish the running Worker.

### Implementation
- Add a GLB 2.0 validator for magic bytes, version, declared file length, JSON chunk type/length, parseable JSON and chunk boundaries.
- For GLB requests, do not forward Range headers: validation requires the complete binary file. Enforce the existing 75 MB cap against the received bytes and return the actual received Content-Length.
- Reject invalid GLB payloads with HTTP 502, a diagnostic response body and X-SMA-Asset-Validation: failed; retain the existing streaming size guard for non-GLB assets.
- Preserve the Worker diagnostic text in the browser's remote-preview error message.
- Add regression coverage for all 11 indexed Space Radar moon assets, a valid synthetic GLB, HTML/error content, truncated data, mismatched declared length, unsupported GLB version and malformed JSON.
- Bump the application script cache key in index.html. Update README and this handbook in the same branch.
- The separate BOGY Library diary was located and searched for the source-data/conversion principles; it remains a historical record and is not modified.

### Verification and deployment
- Pre-change main: 0501e13182312c96a20dcb98210e3f8165040130.
- Backup branch: backup/before-spaceradar-glb-validation-2026-12-08 at that exact commit.
- Implementation branch: fix/spaceradar-glb-validation-2026-12-08.
- Automated regression tests and repository CI must pass before merge. The live external Space Radar responses have not been independently validated in this source-only review.
- The Cloudflare Worker must be deployed separately after the repository merge while preserving its existing D1 VIEW_COUNTER binding and Worker settings. GitHub Pages deployment alone does not publish this Worker change.
- A manual live preview check of the 11 moon assets remains required after Worker deployment and Pages publication.


### Space Radar detail-preview diagnostics — 8 December 2026
- The detail page uses the model-viewer component directly rather than the Scaling workspace's fetch wrapper. Preserve the Worker response body for non-success upstream statuses and handle model-viewer errors for Space Radar map GLBs by requesting the failed proxy response and displaying its diagnostic text.
- Bump the app.js cache key to 20261208-spaceradar-glb-validation-2 after this additional viewer change. Regression coverage asserts that the detail viewer has the diagnostic handler.


### Merge and deployment verification — 8 December 2026
- PR #42 was squash-merged into main as 9482f409f2c39d755161ccc52b628017292bc568.
- PR-head CI passed on bef928ec633ea67c610625f43688f0266d543f25: model workspace tests (48173616230), catalogue validation (48173616133), catalogue link audit (48173616251) and project-workflow enforcement (48173616231). This includes the full Node regression suite and the existing Chromium/native-Blender conversion integration.
- Post-merge catalogue validation (48173976411) and catalogue link audit (48173976461) passed. GitHub Pages build/deployment (48173974864) completed successfully.
- Post-merge model-workspace run 48173976319 completed successfully, including the Chromium conversion integration and native Blender comparison.
- Deployed Cloudflare Worker version 34 (ebf9b6d1-a155-4a09-a086-8c8bc3468ffb) to 100% traffic in deployment 5696b76e-b69b-46da-ada8-2a9872f7f50e. Read-back confirmed the existing D1 VIEW_COUNTER binding and Worker compatibility date/usage model remain unchanged.
- Worker rollback reference: previous version 33 (32180147-5a54-4947-81e5-b24a060a2e4e), previously serving deployment 6974d8a9-fb4a-4d30-a3e2-50d538a82f2d.
- Post-merge repository backup: backup/after-spaceradar-glb-validation-2026-12-08 at 9482f409f2c39d755161ccc52b628017292bc568.
- The Worker deployment and Pages deployment are confirmed from their respective control-plane records. A live request through the published website for each of the 11 external Space Radar assets has not yet been performed; source-side availability and the final visual preview remain to be checked in the browser.

- The documentation verification record is merged only after the repository's exact-text process-attestation check passes.

## Scaling export — view-only source model warning — 9 December 2026

### Scope and implementation
- Added a compact note beside **Download scaled STL** explaining that some catalogue source models are intended for viewing rather than 3D printing.
- The note suggests trying **Fix Model** in the user's slicer if the mesh needs repair. It does not guarantee that repair will succeed or certify the model as printable.
- Preserved the existing export action, binary STL output and millimetre units. No original source model is overwritten.
- Added compact muted helper-text styling that wraps on narrow layouts.
- Added a regression test asserting that the warning appears in the scaled-STL export row alongside the existing export description.

### Conflict resolution and repository state
- Re-inspected the current `main` commit `120d0d9418bf1e25ec45c48531cba019a906e7e7` and the complete PR #41 diff before applying the change.
- Created safety branch `backup/before-pr-41-conflict-resolution-2026-12-09` at that exact `main` commit.
- The original PR head `747fb402330cbd8295cdd4858c0929dfc3a4c4ca` was based on the older `0501e13182312c96a20dcb98210e3f8165040130`. Its files also lacked later Space Radar GLB cache-version and regression-test changes already present on current `main`; those newer changes were preserved rather than overwritten.
- Reapplied only the PR #41 export-warning change on a branch created from current `main`, retaining the current application script version, Space Radar tests and all later handbook/README content.
- Updated files: `index.html`, `styles.css`, `tests/model-workspace.test.mjs`, `README.md`, `PROJECT_HANDBOOK.md`.
- The separate BOGY project diary was searched in the personal Library and its relevant project requirements were reviewed. It was not edited or synchronized.

### Verification status
- The original PR-head checks passed before conflict resolution, but they do not validate this rebased result. Fresh pull-request CI must pass before merging.
- The regression test is added; no local repository shell or browser session was used. Manual desktop/mobile review remains separate from automated CI.


## Space Radar GLB internal buffer validation — 9 December 2026

### Follow-up diagnosis
- Re-read the current handbook, README, current `main`, the complete Space Radar Worker validation path, the detail-viewer error handler, the 11-record Space Radar moon index and the existing model-workspace regression tests.
- Current `main` before this follow-up: `3b05c09158ca685d53067108744f108353a921be`. The previous Space Radar implementation remains in `main`; the old `fix/spaceradar-glb-validation-2026-12-08` branch is diverged and must not be merged wholesale.
- Cloudflare confirms that Worker version 34 (`ebf9b6d1-a155-4a09-a086-8c8bc3468ffb`) is serving 100% of traffic. Recent telemetry shows successful HTTP 200 responses for Space Radar moon GLBs including Atlas and Hyperion through this version. This proves that the previous container-level validation passed those responses; it does not prove that the GLTF viewer can consume their internal buffer metadata.
- The previous validator checked the GLB header, declared file length, JSON chunk and overall chunk boundaries. It did not compare `buffers[0].byteLength` with the actual BIN chunk, or validate `bufferViews` against their referenced buffers. A GLB can therefore pass the proxy while still failing inside the browser's GLTF parser with a malformed-buffer error.
- The detail-viewer error handler only replaced the generic viewer error when the proxy returned a non-2xx response. If the proxy returned HTTP 200 and the GLTF parser then failed, the user saw the generic `Malformed buffer data: -1` message without a useful distinction.

### Implementation on this branch
- Extend the Worker GLB validator to check BIN chunk ordering/uniqueness, embedded buffer presence and length consistency, and each buffer view's referenced buffer and byte range.
- Preserve the existing 75 MB cap, full-file GLB fetch, response status behavior for valid assets and all other non-GLB asset handling.
- Improve the Space Radar detail-viewer fallback: show the Worker diagnostic for non-2xx responses, and a distinct message when the proxy returns HTTP 200 but the model viewer still cannot parse the GLB.
- Bump the application cache key and Worker diagnostic version marker.
- Add regression tests for missing BIN chunks, buffer-length mismatch, out-of-range buffer views, invalid buffer indices and the HTTP-200 viewer failure path.
- Update README and this handbook in the same branch.
- The BOGY project diary in the personal Library was located and its relevant source-data/geometry principles were reviewed. It was not edited or synchronized.

### Verification status
- Safety branch: `backup/before-spaceradar-buffer-validation-2026-12-09`, created from inspected `main` commit `3b05c09158ca685d53067108744f108353a921be`.
- Implementation branch: `fix/spaceradar-buffer-validation-2026-12-09`.
- As of implementation commit `29f2928c22460104dae6aaa9bc8ffdabab1fd2af`, all required PR checks passed: Model Workspace (run `48241694984`), Catalogue Validation (`48241695077`), Catalogue Link Audit (`48241695030`) and Enforce Project Workflow (`48241781877`). The full Chromium/native-Blender integration and binary STL comparison steps also completed successfully.
- PR #44 remains open and has not been merged. Cloudflare Worker upload/deployment, direct inspection of the live moon GLB JSON/meshopt extensions, and post-deployment browser checks for all 11 moon models remain pending. Do not claim the moon previews are fixed until the new Worker is deployed and the actual assets load.


### Meshopt compatibility finding — 9 December 2026
- The exact error text `Malformed buffer data: -1` is emitted by the Meshopt decoder when its decode routine returns a non-zero error code. The current `<model-viewer>` documentation states that Meshopt support exists but is not enabled by default; it requires `ModelViewerElement.meshoptDecoderLocation` to be set before the first viewer element is created.
- The current SPACEMESHER page created `<model-viewer>` elements dynamically but did not set `meshoptDecoderLocation`. This is a concrete viewer-configuration defect and a likely explanation if the Space Radar moon GLBs use `EXT_meshopt_compression`. The source GLB JSON has not yet been inspected directly, so do not claim that extension use is confirmed until the live asset is checked.
- Configure a pinned compatible Meshopt decoder (`meshoptimizer@0.25.0/meshopt_decoder.js`) in `index.html` after `config.js` and before `app.js`, so the setting exists before the application creates a `<model-viewer>` element.
- The Worker validation also checks `EXT_meshopt_compression` metadata and compressed byte ranges. It explicitly allows the extension's declared fallback-buffer pattern rather than treating every URI-less buffer after buffer 0 as invalid.
- Add regression tests for decoder configuration order, Meshopt compressed-range bounds and valid fallback-buffer structure. Actual loading of all 11 live moon assets remains a post-deployment requirement.

- Verification update (9 Dec 2026): all required CI checks are green on `29f2928c22460104dae6aaa9bc8ffdabab1fd2af`; this handbook update itself creates a new PR head and must be rechecked before merge. No main-branch merge or Cloudflare deployment has been performed.
