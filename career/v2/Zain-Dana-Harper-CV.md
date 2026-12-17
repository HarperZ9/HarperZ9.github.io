# Zain Dana Harper, Curriculum Vitae
**Independent Systems Engineer, Compiler Author & AI Evaluation Researcher (Sole Proprietor)**
Kent, WA | zaindharper@gmail.com | https://harperz9.github.io | https://github.com/HarperZ9 | https://orcid.org/0009-0001-7175-5393

## Profile
Sole proprietor building deterministic compilers, verifiable local AI models, rendering engines, and archival provenance tools. Eleven years in Pacific Northwest production arboriculture; thirteen years of hands-on software engineering. Every published benchmark pairs an offline replay script with planted negative controls and public null disclosures.

## Flagship Platforms & Open Releases (2024 to 2026)

### 1. BuildLang v2.9.0 / v2.10.0 (`github.com/HarperZ9/buildlang`, `AGPL-3.0-only`)
- Self-hosted deterministic compiler (`2,023` commits) with typed capability effects, linear ownership, e-graph superoptimizer (`verify-cert`), and 7 codegen targets: native x86-64 PE, WebAssembly (bit-exact `fdlibm 5.3` math prelude, persistent module globals, `static mut Vec` start-section init), C, HLSL, GLSL, WGSL, and Metal.
- Integrated suite: Forma headless B-Rep CAD pipe engine (`buildc forma`), BuildDB/BuildQL storage (`qdb.exe`), BuildTeX, and Zero-Node PE64 Studio Workbench.
- **Benchmarks V4 (verified parity):** `20/20` workloads bit-exact across native `-O 3`, Zero-C PE, Node WASM, and Python 3.12 (`57/57` monotonic quantile cells; `37.73x` speedup on `titan_1m`, `13.75x` on `indirect_draw_cull`, `10.98x` on `sha256`).

### 2. Flywheel v2.3.0 (`github.com/HarperZ9/flywheel`, `FSL-1.1-MIT`)
- 34-package local verification, routing, and provenance platform featuring `BuildAegis N139`, a zero-Python BuildLang native CLI (`flywheel-native.exe`), and a pure BuildLang desktop & WebAssembly Unified Cockpit (`34/34` packages wired, `0` siloed modules).
- **Three-Plate Verification Oracle:** `115/115` (`100%`) planted-defect recall with `0` false accepts vs `6.09%` single-plate review; hash-chained `engine-receipt/1` ledger and `34.99x` RFC 6962 Merkle trace compression.
- **Articulate v0.19.1 (`2,096` tests):** Deterministic local prose linter and CI gate enforcing register-adaptive technical writing standards.

### 3. Local Frontier Model Forge (`harperz9.github.io/models.html`, Hugging Face: `zaindanaharper/jfc3p-oracle-demo`)
- **JFC3P-14B-Oracle v5:** `66/84` Arm C (`78.57%`, `+21.43 pp` over Base 14B `48/84`), `15/15` long-context zero drift, `21/24` trap resistance, `6/6` A1..A6 pass.
- **JFC3P-7B-Oracle v1 through v4:** Lifted live `buildc` compile-test-repair from `16.67%` to `95.83%` (`+79.16 pp`, Fisher exact `p = 4e-6`); `v4` reached `63/84` (`75.0%`) with 31 live tool calls and `15/15` longppl (`v3` froze Q/K/V/O attention heads following full-layer LoRA ablation in `v2`, `40/84`).
- **Published Hugging Face Models & Upstream Adoption:** `credential-line-32m` v2 (adopted upstream in `redacter` v0.23.0 for local credential-line detection) and `qwen3.5-4b-mmbu-track3`.
- **8 NVIDIA L4 GPU Checkpoints (`1,845,448` params, `7.46 MB` verified weights):**
  - `Sovereign-SSA-v1` (`460,800` params): `100.0%` multi-hop RULER recall vs `0.78%` baseline; `6.735 ms` Merkle prefix hit.
  - `KleeneOracle-3V-v1` (`46,404` params): `99.02%` three-valued epistemic accuracy, `0.0137` ECE, `0.0%` trap false-accept rate vs `63.58%` BCE baseline.
  - `Carve-DyLoMo-CellPerturb-v1` (`665,608` params): `37.5%` FLOPs carved while improving held-out single-cell perturbation Pearson `r` (`0.8752` vs `0.8694`).
  - `DyLoMo-LayerFlow-v1` (`194,549` params): 4-step RGBA+Z flow matching reaching `14.91 dB` vs `13.41 dB` 32-step DDPM at `7.06x` speedup.
  - `Impasto-KubelkaMunk-v1` (`194,491` params): `+13.97 dB` PSNR (`36.03` vs `22.06 dB` naive RGB) and `4.66x` lower spectral Delta-E (`1.62` vs `7.556`).
  - `BuildStudio-PipeCoder-v1` (`201,632` params): `100.0%` BuildPipe manifold validity, `36.0x` lower parameter MSE, `4.57x` token reduction.
  - `ArcTactician-MCTS-v1` (`70,794` params): `98.5%` 400-match win rate on L4; `0.50 us` native BuildLang kernel.
  - `BuildCost-HilbNet-v1` (`11,170` params): `2.68x` smaller with `3.0x` higher R2/KB (`R2 = 96.44%` in `200 ns` natively).
