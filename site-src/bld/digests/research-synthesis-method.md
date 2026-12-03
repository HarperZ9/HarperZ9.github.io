# Research Synthesis Method & Cross-Project Isomorphisms

Adopted across the workstation for empirical research, literature synthesis, and cross-domain engineering. The seven-step spine adapts Lilian Weng's account of building deep technical syntheses (`lilianweng.github.io`), hardened with binding verification rules that separate primary evidence from inference and require every gap-filling derivation to state its cheapest falsifiable test.

## The Seven-Step Synthesis Spine

1. **Anchor on one clear research direction and decision.** State the guiding question in one sentence before reading, together with the concrete architectural decision or build the synthesis will inform. If no engineering or scientific decision could change regardless of what is found, reconsider the scope.
2. **Read primary sources widely, including contrary results.** Seek out results that cut against the expected narrative. Record inaccessible sources honestly as explicit coverage gaps rather than filling them from memory, and log the date each primary source was inspected.
3. **Classify into an explicit working taxonomy before drafting prose.** Group mechanisms into a structured table or graph. A single source may inhabit multiple categories, and when strong evidence refuses to fit the taxonomy, revise the taxonomy rather than forcing the source.
4. **Extract the shared mathematical or mechanistic spine.** Identify the conserved equation, invariant, or control loop underlying disparate papers (for example, Newton steps on a zero set, Viterbi trellis quantization, or capability-row containment). Note which studies fit poorly; anomalies often mark where new discoveries hide.
5. **Reorganize around the unified mechanism rather than paper-by-paper summaries.** Write around the structural spine while keeping citations and hashes tight enough that a reader can trace every claim straight back to its primary source.
6. **Label every gap-filling derivation and give its cheapest test.** Whenever reasoning bridges two studies in a new way, mark the bridge explicitly as *inferred* or *proposed*, keep it distinct from established source results, and pair it with a concrete falsification test and planted negative control.
7. **Lead with the decision, state limits beside claims, and publish honest nulls.** Present the argument progressively from core result to mechanism, place boundary conditions directly beside each headline number, and give null or refuted hypotheses their own permanent section.

---

## Cross-Project Synthesis Architecture

Every connection across the five flagship platforms begins as a testable isomorphism and graduates to proven status only when **one shared, tested kernel** serves multiple domains without duplication:

| Isomorphism | Shared Mathematical Spine | Unified Implementation | Verification Gate |
|---|---|---|---|
| **Material Bus & Multi-Medium Synthesis** | Twelve measured physical properties (`relief`, `lamp`, `grain`, `order`, `sheen`, `flow`, `tension`, `cadence`, `pitch`, `resonance`, `decay`, `transient`) drive visuals, type, CAD, and audio simultaneously | Superframe element registry & Estuary property bus | Deterministic `fnv1a64` state receipt across paint, Living Type, Jacquard WIF, and 4-lane DAW |
| **Coarse-to-Fine Level Gating** | Verify cheap low-dimensional invariants before spending compute on dense refinement; preserve transport across mesh scales | `BuildLang` spec-first MIR passes, `HilbNet` Givens parallel transport (`M=8` to `32` at `0 bp` drift), and progressive path-tracing plates | `buildc verify-cert` + `0-ULP` CPU/GPU parity |
| **Typed Ports & Minimal Converter Chains** | Every generator exposes typed ports; media translation searches the shortest loss-bounded path in a typed category (identical to modular synth patching and compiler IR lowering) | `Superframe` node graph + `BuildLang` 12-target lowering | Per-node instance seeding (`tests/graph.test.mjs`) + similarity & contrast floor gates |
| **Grazing Optics & Perceptual Verifiers** | Physical light transport (`Beer-Lambert` spectral absorption `exp(-sigma * d)` and foreshortened baffle geometry `cos(theta)`) governs both rendered art and UI layout auditing | `v11` `<Kei>` plinth + `SourceMaterialDesignAnchor` (`attention_design_anchor_n132.wasm`) | `0` prior-reversion hits (`emd_q10 = 0`), `8/8` planted neon/strip controls rejected (`-1321..-1328`) |
| **Subspace & Trellis Compression Without Drift** | Structured Viterbi trellis cosets and 2-pass MGS QR subspaces preserve `>99%` signal energy where naive scalar rounding collapses | `SealKV` 2-bit trellis KV (`7.31x`, `18.29 dB` SNR) + `PocketRL` `16.5-bit` carry-save `ActGRA` (`84.25%` memory cut) | Machine-checked `Lean 4.36 --trust=0` (`SealKVPocketRLSoundness.lean`) + native/WASM SHA-256 parity |
| **Prebunking Mechanics & Rhetoric Linting** | Manipulation techniques lose force once a reader or player practices recognizing their structural move | Shared rhetoric taxonomy across `CMMNS`, `Articulate`, and `Low Water` encounter design | Blinded positive and plain-prose negative controls |

## Safeguards on the Dual Edge

Every synthesis tool carries a dual edge: a cross-medium generator can illuminate real physical structure or flood a channel with derivative noise; a verifier can witness byte integrity or be misused as an unaccountable gatekeeper. Three structural safeguards bind every release:

1. **Witness, never ruler:** Verifiers output `MATCH`, `DRIFT`, or `UNVERIFIABLE` receipts on bytes and invariants while human beings retain authority and accountability (`A Witness Should Not Become a Ruler`).
2. **Source descriptors over lifted copies:** External inspirations enter only as measured optical, geometric, or mathematical laws, checked against clean-room similarity gates.
3. **Real text and offline replay:** Every typographic or WebGL/WASM visual surface preserves accessible DOM text, reduced-motion still legibility, and zero-network browser execution.
