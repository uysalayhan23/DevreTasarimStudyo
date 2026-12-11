# ANA Energy38 R60 — final targeted acceptance

- Immutable base: 8b552c4ee468040de6b56f65c3b7d50dcf5c1436
- Repair commit: 624b7033d22c43f2f49884bd067e8371685f4781
- QA commit: 36f72542d3668b281d052e17b6dc3493fbfecf82
- Windows run: 48877801238; job: 150311032362; SUCCESS.
- Evidence artifact: 16569619340; 978580 bytes; SHA256 227ca64f28fc5642472c884abe48abc93acfedb8404b92087c60a2726abe0716; locally verified digest and 11/11 CRC.
- Evidence URL: https://github.com/uysalayhan23/DevreTasarimStudyo/actions/runs/48877801238/artifacts/16569619340
- Product delivered separately: DTS-ANA-R60-Nihai-Urun.zip; 87847110 bytes; SHA256 44a7a02f118d7372022e5074fd7eaeaad36425b554c9e3b716f459208ebc0a94; 794 files. Byte-identical copy of accepted repair archive.
- Local product's three repaired file SHA256 values independently matched Windows exact-source-proof.json (3/3).

## Acceptance
- Normal BASLAT: PASS, CMD exit 0, actual Edge HWND 66092, PID 1320.
- Native open: PASS, Win32 HWND 262754, actual project import.
- Native save: PASS, actual Edge permission button "Save changes", disk value 0.321 and changed file hash.
- Saved fixture SHA256: 51c90759eaf035b60dd53b89f5dea9908f28d2a24821e2282bf2cc198737e219, locally matched.
- Previous seven Edge gates retained, not rerun on final repaired archive.
- Combined defined acceptance: 10/10. No JavaScript errors or external network requests in latest run.
- Caveat: save diagnostics captured while UI was still busy, after disk value changed; subsequent button reset was not independently asserted. Not a claim of exhaustive validation.
- No new Actions required for closure; 5/10 authorized runs used.
- Product sources remain isolated under qa/ana-r60-remote/r60-source-repair; no shared runtime files overwritten. This report records acceptance, not a new application release or R61.
