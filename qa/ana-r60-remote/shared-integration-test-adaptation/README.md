# R60 targeted integration test adaptation — candidate, not published runtime

Source of failures: Actions 48880569321, job 150320712063, artifact 16572976512.
Artifact SHA256: 812f1824909054f0004c511de90f7f132b277c69c4787600ecec36f7e48ad2d5 (19 ZIP entries, CRC verified).

Full previous baseline: 7495 tests, 7401 PASS, 93 FAIL, 1 SKIP.
Exact three-file overlay: 7495 tests, 7379 PASS, 115 FAIL, 1 SKIP.
22 new failures: 19 incomplete DOM button test fixtures; 3 old launcher expectations.
No new product runtime change is introduced here. Preserve all three Windows-accepted blobs.

Five original test files matched their Git blob IDs, then ran against the accepted physical R60 ZIP using local Node v22.16.0.
RED: 32 tests, 9 PASS, 22 FAIL, 1 SKIP.
GREEN: 32 tests, 31 PASS, 0 FAIL, 1 SKIP (Windows-specific CMD case).
The adapted fixtures retain old save/dirty/cancel/race assertions and additionally verify progress, busy attributes, cleanup, title restoration and bounded launcher verification. No prior assertion about actual data ownership or confirmed save is removed.
The static launcher checks do not constitute a new real Windows native acceptance. Existing normal-launch/physical-save acceptance refers to the previously tested isolated R60 artifact.

Local evidence package DTS-ANA-R60-Entegrasyon-Test-Onarimi.zip: 28621 bytes; SHA256 fc43014d5b31c7cbfc299bd6eca8d25647e56c6c9830c2b57e03a8bd61354d16; 15 CRC entries, 14 manifest hashes independently verified.

## Safe replay
The five files under this directory's tests/ are a candidate overlay only. Do not run directly at this QA path. In a separate exact live source checkout first check every live original test Git blob below and the three unchanged original runtime blobs; copy the accepted three runtime blobs from qa/ana-r60-remote/r60-source-repair, and copy these five test files to the canonical tests/ paths. Compare against the previous and current full baseline; full combined regression, check, lesson gate, package, and actual combined Windows/Edge integration remain OPEN. No shared main test/runtime path has changed in this commit. No new Actions under the latest locked product integration protocol.

| Test | Original blob | Adapted blob |
|---|---|---|
| dts-expanded-sheet-launcher-regression.test.cjs | c19510a5c0c5fce2da53d2eadba99379de83c4da | 24a67a6d46a1a70dc3bfbe3dc161d69075089556 |
| dts-p0-04-download-confirmation.test.cjs | 4c469579c5ee27a7e4e339c53c573640c2e27db4 | 310b36aae3d177199077173d545b9a970a3acfd1 |
| dts-p0-04-windows-launcher-special-path.test.cjs | 600c09145af89024fe995096b4401470ebca4c73 | 9f1da27bb60195a2c8a64107727e054b8770591f |
| dts-p1-15-stale-disk-save-guard.test.cjs | a2002a4c2ccbca28794fc526db4fd826962fe964 | 6da2ba2b3ff83dfc4abdc5aace0c984007cd4c37 |
| windows-launcher-v11920.test.cjs | 3660dc41c6ee0dc55610c14580623c9e903678da | da3c1317e0addb3ce4f62a94e3c125476273ec33 |
