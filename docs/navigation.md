# Source navigation

## Which device should I use?

- **Play in Ableton Live** with `outputs/standalone/WhiteKeys Live 12.amxd`. It embeds all five scripts. From a fresh checkout, follow the [standalone build instructions](../PROJECT-LAYOUT.md#commands) to generate it.
- **Develop or debug** with the root [WhiteKeys Live 12.amxd](../WhiteKeys%20Live%2012.amxd) or its development ZIP copy. Keep the five `whitekeys-*.js` files beside this device. Edit the [Max patch](../WhiteKeys%20Live%2012.maxpat) and follow the [rebuild steps](../PROJECT-LAYOUT.md#commands) before packaging.

## Where do I change and test a feature?

| Task | Implementation | Focused check |
| --- | --- | --- |
| MIDI mapping and held-note release | [whitekeys-midi.js](../whitekeys-midi.js) | `node test-midi.cjs` |
| Scale editing, source selection and saved state | [whitekeys-state.js](../whitekeys-state.js) | `node test-state.cjs`, `python3 test-persistence.py` |
| Native Host discovery, transport and automatic identity | [whitekeys-sharing.js](../whitekeys-sharing.js) | `node test-sharing-adapter.cjs`, `node test-auto-identity.cjs`, `node test-sharing-performance.cjs` |
| Live scale observation | [whitekeys-api.js](../whitekeys-api.js) | `node test-midi.cjs` (LiveAPI boundary simulation); native behavior needs Live acceptance |
| Play and Edit, octave tracking and highlights | [Keyboard](../whitekeys-keyboard.js) and [MIDI mapping](../whitekeys-midi.js) | `node test-midi.cjs`, `node test-ui.cjs` and [Live 13 Piano A acceptance](../KURULUM-VE-TEST.md#piano-a) |
| Model-to-MIDI sharing | [whitekeys-state.js](../whitekeys-state.js) | `node test-sharing.cjs` |
| Native panel controls and MIDI output | [Panel routing](../WhiteKeys%20Live%2012.maxpat) → [state](../whitekeys-state.js) → [MIDI](../whitekeys-midi.js) | `node test-ui.cjs` (simulated control changes) |
| Standalone packaging and embedded scripts | [Packager](../package-development.py) and [build instructions](../PROJECT-LAYOUT.md#commands) | `python3 test-packaging.py` |
| Device wiring and AMXD container | [editable patch](../WhiteKeys%20Live%2012.maxpat), [builder](../build-amxd.py), [packager](../package-development.py) | `python3 package-development.py --check`, `python3 test-packaging.py` |
| Navigation and domain documents | [navigation check](../check-navigation.py) | `python3 check-navigation.py`, `python3 test-navigation.py` |

[max-test-fixture.cjs](../max-test-fixture.cjs) simulates Max outlet messages and Audition timers. [sharing-test-fixture.cjs](../sharing-test-fixture.cjs) is the shared adapter/model/MIDI test harness. Keep tests beside source for relative fixtures. List each root `test-*.cjs` and `test-*.py` file in this table.

## Current contracts

- [Installation and Live checks](../KURULUM-VE-TEST.md).
- [Production sharing](production-sharing.md) and [automatic identity contract](specs/automatic-identity-resolution.md). The latter supersedes manual identity-selection requirements in older sharing specifications and reviews.
- [Domain authority and document layout](agents/domain.md). ADR 0008 supersedes the manual identity clauses of ADR 0006 and ADR 0007.

## Historical reports and experiments

Completed review and diagnosis reports are preserved at [commit 47c9da3](https://github.com/Cemvegas/whitekeys-live12/tree/47c9da34369166b919339b7c5516e2e8a0d0bb8d/docs), with a verified local snapshot in `archive/retired-reports-2026-10-12.zip`. Their old issue and acceptance statuses are historical; use the current contracts above and the acceptance form for current behavior and results.

Retired prototypes and diagnostic probes are preserved in Git history at [commit 5c0d581](https://github.com/Cemvegas/whitekeys-live12/tree/5c0d581cbd4335223278e2e1cefe6a6229e6b904/docs/diagnostic-probes), with a verified local snapshot in `archive/retired-experiments-2026-10-12.zip`. They are historical evidence, not production dependencies or regression checks. A fresh clone can retrieve them from that commit without a local archive. New experiments follow the project layout's `work/<issue>/` convention; preserve unresolved and uncommitted work.

Run [check.py](../check.py) before completion. CI runs the same command. Packaging and simulated adapter tests do not establish native Live acceptance.
