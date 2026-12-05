# Zain Dana Harper
Kent, WA | zaindharper@gmail.com | https://harperz9.github.io | https://github.com/HarperZ9

December 4, 2026

Hiring Team,

I am applying for roles in AI evaluation, compiler engineering, verification infrastructure, and real-time rendering systems. I work as an independent sole proprietor in Kent, Washington after eleven years in Pacific Northwest production arboriculture and thirteen years of self-taught programming. Every system I build is local-first, open to offline audit, and tested against planted failing controls.

My core work connects two open platforms. BuildLang v2.10.0 is a self-hosted deterministic compiler targeting native x86-64, WebAssembly (with a bit-exact fdlibm math prelude and persistent globals), C, and five GPU shader backends. Flywheel v2.5.0 is a 34-package verification platform with a pure BuildLang Three-Plate oracle (`115/115` planted-defect recall, `0` false accepts against `6.09%` for single-plate review) and cryptographic `engine-receipt/1` trails.

On local hardware, I trained and evaluated both language models and compact specialist architectures under head-to-head parity rules:
- **JFC3P-14B-Oracle v5** reached `66/84` (`78.57%`) on the sealed 84-item Arm C holdout (`+21.43 pp` over Base 14B at `48/84`, `15/15` long-context zero drift, `21/24` trap resistance; live at `huggingface.co/spaces/zaindanaharper/jfc3p-oracle-demo`).
- **JFC3P-7B-Oracle v1 and v4** lifted live `buildc` compile-test-repair from `16.67%` to `95.83%` (`+79.16 pp`, `p = 4e-6`) and scored `63/84` (`75.0%`) on the sealed holdout. When an intermediate `v2` checkpoint regressed under full-layer LoRA (`40/84`), the external oracle caught it and I published the failure on the public ledger before freezing attention heads for `v3`.
- **Eight NVIDIA L4 checkpoints and HyperSym-SDM Pass 4** demonstrated parity wins on targeted tasks: `Sovereign-SSA-v1` hit `100.0%` multi-hop RULER recall vs `0.78%` baseline, `KleeneOracle-3V-v1` hit `99.02%` epistemic accuracy with `0.0%` trap false accepts vs `63.58%` BCE, and CPU-only `HyperSym-SDM` hit `1.799 BPB` at `0 MB` VRAM against `3.014 BPB` for a 3.28M-parameter RTX 4090 Causal Transformer.

On the graphics side, I authored **Elder ENB** (`1,011,193` total downloads and `181,597` unique downloads on Nexus Mods) and built **Superframe v2.4.0**, whose pure BuildLang WebAssembly 3D Viewport runs UE6-style dirty-tracked GPU caching, five shading modes, Forma B-Rep CAD compilation, and LOD baking. I have also contributed 41 merged pull requests across 34 external repositories, including DeepEval, Pydantic AI, AgentFence, and Datasette.

I bring field-tested operational discipline, direct written communication, and inspectable code. I would welcome the chance to walk through any repository, benchmark replay script, or live demo with your team.

Sincerely,

Zain Dana Harper
Sole Proprietor | Kent, WA
https://harperz9.github.io
