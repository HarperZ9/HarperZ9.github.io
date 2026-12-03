# Workstation Principles & Owned Architecture (O-01 through O-42)

Compiled from the author's standing rulings and engineering convictions across BuildLang, Flywheel, Superframe (The Playground), CMMNS, and Low Water. Every flagship milestone cites at least two principles from this register so architectural choices remain accountable to stated human commitments.

## Mission and Convictions (O-01 to O-10)

- **O-01 Make checking cheaper at every level:** Lies are cheap to generate while checking remains expensive. Every tool in this stack carries offline-verifiable receipts so an independent reader can verify an output for less effort than producing it.
- **O-02 Isomorphism:** Carry a signal across representations with zero silent loss, keeping truth cheap to check across languages, compilers, shaders, and media.
- **O-03 Protect the commons:** Capture provenance at the source so it remains reinspectable, maintain structural independence between proposer and oracle, and favor reciprocity over extraction.
- **O-04 Properties over property:** Knowledge has no owner. Judge work by measured physical and mathematical properties, balancing structural elasticity with adaptive calibration to empirical feedback.
- **O-05 Just culture:** Honest error is learning, whereas concealment is the worst failure mode. Reporting "I do not know" or publishing a null finding is a first-class scientific result.
- **O-06 Non-extractive attention:** Earn attention through craft and respect the reader's finite hours. Use zero dark patterns, return people to their own time, and build calm, legible instruments rather than anxious feeds.
- **O-07 Environment attribution:** Behavior in models, people, and institutions alike is explained primarily by the surrounding environment, constraints, and incentives rather than mystified inner essence.
- **O-08 Humanist and systems-based empathy:** Environments shape outcomes and lived culture shapes what reads as trustworthy or clear.
- **O-09 Tools are philosophy:** Every tool states its mission, boundaries, and failure modes openly up front.
- **O-10 Owner rights:** Guarantee the right to repair, inspect, and audit weights and code. Everything stays local-first and moddable by the person who uses it.

## Competitive Intent (O-11 to O-14)

- **O-11 Surpass every baseline on a measured scoreboard:** Test against the strongest existing tools in every category with reproducible benchmarks and planted fault controls, assuming no lead is permanent.
- **O-12 Unify compilers, renderers, simulators, and world models:** Hold real-time graphics, physical simulation, audio DSP, and formal verification to the same deterministic standard.
- **O-13 Above and beyond:** Ship complete, self-contained architectures rather than minimum viable wrappers; treat every outer limit as a starting floor.
- **O-14 Structural reframing:** Solve bottlenecks by changing the underlying architecture (such as compiling capability effects at Ring 0 or proving zero-ULP shader parity) rather than only tuning surface parameters.

## Design Concepts (O-15 to O-29)

- **O-15 Fuzzy boundaries and the Estuary:** Tools meet like river and sea through continuous property buses rather than brittle mode switches, marbling state cleanly in code.
- **O-16 Periodic table of measured elements:** Represent materials, pigments, optics, and signals by measured physical properties with stable registry identifiers so blends follow real conservation laws.
- **O-17 Fluid software:** Separate genotype (compact generative specification) from phenotype (rendered surface) across transparent, weighted layers, perceptual metamers, and color temperature.
- **O-18 Dynamics first:** Grass, trees, tide, weather, and water move in world space from physical forces that a flat post-processing pass can never fake.
- **O-19 Clean-room synthesis:** Study works across eras and disciplines, extract their underlying mathematical and perceptual principles, and build original first-principles generators without piecewise copying.
- **O-20 Weighted creation and novelty diffusion:** Turn every studied technique into a parameterized generator that can be blended at continuous ratios.
- **O-21 Reverie space:** Preserve an unmeasured space for pure imagination where scoring stays off by default and crosses into formal verification only when the author chooses.
- **O-22 Cross-sensory translation:** Let any medium drive another: sound into picture, picture into sound, optical heightfields into watertight tactile reliefs.
- **O-23 The aperture:** Model every filter and attention boundary as an explicit aperture trading signal against noise in inspectable steps.
- **O-24 Five roles of an instrument:** Score every tool honestly across five distinct roles: channel, detector, predictor, memory, and expressive instrument.
- **O-25 Deterministic decomposition:** Break complex files, frames, audio stems, and binaries down into inspectable constituent parts from byte zero to end-of-file.
- **O-26 Physics first:** Derive visuals and motion from physical optics (Beer-Lambert transmittance, Cauchy dispersion, Kubelka-Munk pigment mixing), acoustics (Chladni eigenmodes, Schroeder reverberation), and Newton root-finding rather than arbitrary easing curves.
- **O-27 Perceptible for people and models alike:** Pair every visual instrument with plain-language descriptions that state what the underlying data actually does.
- **O-28 Relational clarity:** Make the causal relationship between mechanisms the visible subject of every diagram and rendering.
- **O-29 Source-anchored material taste:** Ground typography and layout in warm drafting paper, deep Pacific Northwest water, Beer-Lambert Schott glass overprints, grazing-angle relief, architectural registration marks, and unhurried editorial rhythm.

