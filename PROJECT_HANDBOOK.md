# SPACEMESHER Project Handbook

_Last updated: 9 December 2026_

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

### Diagnosis
- The previous Worker validator checked the GLB header, declared file length, JSON chunk and overall chunk boundaries, but did not compare the embedded buffer length with the BIN chunk or validate buffer-view bounds.
- The model detail viewer could show a generic parser error when the proxy returned HTTP 200 but the browser could not decode the GLB.
- The exact error `Malformed buffer data: -1` is associated with a failed Meshopt decode. `<model-viewer>` supports Meshopt but does not enable its decoder by default. The live source GLB JSON has not been independently inspected, so actual use of `EXT_meshopt_compression` by all affected moon assets is not confirmed.

### Implementation
- Worker validation checks GLB JSON/BIN chunk order and uniqueness, embedded buffer lengths, buffer-view ranges, Meshopt compressed ranges and the declared fallback-buffer pattern.
- The application configures the pinned Meshopt decoder (`meshoptimizer@0.25.0/meshopt_decoder.js`) before `config.js` and `app.js` can create viewer elements.
- The detail viewer distinguishes a proxy HTTP error from an HTTP-200 response that the GLB viewer still cannot parse, and exposes the proxy diagnostic header through CORS.
- Regression tests cover malformed buffer metadata, Meshopt bounds/fallback behavior, decoder configuration order and viewer diagnostics.
- The separate BOGY project diary in the personal Library was located and relevant source-data/geometry principles were reviewed. It was not edited or synchronized.

### Repository and CI verification
- Original inspected `main`: `3b05c09158ca685d53067108744f108353a921be`.
- Pre-change safety branch: `backup/before-spaceradar-buffer-validation-2026-12-09`.
- Implementation branch: `fix/spaceradar-buffer-validation-2026-12-09`.
- PR #44: https://github.com/Tymses/space-model-archive/pull/44
- PR #44 was squash-merged into `main` as `e9355c5c203f5380bd76178dff1f0b281c2937dd`.
- All PR-head checks passed on `020ba0dd0bed0049ccefb21d633c6d63b69a23a7`: Model Workspace (run `48242049844`), Catalogue Validation (`48242049892`), Catalogue Link Audit (`48242049802`) and Enforce Project Workflow (`48242059548`). The Model Workspace job completed its Chromium integration, native Blender export, transform comparison and binary STL geometry validation.
- All post-merge checks passed on the merge commit: Model Workspace (`48261945548`), Catalogue Validation (`48261945456`) and Catalogue Link Audit (`48261945425`). The complete native Blender/Chromium integration succeeded.

