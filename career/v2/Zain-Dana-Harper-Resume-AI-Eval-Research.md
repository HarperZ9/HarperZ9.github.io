# Zain Dana Harper
**Independent Systems Engineer, Compiler Author & AI Evaluation Researcher (Sole Proprietor)**
Kent, WA (Seattle Metro, Hybrid / Remote Open) | zaindharper@gmail.com | https://harperz9.github.io | https://github.com/HarperZ9 | https://orcid.org/0009-0001-7175-5393

## Summary
Sole proprietor building deterministic compilers, local GPU verification models, and real-time rendering engines. After 11 years in Pacific Northwest production arboriculture and 13 years of self-taught programming, I build software where every claim ships with an offline replay check, planted failing controls, and public null results.

## Selected Engineering Systems (2024 to 2026)

**BuildLang v2.10.0 (Deterministic Systems, GPU Shader & WASM Compiler)** | `github.com/HarperZ9/buildlang`
- Authored a self-hosted compiler targeting x86-64 PE, WebAssembly (bit-exact fdlibm 5.3 math prelude and persistent module globals), C, HLSL, GLSL, WGSL, and Metal, with typed capability effects and an e-graph superoptimizer (`verify-cert`).
- Built Forma B-Rep CAD pipe compilation, BuildDB/BuildQL storage, and a pure BuildLang WebAssembly Studio Workbench; Benchmarks V4 confirms `20/20` bit-exact cross-runtime SHA-256 parity across native, Zero-C PE, WASM, and Python (`37.73x` speedup on `titan_1m`, `13.75x` on `indirect_draw_cull`).

**Flywheel v2.5.0 & Local Model Forge (7B, 14B & L4 Checkpoints)** | `github.com/HarperZ9/flywheel` | `huggingface.co/spaces/zaindanaharper/jfc3p-oracle-demo`
- Built a 34-package verification platform with a zero-Python BuildLang native Three-Plate oracle (`115/115` planted-defect recall, `0` false accepts vs `6.09%` single-plate review), cryptographic `engine-receipt/1` trails, and Articulate (`2,096` tests) prose checking.
- Trained **JFC3P-14B-Oracle v5** (`66/84` Arm C = `78.57%`, `+21.43 pp` over Base 14B `48/84`, `15/15` long-context zero drift, `21/24` trap resistance) and **JFC3P-7B-Oracle v1/v4** (lifted live `buildc` compile-test-repair from `16.67%` to `95.83%`, `+79.16 pp`, `p = 4e-6`; `63/84` on the sealed 84-item holdout).
- Trained 8 NVIDIA L4 checkpoints (`1.85M` total params) and CPU-only **HyperSym-SDM Pass 4** (`1.799 BPB` at `0 MB` VRAM vs `3.014 BPB` for a 3.28M-param Causal Transformer on RTX 4090): **Sovereign-SSA-v1** (`100.0%` multi-hop RULER recall vs `0.78%` baseline), **KleeneOracle-3V-v1** (`99.02%` accuracy, `0.0%` trap false accepts vs `63.58%` BCE), **Carve-DyLoMo** (`37.5%` FLOPs carved with higher Pearson `r` `0.8752` vs `0.8694`), and **Impasto-KubelkaMunk-v1** (`+13.97 dB` PSNR vs RGB).

**Superframe v2.4.0, RAW DX12 v7.8.1 & Elder ENB (1.01M+ Downloads)** | `github.com/HarperZ9/superframe`
- Built a pure BuildLang WebAssembly 3D Viewport Studio with UE6-style dirty-tracked GPU VBO caching, 5 shading modes (GGX PBR, Clay, Normals, Kubelka-Munk Impasto, Darkroom Halation), procedural Ruined Wall + Rebar, Forma B-Rep CAD import, LOD baking, and OBJ/STL IO.
- Authored **Elder ENB** for Skyrim SE (`1,011,193` total downloads, `181,597` unique downloads, `2,423` endorsements on Nexus Mods, verified 4 Dec 2026) and RAW DX12 v7.8.1 clean-room shader verification kernels.

**CMMNS v3.13.0 & Open Empirical Research** | `github.com/HarperZ9/cmmns` | `harperz9.github.io/findings/`
- Shipped a cross-browser MV3 web provenance and offline ML-DSA-87 archive verifier (`1,809` passing tests), maintain 168 public repositories (215 total), and published 30 empirical studies across 13 fields (13 Zenodo DOIs), including 12 explicit null results.

## Upstream Open-Source Contributions & Field Experience
- **41 Merged Pull Requests Across 34 External Repositories (2025 to 2026):** Deterministic tests and fixes merged in DeepEval (`#2822`), AgentFence (`#253`, `#261`, `#262`), Pydantic AI (`#6205`), Datasette (`#2815`, `#2861`), grimp (`#303`-`#305`), and Free Law Project (`#820`).
- **Arborist & Field Crew Lead, Legendary Tree (2015 to 2026):** 11 years executing high-hazard technical rigging, crew safety coordination, and client diagnostics across Western Washington.

## Technical Stack & Credentials
- **Languages & Targets:** BuildLang, C/C++23, Rust, HLSL/GLSL/WGSL/MSL, WebAssembly, WebGL2, DX12, Python, TypeScript, SQL.
- **Credentials:** Google DeepMind badges (`100/100`), 6 Qualys Specialist certs, Cisco Ethical Hacker (`100%`), 4 Microsoft Applied Skills, BlueDot AGI Strategy; High School Diploma (2013).