- **HyperSym-SDM Pass 4 (N104) & JFC3P-Titan-1M v2:** CPU-only hyperdimensional Kanerva SDM (`1.799 BPB` at `0 MB` VRAM vs `3.014 BPB` for RTX 4090 3.28M-param Causal Transformer) and `194.59 M loops/s` symplectic recurrence (`2,893.98x` lower energy drift than explicit Euler).

### 4. Superframe 2.2, RAW DX12 v7.8.0 & Elder ENB (`github.com/HarperZ9/superframe`)
- **Superframe Studio Viewport (BuildLang WASM):** UE6-style dirty-tracked GPU VBO caching, 5 real-time WebGL2 shading modes (GGX PBR, Clay Matcap, World Normals, Kubelka-Munk Impasto, Darkroom Halation), procedural Ruined Wall + Rebar, Penrose Quasicrystal, Phyllotaxis Spire, Silicon Interposer, Forma B-Rep CAD pipe compilation, LOD baking, OBJ/STL IO, and `window.superframeAPI`.
- **RAW DX12 v7.8.0:** 45 native BuildLang rendering kernels with clean-room shader disjointness, Filmic tonemap monotonicity, and Kasten-Young airmass verification gates.
- **Elder ENB (Skyrim SE, 2024 to 2026):** `1,011,193` total downloads, `181,597` unique downloads, `2,423` endorsements, `148,897` views (Nexus Mods `#117327`, verified 4 Dec 2026).

### 5. The Commons v3.15.0, Phantom v2.0.0, Forum, Canon & Open Empirical Studies (`github.com/HarperZ9/thecommons`)
- **The Commons v3.15.0 & Phantom v2.0.0:** Cross-browser MV3 archival, offline ML-DSA-87 provenance verifier (`1,809` passing tests, `91.0%` pooled precision across 4 corpora), and air-gapped verification/query tooling (superseding archived `cmmns`).
- **Forum & Canon:** Local-first structured discussion, specification, and canonical reference tooling.
- 30 empirical studies published across 13 domains (`13` Zenodo DOIs, `12` explicit null results), 168 public repositories (`215` total), and 7 open datasets (`DS-01` through `DS-07`).

## External Open-Source Contributions
41 merged pull requests across 34 upstream repositories (2025 to 2026), including DeepEval (`#2822`), AgentFence (`#253`, `#261`, `#262`), Pydantic AI (`#6205`), Datasette (`#2815`, `#2861`), grimp (`#303`-`#305`), and Free Law Project (`#820`).

## Field Leadership & Education
- **Arborist & Crew Lead, Legendary Tree (2015 to 2026):** 11 years of technical tree rigging, hazard diagnostics, crew safety coordination, and client communication across Western Washington.
- **Education & Certifications:** High School Diploma (2013); Google DeepMind badges (`100/100`), 6 Qualys Specialist certifications, Cisco Ethical Hacker (`100%`), 4 Microsoft Applied Skills, BlueDot AGI Strategy.