### Cloudflare Worker deployment
- Worker source was uploaded from `main` at merge commit `e9355c5c203f5380bd76178dff1f0b281c2937dd`.
- Deployed Worker version 35: `beb8231b-0e02-44a5-ad53-ee44d2f8a19b`.
- Deployment: `e99c1908-a5df-4695-9a08-d3b79f68bcfa`; read-back confirmed version 35 receives 100% of traffic.
- Existing D1 binding `VIEW_COUNTER` was preserved. Compatibility date `2026-11-24`, empty compatibility flags and `standard` usage model were preserved.
- Rollback reference: Worker version 34 (`ebf9b6d1-a155-4a09-a086-8c8bc3468ffb), previously serving 100% of traffic.

### Remaining live verification
- GitHub Pages deployment and the actual rendered site could not be independently verified through the available web retrieval interface in this session.
- The 11 Space Radar moon model URLs are indexed and covered by repository regression checks, but an actual browser render of all 11 live assets has not yet been confirmed. Do not claim that every preview is fixed until those assets are opened in the published site and render successfully.
- The live source GLB JSON/extension usage has not been directly inspected. A green CI result and a successful Worker deployment do not replace this browser verification.



## Meshopt filter validation correction — 9 December 2026

### Reported regression
- After Worker version 35 was deployed, Space Radar moon previews returned HTTP 502 with `GLB_INVALID_MESHOPT_FILTER`.
- The current validator incorrectly rejected every explicitly supplied filter whenever the compression mode was not `ATTRIBUTES`. The EXT specification allows `filter: "NONE"` to be explicitly present for `TRIANGLES` and `INDICES`; only non-NONE attribute filters are forbidden for those modes.
- The previous validator also admitted `COLOR` as an `EXT_meshopt_compression` filter. COLOR belongs to the newer KHR extension, not the EXT extension used by this validator. This validator must not silently conflate the two extension identifiers.
- The precise filter/mode tuple in the live moon GLB JSON has not been independently retrieved in this session. The reported error is consistent with the validator's over-restrictive handling of explicit `NONE` on triangle/index streams, but that exact source tuple remains unconfirmed.

### Corrective implementation
- Treat an omitted EXT filter as `NONE`.
- Accept only `NONE`, `OCTAHEDRAL`, `QUATERNION` and `EXPONENTIAL` for `EXT_meshopt_compression`.
- Permit `NONE` for all three modes; permit the three non-NONE filters only for `ATTRIBUTES`.
- Validate mode-specific stride/count constraints and the attribute-filter stride constraints from the Khronos EXT specification.
- Check that a parent bufferView `byteStride`, when present, matches the extension's declared stride.
- Add regression cases for explicit `NONE` with `TRIANGLES` and `INDICES`, invalid non-NONE triangle filters, KHR-only `COLOR` mistakenly used in EXT, and incompatible quaternion stride.
- Update the Worker diagnostic marker to `2026-12-09-glb-meshopt-filter-validation-2`.
- BOGY diary context was searched in the personal Library. The standing principles remain: preserve original geometry, do not invent topology, and verify CI and live deployment separately. The diary was not edited or synchronized.

### Repository and deployment status
- Inspected current `main`: `4494c71ab5a17105fcc6d1c5ec3f898c28749648`.
- Backup branch: `backup/before-meshopt-filter-validation-fix-2026-12-09`.
- Implementation branch: `fix/meshopt-filter-validation-2026-12-09`.
- The previous Worker version 35 is still live until the corrected implementation passes CI and a new Worker version is deployed.
- Live visual verification of the 11 moon models remains pending. Do not claim the issue is resolved until the corrected Worker is live and the proxy/browser checks succeed.

## Meshopt filter correction — deployment verification — 9 December 2026

### Repository and CI
- PR #46 was squash-merged into `main` as `c9af831e447ecb1a39b54728ad5cc111ddaa0188`.
- PR-head CI passed all four checks: Catalogue Validation (`48263426513`), Model Workspace (`48263426581`), Catalogue Link Audit (`48263426577`) and Enforce Project Workflow (`48263426621`).
- The correction accepts explicit `filter: "NONE"` for `TRIANGLES` and `INDICES`, restricts EXT filters to the EXT-defined set, and validates mode-specific stride/count combinations and parent stride consistency.

### Cloudflare Worker deployment
- Uploaded Worker source `cloudflare/jpl-proxy.js` from the merged `main` commit above (repository blob SHA `f364613e4d6232a852a9b034e253aff797bbb6bb`).
- Created Worker version 36: `4ef02bc4-2e59-4d54-b69f-dbe545cebde7`.
- Deployment `67c4b31d-8d17-462c-9dbf-006e75693dee` assigns version 36 to 100% of traffic.
- Read-back confirmed the existing D1 binding `VIEW_COUNTER` and its database ID were preserved. Compatibility date `2026-11-24`, empty compatibility flags and `standard` usage model were preserved.
- Previous production version 35: `beb8231b-0e02-44a5-ad53-ee44d2f8a19b`. This remains the rollback reference.

### Remaining verification
- PR-head tests passed, including the Meshopt filter regression cases.
- Post-merge catalogue validation passed. The post-merge Model Workspace integration was still running when this record was prepared; its final result must be checked separately.
- A direct live browser render of the 11 Space Radar moon GLBs could not be completed through the available connected interfaces. Do not claim all moon previews are visually verified until the published website is opened and each affected model renders successfully.
- The live source GLB JSON has not been independently retrieved, so the exact filter/mode tuple in the original failing source remains unconfirmed. The deployed Worker now implements the corrected EXT rules and is ready for that browser verification.
- The separate BOGY Library diary was not edited or synchronized by this documentation follow-up.
- The PR process attestation was aligned with the repository's exact mandatory checklist wording before merge.

## Atlas GLB Meshopt decoder compatibility — 9 December 2026

### User report and diagnosis
- The Atlas moon preview still failed after the Worker filter-validation fix, with the exact browser error `Malformed buffer data: -1`.
- This message is thrown by the Meshopt decoder when its decompression routine rejects the compressed byte stream. It is not the Worker’s `GLB_INVALID_MESHOPT_FILTER` validation error and is not evidence that the GLB header or BIN chunk is truncated.
- The site was using two different decoder builds: the `<model-viewer>` integration was pinned to `meshoptimizer@0.25.0`, while the custom Three.js detail viewer loaded the older Meshopt decoder bundled with `three@0.170.0`. That decoder-version split is a plausible compatibility cause for a compressed source asset; the exact Atlas compressed stream and encoder version could not be retrieved independently in this session, so this remains a strong hypothesis pending browser verification.

### Scoped implementation
- Change only the custom GLTFLoader detail viewer to load the ESM decoder from `https://cdn.jsdelivr.net/npm/meshoptimizer@0.25.0/meshopt_decoder.module.js`, matching the version already configured for `<model-viewer>`.
- Keep Three.js at `0.170.0`; no unrelated library upgrade or geometry conversion is introduced.
- Update the `app.js` cache-busting query string so browsers do not reuse the previous decoder import.
- Add a regression test asserting both viewer integrations use the same pinned Meshopt decoder version and that the detail viewer no longer imports the Three.js-bundled decoder.

### Verification status
- Regression test added; automated CI and a live Atlas preview check are pending.
- Direct retrieval of `https://www.spaceradar.ai/models/moon-atlas.glb` was blocked from the available inspection environment, so the exact GLB extension metadata and compressed stream could not be decoded offline.
- The BOGY Library diary was searched. It emphasizes verifying original source geometry and not inventing or altering topology. No diary file was changed.
- Backup branch: `backup/before-atlas-meshopt-decoder-update-2026-12-09` (inspected main `f58c4dc60d65114c8d7e9b26115fdfa6e65d447e`).
- Implementation branch: `fix/atlas-meshopt-decoder-version-2026-12-09`.


## Space Radar GLB decoder compatibility correction — 9 December 2026

### Source investigation and diagnosis
- The public Space Radar asset-pack page explicitly identifies its downloadable spacecraft GLBs as glTF 2.0 binaries using `EXT_meshopt_compression`; it distinguishes these from the separately listed relief/colour maps, which are image assets and do not use the GLB Meshopt decoder.
- The upstream `Sara-Managed-Projects/space-radar` source repository was inspected. Its `scripts/meshopt_encode.mjs` documents its custom EXT encoder as version 0 and says its output is decoded by the project's own `site/vendor/meshopt_decoder.module.js`. That vendored decoder identifies itself as built from meshoptimizer 1.1, and `tests/test_meshopt_encode.mjs` round-trips the encoder output with that decoder.
- SPACEMESHER had pinned meshoptimizer 0.25.0 in both its Three.js GLTFLoader path and its model-viewer decoder configuration. The previous PR #48 aligned two local viewer paths with each other, but did not align their decoder generation with the upstream Space Radar decoder used to test the asset encoder. This is the first source-backed compatibility mismatch found that explains why the same Meshopt decode error persisted across the Space Radar GLB assets.
- The source repository and its encoder/decoder contract were inspected, but the live source GLB binary itself could not be downloaded in this session. Therefore the mismatch is a strongly supported root cause, not a byte-for-byte reproduction of a specific failing model.

### Corrective implementation
- Upgrade both viewer integrations to the same pinned `meshoptimizer@1.3.0` decoder generation: `meshopt_decoder.cjs` for the model-viewer script configuration and `meshopt_decoder.mjs` for the Three.js ESM import.
- Preserve Three.js 0.170.0 and the existing Worker validation behavior; no source geometry is rewritten or converted.
- Bust the app cache and update regression assertions so the project cannot silently revert to 0.25.0 or mix decoder generations again.

### Verification and limits
- Automated regression checks are added/updated; fresh GitHub Actions results are required before merge.
- The upstream asset-pack page, encoder source, decoder build identifier and upstream round-trip test were inspected. No direct binary render test of every live Space Radar model was available in this session.
- Space Radar's relief and colour map images are separate from its Meshopt-compressed GLB models; this fix addresses the GLB decode failure only.
- Backup branch: `backup/before-spaceradar-meshopt-13-fix-2026-12-09`, created from inspected main `bcb3cc45200770f1c2e6da656163bdb7f9614cb6`.
- Implementation branch: `fix/spaceradar-meshopt-13-2026-12-09`.


## Path-scoped CI test routing — 13 December 2026

### Objective
- Run the tests relevant to changed code instead of starting the native Blender/browser conversion integration for ordinary About-page, HTML or CSS edits.
- Keep the project workflow attestation as an always-on pull-request check; do not weaken the mandatory handbook update or process requirements.

### Workflow routing changes
- Added `.github/workflows/frontend-regression.yml`: changes to `app.js`, `index.html`, `styles.css`, `tests/model-workspace.test.mjs` or `tests/seo.test.mjs` run the Node.js frontend/model-workspace regression suite and SEO regression suite.
- Narrowed `.github/workflows/test-model-workspace.yml`: HTML/CSS-only edits and changes to the general regression test file no longer start the expensive Chromium + native Blender integration. Changes to `app.js`, BLEND import/parser code, conversion-specific tests and STL utilities still start it because they can affect the conversion pipeline.
- Narrowed `.github/workflows/validate-catalogue.yml` to catalogue data, catalogue tooling and dimension tooling. Frontend-only edits no longer run catalogue data validation and dimension-scanner suites.
- Narrowed `.github/workflows/catalogue-link-audit.yml`: removed the broad `tests/**` trigger and replaced it with `tools/catalogue/tests/**`. Data, application/Worker, link-checker and catalogue-test changes still trigger the URL audit.

### CI design safeguards
- The workflow `Enforce project workflow` remains triggered for every pull request targeting `main`; it still requires the exact process attestation and a same-PR handbook update.
- Tests are not deleted or globally disabled. Frontend tests remain on frontend paths; catalogue/dimension checks remain on catalogue paths; Blender/Chromium integration remains on conversion-relevant paths; link audit remains on source/catalogue/link-checker paths.
- The model workspace regression suite remains included in the frontend workflow and in the conversion integration workflow. The latter runs only when conversion-relevant paths change.
- GitHub path-filtered workflows can be skipped entirely when their paths do not match. Do not mark every path-specific workflow as a universally required branch-protection check; keep the always-on `Enforce project workflow` as the mandatory process check unless a reliable always-present aggregate check is introduced.
- No branch-protection settings were changed by this work. Their live configuration was not modified or independently verified.
- Workflow-file-only edits do not self-trigger the catalogue, link-audit or Blender integration workflows; those workflows retain `workflow_dispatch` for deliberate manual validation. The new frontend workflow is triggered by its own workflow file so its regression command is exercised when introduced or changed.

### Repository state and verification
- Inspected `main` at `65de262f732ce8ece8ced9ff03937c7f773e6ec7` and read the handbook, workflow checklist and all four affected workflow definitions before editing.
- Created backup branch `backup/before-ci-test-routing-2026-12-13` at that exact main commit.
- Implementation branch: `ci/path-scoped-test-routing-2026-12-13`.
- PR #50 baseline checks inspected: `Enforce project workflow` succeeded; `Validate catalogue data` succeeded; `Test model workspace` succeeded but performed unrelated Blender/Chromium integration for an About-page change; `Catalogue link audit` failed on third-party URL availability (HTTP 403 / TLS hostname failures). These are the observed reasons for narrowing triggers.
- Workflow YAML and trigger routing are updated in this branch. Fresh GitHub Actions execution is required after opening the PR; no local test runner or GitHub Actions dispatch was used in this implementation step.
- Rollback reference: `backup/before-ci-test-routing-2026-12-13` at `65de262f732ce8ece8ced9ff03937c7f773e6ec7`.


## AI-use disclosure PR refreshed after CI routing merge — 13 December 2026

- PR #51 (path-scoped CI test routing) passed its always-on `Enforce project workflow` check and its new `Frontend regression tests` workflow. Both jobs completed successfully on head commit `838f9592b2755894512523a661097bf403da745b`.
- PR #51 was squash-merged into `main` as `48868db362f83011f9355b197fef7ec473c02dd0`.
- PR #50 remains the AI-use disclosure change. Its original head was preserved at backup branch `backup/pr50-before-ci-refresh-2026-12-13`.
- Refreshed PR #50's implementation branch on top of the new `main`, retaining only its intended About-page copy, styling, cache key and regression test, and preserving the CI routing merge as the first parent.
- The About-page PR should now run the frontend regression workflow and the always-on project workflow check; Blender/Chromium, catalogue validation and external link audit are not expected for its changed paths.
- The separate BOGY Library diary was not edited or synchronized.
- Manual desktop/mobile browser verification and deployment verification remain outstanding until PR #50 is merged and the site is published.