## Capabilities Owned Across the Five Flagships (O-30 to O-42)

- **O-30 BuildLang (`HarperZ9/buildlang`):** One self-hosted, zero-C compiler (`v2.1.0`) enforcing typed capability effect rows across x86-64, AArch64, RISC-V, WebAssembly, Ring -1 Verilog RTL, and five GPU shader targets (WGSL, HLSL, SPIR-V, MSL, GLSL), paired with certified e-graph superoptimization (`buildc verify-cert`) and Lean 4.36 (`--trust=0`) soundness proofs.
- **O-31 The Playground & Superframe (`HarperZ9/superframe`, `HarperZ9/raw`):** Unified creative engine spanning 40 bit-exact `0-ULP` BuildLang renderer modules, `RAW DX12 v7.2` real-time path-traced atmosphere and water, BuildStudio B-Rep CAD, Living Type, Jacquard Loom, and 18+ browser WebAssembly kernels.
- **O-32 Witnessed receipts and certificates (`EMET`, `verify-cert`):** Every render, benchmark, and migration checks shortcuts against an independent reference and emits an offline SHA-256 and RFC 6962 Merkle receipt stamped `MATCH`, `DRIFT`, or `UNVERIFIABLE`.
- **O-33 Flywheel (`HarperZ9/flywheel`):** Accountable agent and research verification harness uniting Crucible, Gather, Articulate, Index, Mneme, Plexus, Goldratt Theory-of-Constraints attention batching (`N132`), and Source-Material Design Anchor verification (`0` prior-reversion tolerance).
- **O-34 CMMNS (`HarperZ9/cmmns`):** Local-first provenance capture, RFC 6962 Merkle archiving, C2PA witnessing, deterministic prose hygiene, and agent-entourage sybil shielding.
- **O-35 Living stills and spatial keepsakes:** Stereo wigglegram disparity, 64-color OKLab median-cut codecs, and provenance-locked 3D Gaussian-splat keepsakes reconstructed from real photographs.
- **O-36 Physics DAW and audio rebirth:** Native CLAP and VST3 synthesis, 8x8 Hadamard FDN Estuary-Space acoustics, Goertzel sub-cent pitch tracking, and deterministic damaged-audio restoration with zero hallucinated spectral peaks.
- **O-37 Instrument-free display calibration (`HarperZ9/calibrate-pro`):** Perceptual display characterization, hardware DDC/CI control, ICC profiles, and 31-band metamer stress testing.
- **O-38 Checked formula kernels (`FORMULAS.tsv`):** 597 mathematical, optical, cryptographic, acoustic, and physical formulas implemented as deterministic kernels tested against known answers and planted fault controls.
- **O-39 Lived coastal and archival touchstones:** Grounded in Pacific Northwest sky, rain, and tide observations, historical scientific instruments (1462 brass astrolabes, 1540 Apianus volvelles), and moral-fiction worldbuilding (`Low Water`).
- **O-40 Deterministic execution dial (L0 to L3):** Models may propose candidates or drafts, while execution, compilation, memory sealing (`SealKV` 2-bit Viterbi trellis, `PocketRL` `16.5-bit` `ActGRA`), and verification run deterministically with reproducible hashes.
- **O-41 Cross-cultural and cross-disciplinary synthesis:** Marrying ideas across eras, languages, sciences, and artistic traditions, testing every combination empirically to keep what genuinely advances human capability and sharing the resulting tools openly.
- **O-42 Memories as consented, local keepsakes:** Turning lived photographs, rooms, and soundscapes into explorable spatial rooms where every detail remains private, local, and faithful to how it was lived.
