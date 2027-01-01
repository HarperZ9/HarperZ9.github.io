<picture>
  <img src="docs/media/ecosystem-showcase.png" alt="Panoramic native BuildLang v2.1.0 artwork uniting Kubelka-Munk impasto ocean currents, eroded Navajo sandstone radiosity, seven-wavelength Cauchy glass-water caustics, architectural catenary spans, and the 33-package 122-kernel constellation." width="100%">
</picture>

# HarperZ9.github.io

Public site and interactive showcase for the full Zain Dana Harper open-source ecosystem: compilers, bare-metal OS, rendering and multiphysics engines, frontier local and L4-trained verification models, knowledge commons, defensive assurance tools, and reproducible research.

```
git clone https://github.com/HarperZ9/HarperZ9.github.io.git
```

[![CI](https://github.com/HarperZ9/HarperZ9.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/HarperZ9/HarperZ9.github.io/actions/workflows/ci.yml)
[![license](https://img.shields.io/badge/license-all_rights_reserved-e6e1d6?style=flat-square&labelColor=1a1712)](https://github.com/HarperZ9/HarperZ9.github.io/blob/main/LICENSE)
![BuildLang v2.1.0](https://img.shields.io/badge/compiled_by-BuildLang_v2.1.0-e6e1d6?style=flat-square&labelColor=1a1712)

> Public workshop and interactive spatial showcase for **Zain Dana Harper**: compiled natively into 40 canonical pages by `site_compiler.bld` (`BuildLang v2.1.0`), with live zero-dependency BuildLang WebAssembly engines for Kubelka-Munk impasto paint, Cauchy glass-water caustics, Navajo sandstone multi-bounce GI, `BuildStudio-Pipe` 3D watertight manifold modeling, and `BuildMotion` perceptual spring curves.

HarperZ9.github.io brings the entire `33+`-package, `122`-kernel ecosystem together in one continuous field:
**BuildLang v2.11.2** (`buildc`, zero-C Stage-2 5-ISA compiler, Ring -1 Verilog RTL, Ring 0 `BuildOS`, `BuildDB`/`BuildQL`, `Debuild`, `BuildTeX`, WebAssembly + 5 GPU shader targets),
**Superframe v2.4.0 & RAW DX12 v7.8.1** (deterministic CPU/D3D12/Vulkan/WebGPU studio, 583/583 RAW DX12 checks, Wave 2 physical-model DAW, *Low Water*, `BuildColor`, `TypeEngine`, `N116` multiphysics estuary, and `BuildStudio-Pipe`),
**The Flywheel v2.5.0** (33 standalone verification packages including `Articulate v0.19.1`, `EMET`, `Gather v2.6.0`, `Crucible`, `Forum`, `Mneme`, `Canon`, `Plexus`, `Relay`, `Learn`, `Accountable-Surface`, Three-Plate Oracle `115/115` recall, and PUCT Merkle verification),
**The Commons (`CMMNS v3.15.0`)** (1,800/1,800 tests, 178K+ local corpus, `Daylight`, `Bulletin`, and signed capture receipts),
**Frontier Models & Research** (`Sovereign-SSA-16M` `N119`, `8/8` NVIDIA L4 GPU-trained checkpoints across `1.85M` verified params, `JFC3P-14B-Oracle v5`, `HyperSym-SDM`, `Quantum Stabilizer N113`, `Bio-Cybernetics N108`, `World-Distill N118`, `Twenty-Video Symphony N120`, `Corpus Code Amalgamation N122`, 30 reproducible findings including 12 honest nulls, 7 open datasets, and 13 DOI-indexed preprints),
and **Defensive Assurance** (`WARDEN`, `Phantom`, `Anti-Cheat Sentinel N100`, `Isomorph`, `Sofer`, `Aleph`, `Orca`).

## Deployment source

`HarperZ9/HarperZ9.github.io` is the canonical source and deployment repository for the website and publications funnel. GitHub Pages deploys `main` from `/`. `HarperZ9/HarperZ9` is a derivative GitHub profile index that links to verified live routes. `HarperZ9/telos-v2` is reference-only; code may be ported from it after verification, but it cannot overwrite or define the live site. All 40 HTML pages are compiled natively from `site-src/bld/` by `site_compiler.bld` (`BuildLang v2.1.0`), and interactive `v9` WebGL2/DOM applications are authored in pure `.bld` (`system/bld/v9_atmosphere_app.bld`, `system/bld/v9_buildstudio_app.bld`, `system/bld/v9_shader_ir.bld`) compiled via `buildc --target wasm` and `buildc --target glsl`.

## Try it

```powershell
git clone https://github.com/HarperZ9/HarperZ9.github.io.git
cd HarperZ9.github.io
npx serve -l 8765 .
```

Use a server that serves `.mjs` as JavaScript and `.wasm` as `application/wasm` (`npx serve` does).

## Ecosystem highlights

| Domain | Public repositories & tools | Current live scope |
| --- | --- | --- |
| **Compilers, OS & Hardware** | `HarperZ9/buildlang`, `BuildOS`, `BuildDB`, `Debuild`, `BuildSDK`, `BuildTeX`, `Merkle Build Bus` | `BuildLang v2.11.2` Stage-2 zero-C 5-ISA self-hosted compiler, Ring -1 Verilog RTL, 5 GPU shader targets, WebAssembly DOM/WebGL2 apps, and `122` certified omniverse kernels (`N116..N122`). |
| **Rendering, Optics, CAD & Audio** | `HarperZ9/superframe`, `HarperZ9/raw`, *Low Water*, `BuildStudio-Pipe`, `Wave 2 DAW`, `BuildColor`, `Calibrate Pro`, `Engine Revival` | `Superframe v2.4.0` + `RAW DX12 v7.8.1` (`583/583` checks), `v9` pure-BuildLang WASM Kubelka-Munk impasto, 7-band Cauchy glass-water caustics, Manning-eroded sandstone GI, watertight B-rep CAD + perceptual spring motion, and `N116` multiphysics. |
| **Verification & Knowledge Commons** | `HarperZ9/flywheel`, `HarperZ9/cmmns`, `Articulate`, `Gather`, `Crucible`, `Forum`, `Mneme`, `Canon`, `Plexus`, `Relay`, `Daylight` | `Flywheel v2.5.0` (`33` standalone packages, Three-Plate `115/115` recall, `34.99x` Merkle trace compression) + `CMMNS v3.15.0` (`1,800/1,800` tests, `178K+` corpus, Web Crypto receipts). |
| **Frontier Models & Scientific Computing** | `Sovereign-SSA-16M`, `JFC3P-14B-Oracle v5`, `HyperSym-SDM`, `DyLoMo-LayerFlow`, `ArcTactician`, `KleeneOracle-3V`, `BuildCost-HilbNet`, `BuildStudio-PipeCoder`, `Impasto-NeuralBrush`, `Carve-CellPerturb` | `8/8` NVIDIA L4 GPU checkpoints (`1,845,448` params, `7.46 MB`), `16M`-token `100%` 3-hop RULER recall, `31,688x` zero-token corpus distillation (`N118`), `458`-repo/`395`-paper (`20.32M` LOC) AST amalgamation (`N122`), 30 findings (12 nulls), 7 datasets, 13 DOIs. |
| **Defensive Security & Assurance** | `WARDEN`, `Phantom`, `Anti-Cheat Sentinel`, `Isomorph`, `Sofer`, `Aleph`, `Array`, `Seed`, `Orca` | `59`-module C++ anti-cheat (`3,065` tests), `83.8M` ticks/s deterministic telemetry, ML-KEM lattice proofs (`N86`), and RFC 9421 provenance signing. |

## Local verification

```powershell
python -m pytest tests -q
node --test tests/v9-masterpiece.test.mjs
node --test "system/**/*.test.mjs"
node tests/linkcheck.mjs
```

## Licence

Written works: CC BY 4.0. The site's code, design and art: all rights reserved. Reusable engines (`raw-native`, `superstack`, `reconcile`, `studio-libs`) keep their FSL-1.1-MIT or repository licences as recorded in [`LICENSE`](LICENSE).

---

Built by **[Zain Dana Harper](https://harperz9.github.io)** in Seattle: evidence-first tools that leave a re-checkable artifact behind.
