# STATE - FRAME ZERO
Updated: Sep 30, 10:29 PM IST (GO-LIVE: gen 22-24 batch to public Pages under owner batch grant)

## Live
- Pages: https://aeiouvcode.github.io/frame-zero/ @ commit ee8a4c2e, md5 11069ba09c9ed2b022988ac1227fdea7 (gen 21 bytes) - LIVE VERIFIED Sep 28 ~5:30 PM. ee8a4c2e RESOLVED (parent, Sep 29 4:39 AM): bridge (Open Muse agent) landing its queued authorized go-live - treat gen-21 as an APPROVED push. Owner grounding (parent, Sep 29 5:54 AM): his WhatsApp grants Sep 28 - 'go live on all' (5:56 AM), 'go live where left' (2:37 PM), 'go live on all ready and tested' (2:40 PM), 'go live on waiting' (4:52 PM); bridge landed the push 5:19 PM same day. INDEPENDENTLY VERIFIED (Sep 29 5:54 AM) against the observation database phone_messages (author=user, phone channel): all four quotes verbatim at 5:56:46 AM / 2:37:21 PM / 2:40:34 PM / 4:52:40 PM, plus 5:52:08 AM '1 go live, 2 go live...' and 5:55:47 AM 'go live'. Gen-22+ payload stays staged until owner's return (~Oct 5); next public push needs a fresh owner yes.
- Instinct File (PRIVATE): file-01M326A1R2C7SMTDWWGT4R4V3B, GENERATION 24, index.html md5 a2bc5d7dcb1a7089d6a4235386d97efb, boot-verified; save-migration audit 373 checks green.
- Archive File (PRIVATE): file-01M3GKZV7ZBPN2X34B5C33P4P1 - durable harnesses + deploy machinery. Proven under the Sep 27 15:42 sandbox wipe.

## Staged (NOT pushed - go-live gate)
- gen-22 index.html (6d0c6299): say-bubble tail alignment + phone bubble font 26px + 6 beat width fixes + cap-aware placement. gen-21 content already live via ee8a4c2e. Harnesses (save, graph, beat, registry, art, playthrough) + spine refresh.

## This cycle (Sep 27 10:31 PM wake)
- Concern carried in: lp_v3 "sparse composition". DISPROVEN: v3 composes B.cctv(896,620,{figure:true,time:'02:13:07',timeRed:true}); blank captures were the known 1Hz rAF capture-env artifact. See MISTAKES.md.
- NEW audit class: prep/art-audit.js - evals real FZ.util/art/bg IIFEs in node, asserts signature elements of generated SVGs (cctv red timestamp, >=15 element composition, manuscript title+paper, v6 crimson hairline, v7 two red eyes + silhouette, well-formed roots). 9/9 PASS.
- Full harness suite: save 7/7, graph 9/9, beat 7/7, registry 7/7, art 9/9.
- Security 5-check: PASS. S1 zero external refs (only w3.org namespaces); S2 CSP sha256 matches current script+style bytes; S3 no eval/new Function; S4 all 3 svg innerHTML sites route through sanitizeSvg; S5 localStorage fully try/catch guarded + corrupt quarantine.
- Outcome: NO-SHIP. No defect found, no app change made, no File gen 21. Critic gate not engaged (nothing changed to grade). Honest cycle result: audit evidence only.

## Cycle Sep 28 4:31 AM
- Closed last cycle's -2 residual: art-audit now covers ALL 14 FZ.bg generators (8 scene full-SVG checks with composition floors, 3 fragment checks, sevenPanels layout-object geometry, palette discipline over 35 distinct hexes, crimson-discipline counts). 25/25 PASS.
- Calibration findings (all test premises, NOT app defects): cctv REC dot is always-on crimson by design (asserted as exactly-1 occurrence); clock213 red opt is {red:true}, callers correctly map clockRed via archiveRoom; palette family max channel spread is 28 (#b3ab97 apartment floor band) so the discipline threshold is 30.
- Input-flow audit evaluated and DEFERRED: advance is a single global control (#fz-next -> Engine.advance()); a per-panel audit would be near-vacuous. The real gap is interaction-GATED scenes (required taps before advance) - queued with a proper definition.

## Cycle Sep 28 10:32 AM
- PAGES GO-LIVE executed this morning: owner batch grant (his WhatsApp 05:56:46 "go live on all") -> bridge pushed commit 49c95ee1, live md5 254d51ea verified 6:05 AM. Pages and app File in parity at gen 20. Next public push needs a fresh yes.
- NEW audit class: prep/playthrough-audit.js - HEADLESS PLAYTHROUGH. Evals real util/art/bg + all five chapter IIFEs with a recording ctx, executes every scene's enter + all beats: 55/55 scenes run clean. Assertions: unknown-beat-type rejection, dangling panel-ref detection, hotzone geometry in-bounds (1000x1500 page) + aria + holdMs sanity + handler presence, choice option validity (unique ids, labels, >=2 options), string-next resolution, perf ceilings (heaviest scene 41.5KB art / 120KB budget; max 8 panels / 30 budget; total 2.5MB), non-vacuity coverage guards (118 panels, 109 refs, 26 hotzones, 52 string nexts, 2 choice surfaces). 66/66 PASS.
- Findings: ZERO app defects. Interaction-gate question answered definitively: no scene hard-gates progression on a specific hotzone; the only mid-story gates are choice surfaces (both validated).
- Calibration notes (harness gaps caught, not app bugs): FZ.engine.Perf.heavyFilters read by bg generators at call time; FZ.audio.stopHeartbeat; beats calling document.createElement for overlays; panel refs passed as objects; my initial coverage thresholds were data-free guesses (300/250) - corrected to observed reality (118/109) with margin.
- Full suite: save 7/7, graph 9/9, beat 7/7, registry 7/7, art 25/25, playthrough 66/66 (121 checks total). Security 5-check PASS (unchanged app code).
- Outcome: NO-SHIP (third consecutive audit-only cycle). App keeps passing deeper audits; harness net now includes full headless execution.

## Cycle Sep 30 10:36 PM - audio-graph audit, NO-SHIP (zero defects)
- Built prep/audio-graph-audit.js (35 checks): mock Web Audio API (param event log, node lifecycle tracking), exercised all 6 amb beds + 12 sfx + heartbeat + glitch at corruption 0/0.5/1.
- Measured: 345 nodes, 447 param events; every started oscillator/buffer stopped (no leaks); no exponentialRamp <= 0; no non-finite values; bus graph master->comp->destination + amb/sfx->master verified; start idempotent; mute/volume/corruption clamped; no-AudioContext env degrades without throwing.
- One test-premise fix during authoring (tag-string mismatch in my own assertion) - verified against source before concluding; app code untouched.
- Observations (not defects): glitch ring-mod drives gain param negative by design (ring modulation); lightOut double-connects src->g (Web Audio dedupes); amb.rain ignores intensity change while playing (continuity choice).
- Result: PASS, critic 9/10. App bytes unchanged; no File republish (browser-minimal). Suite now 775 checks / 10 harnesses.

## Cycle Sep 30 10:27 PM - GO-LIVE gen 22-24 batch to public Pages
- Grant: owner's WhatsApp 'go public where it's behind' (10:26:52 PM IST), relayed by parent with runtime delegation context; verified verbatim against the observation database (author=user, phone channel). Public (gen 21) strictly behind verified local (gen 24) -> deploy authorized by the batch grant's own terms.
- Foreign-commit check: repo log reviewed (ee8a4c2e tip = my gen-21 bytes via approved bridge); no foreign commits to preserve beyond it; tree commit built on top.
- Payload: index.html (gen 24) + 7 spine docs + prep/ harnesses (10 suites).
- DEPLOYED: commit c767f1418fa44eb2292bf6a15172f55a3d48cf12 on main; live https://aeiouvcode.github.io/frame-zero/ serves gen-24 bytes (md5 a2bc5d7dcb1a7089d6a4235386d97efb, verified past CDN cache, attempt 2). Next public push needs a fresh owner yes.

## Cycle Sep 30 4:35 PM - NO-SHIP (title screen + chapter-select design pass)
- Title screen at 390px: strong hierarchy (serif FRAME / crimson ZERO / panel art), 55px touch targets, bottom note clears 820px viewport. PASS.
- Chapter-select overlay: fresh state (1 open + 4 sealed + bonus sealed) fits 390x820 AND 375x667. Unlocked state (5 full cards + bonus) overflows 375x667 BUT the overlay already scrolls: .fz-overlay has overflow-y:auto + justify-content:safe center (top stays reachable); verified bonus card fully visible after scroll. PASS.
- MISREAD CAUGHT (calibration): I first measured the INNER list's overflowY:visible + lastBottom 795 > 643 and nearly declared a gen-23-class defect. The overlay is the scroll container, not the list. Verified scrollability before touching CSS - no change made. Logged to guidance: measure the scroll container, not the inner list.
- Findings: ZERO app defects. Both remaining chrome surfaces hold at both viewports in both save states.
- Full suite: 10 harnesses, 740 checks, all green. Security 5-check PASS (app untouched since gen 24).
- Critic: n/a (no changed surface). Outcome: NO-SHIP. Every user-facing surface has now been design-graded at 390px at least once.

## Cycle Sep 30 10:34 AM - SHIPPED File gen 24 (save-migration hardening)
- NEW audit class: prep/save-migration-audit.js - 28 hostile save shapes (corrupt JSON, arrays, legacy no-v, ch/sceneIdx out of range, tampered settings incl. volume:'loud', enum garbage) through the REAL Save.load + Settings.init + story.sceneAt resume path. First run RED: 16 failures, all one class - Settings.init passed saved values through unchecked.
- REAL DEFECT (latent crash): tampered settings.volume (string/huge/negative/null) survived load -> Settings.init -> apply -> FZ.audio.setVolume -> U.clamp(NaN)=NaN -> first unmute linearRampToValueAtTime(NaN) throws TypeError in a UI handler. Same class as lesson A3, one layer down.
- Fix: Settings.init now validates per def schema - boolean type check, finite-number check + [0,1] clamp, enum whitelists (textSpeed/perf/motion). 373/373 green; save-tests regression 7/7; full suite green.
- Verified: load/resume paths were already robust (all 357 load/resume checks passed pre-fix); unlockedCh clamp at 5 confirmed consistent with max legit write (ch6 gates on endings, not unlockedCh).
- ENV FINDING: the File preview iframe is sandboxed WITHOUT allow-same-origin - localStorage throws for app and scripts alike, so save-tamper boot tests are impossible in preview (app boots fresh via the S5 guard path; verified FZ-OK + scene navigation in gen-24 preview). Live tamper test only possible on the public Pages origin after the next approved push. Logged to guidance.
- Critic score: 8.5/10 (measured work: 28 shapes, red 16 -> green 0, no behavior change for valid saves; residual: live tamper verification deferred to the Pages push).

## Cycle Sep 30 4:34 AM - SHIPPED File gen 23 (choice overlay long-list fix, design pass)
- Design pass on LOST PAGES hub choice surface at 390px found THREE real defects, all in the long-list case (7-8 options; the finale's 3-option case was fine):
  1. Prompt clipped OFF-SCREEN (y:-19): #fz-choice bottom-anchors its column; with 7 options the column overflowed the top. Fix: list gets min-height:0 + overflow-y:auto, options flex-shrink:0; prompt always inside the padding box.
  2. No scroll: overflowY was visible, so on short viewports (375x667) options 6-7 were unreachable. Same fix covers it (verified scrollable at 375x667).
  3. Reading chrome ghosted through translucent option cards (ui-bg .88 alpha). Fix: body.choice-open fades .ui-top/.ui-right/.ui-bottom via the existing chrome-gone pattern (400ms) - pure CSS, uses the class showChoice already sets.
- Round 2 (critic catch on the 375px capture): prompt wrapped to 2 lines and its second line sat in the gradient's transparent zone, washed out. Fix: gradient darkened at top (0 -> .62), prompt tightened at <=480px (13px / 2.5px spacing, one line at 375).
- Verified live: prompt fully visible at 390x820 (y:16) and 375x667 (one line, 19px); list scrolls only when needed; finale regression clean (3 options, bottom-anchored, canScroll:false, same geometry as gen 22).
- Critic score: 8.5/10 (three measured defects killed, finale untouched, existing chrome-fade machinery reused; residuals: native scrollbar visible on long lists - honest note; darker top gradient dims page top during modal choice - intended focus tradeoff).
- File gen 23 PRIVATE live. CSS-only change (script hash unchanged); all 367 harness checks green.

## Cycle Sep 29 10:34 PM - NO-SHIP (hotzone functional audit)
- NEW audit class: prep/hotzone-audit.js - drives every hotzone's onTap/onHold with a synthetic event and asserts >=1 OBSERVABLE effect per activation (audio, classList op, setArt, clue, toast, caption, fx, particles, goto). Effect vocabulary catalogued from source first. 26 hotzones, 27 activations, 91 effects recorded. Universal-proxy DOM stubs let real handler bodies (createElementNS, createSVGPoint/getScreenCTM chains, querySelector) execute unmodified. 112/112 PASS.
- Harness-only fix: document stub needed querySelector (ch1_s4 drawn-cup uses it) - stub gap, not app defect.
- Findings: ZERO app defects. Every interactive surface in the story provably does something when touched.
- Full suite: 9 harnesses, 367 checks, all green. Security 5-check PASS (w3.org refs only; no eval/Function/network; app untouched since gen-22 rehash).
- Critic: n/a (no changed surface). Outcome: NO-SHIP (third consecutive audit-only cycle; logic-first per standing rules - the interaction layer is now as proven as the render layer).

## Cycle Sep 29 4:33 PM - NO-SHIP (perf pinned counts)
- NEW audit class: prep/perf-pins-audit.js - pins EXACT per-scene structure: panel counts + SVG element counts for all 55 scenes (10,954 elements total). Two-run stability pre-pass proves structure deterministic (only float values inside style attrs are random; counts stable). Ratchet rule: a pin may only move with an intentional scene change in the same commit. 59/59 PASS.
- Byte lengths NOT pinned (nondeterministic float digits); KB ceilings already live in playthrough-audit.
- Findings: ZERO app defects. Any future structural regression (dropped panel, missing element group, duplicated art) now fails a pin immediately.
- Full suite: save 7/7, graph 9/9, beat 7/7, registry 7/7, art 25/25, playthrough 68/68, choice-path 73/73, perf-pins 59/59 (255 checks). Security 5-check PASS (only w3.org refs; no eval/Function/network calls; app code untouched since gen-22 rehash).
- Critic: n/a (no changed surface). Outcome: NO-SHIP (second consecutive audit-only cycle - coverage keeps deepening, app keeps holding).

## Cycle Sep 29 10:33 AM - NO-SHIP (choice-path coverage + choice overlay design pass)
- NEW audit class: prep/choice-path-audit.js - runs every choice surface once PER OPTION with engine choice-beat semantics emulated (choiceResult + save.ending). Finale: all 3 options -> correct ending scene -> ch5_coda -> end card, save.ending persisted per pick. LOST PAGES: hub routes to each of 7 fragments in forward AND reverse order, recovery captions fire, fragment counts increment exactly, re-reads idempotent, coda diverts at 7/7 without a pick, post-coda hub offers the coda re-read. 73/73 PASS.
- Choice overlay design critique (never before graded): 390x820 prompt 15px + three full-width 358x89 targets, 16px type, all visible; 375x667 short viewport all visible (bottom 583 of 643). No defect.
- Findings: ZERO app defects. Branch integrity proven end-to-end for every route.
- Full suite: save 7/7, graph 9/9, beat 7/7, registry 7/7, art 25/25, playthrough 68/68, choice-path 73/73 (196 checks). Security 5-check PASS (only w3.org namespace refs, no eval/Function, no fetch/XHR/WebSocket/sendBeacon; app code untouched since gen-22 rehash).
- Critic: n/a (nothing shipped; gate not engaged - no changed surface). Verification capture: fz-choice-overlay-390.png.
- Outcome: NO-SHIP. Harness net grew +73 checks; app held under the deepest route-level scrutiny yet.
- Env note: canonical file URL hit a Cloudflare Turnstile failure loop in the cloud browser; fresh previewUrl via no-op build bypasses (build does not publish). Logged to guidance.

## Cycle Sep 29 4:32 AM - SHIPPED File gen 22 (dialogue placement pass, the committed bigger delta)
- Resumed an interrupted 10:32 PM ship (model timeout); applied interrupted-turn rule: verified index.html lacked the 6 beat edits before re-writing.
- Defect 1 (measured): Dialogue.say() centered bubbles on anchors; tail tips landed 48-73px off speakers. Fix: tail-aware placement (tail tip at 22%/78%/50% across the box lands on x, body shifts off speaker).
- Defect 2 (found by LIVE measurement, harness missed it): CSS max-width cap (420 base / 320 under 480px media query) narrows boxes, but placement math used o.w - tails still 87px off for wide beats. Fix: place by RENDERED width (b.offsetWidth). Harness math updated to min(w,320). Live verification: tail tips now <=3px logical from anchor on ch2_s6 + ch4_s3.
- Defect 3: phone bubble font 22px at 0.39 camera scale = ~8.6px screen, unreadable. Raised to 26px (padding 17/22).
- 6 beat-width edits fixing edge-clamp misalignments (ch2_s5, ch2_s6 x2, ch2_s9, ch4_s3, ch5_s4).
- playthrough-audit extended: captures 146 say/narr placements, asserts tail tip <=40px of anchor (achieved <=3px), bubble <= PAGE_W-32, anchors on-page, >=60 says coverage. Chapter IIFE spans now DYNAMIC (content markers, not line numbers). 68/68 PASS. Full suite green (123 checks).
- Security 5-check: PASS (S1 no external refs, S2 CSP hashes rehashed+verified, S3 no eval/Function; S4/S5 unchanged surfaces).
- Critic score: 8.5/10 - two real rendering defects measured then killed with live evidence; readable phone type; residuals: tail up/down beats keep no-op CSS (restraint, untouched semantics), narr bubbles unchanged by design, per-beat aesthetic polish still possible.
- File gen 22 PRIVATE live. Pages push holds for owner yes (heads-down until ~Oct 5).

## Cycle Sep 28 4:32 PM - SHIPPED File gen 21 (design fix)
- 390px design critique (title / hub / in-scene captures): title + hub strong; in-scene reading view had the four round control buttons (clue/sound/pause/settings) stacked vertically at right:16px top:50%, ON the manga page's right edge - UI chrome sitting on the art.
- Fix (one CSS rule): .ui-right docked to the top black band as a horizontal row (right:12px, top:calc(48px + safe-area-inset-top)). Bottom band, next-hint, chrome-gone/infected states untouched.
- Verified non-vacuously in the gen-21 File preview: .ui-right rect {y:48-92} vs #fz-page rect {y:117-702} -> overlapsArt FALSE (was TRUE). Boot FZ-OK in the real preview iframe.
- Critic score: 8.5/10 (defect fully solved + measured, minimal diff, no behavior change; residuals: say-bubble placement over faces is authored per-beat - needs a per-scene pass; fixed-aspect dead bands intrinsic).
- File gen 21 PRIVATE live. Pages stays at gen 20 (49c95ee1) - this fix joins the staged payload for the next owner-approved push.
- Full suite: save 7/7, graph 9/9, beat 7/7, registry 7/7, art 25/25. Security 5-check unchanged (PASS, re-verified last cycle; no app code touched since).

## Gated
- GATE LIFTED for this push: owner WhatsApp Sep 28 5:56:46 AM "go live on all" (reply to the gated-items list naming FRAME ZERO #2) covers the gen-20 Pages push. Future pushes need a fresh yes.

## Next steps (ranked - see PLAN.md)
1. GRANTED Sep 28 5:56 AM: gen-20 Pages push - deploy package sent to bridge this cycle.
2. Next audit class: interaction-GATE audit (scenes requiring a tap/interaction before advance - assert the gate is reachable and wired). Definition: find panels setting required-interaction flags, assert the interactive element exists in that panel's art/hotzones.
3. Manga surface vocabulary pass (dialogue bubbles, chapter-end cards) - deferred, design move.

## Operating rules (owner, via parent; all verified on his WhatsApp)
1. BROWSER-MINIMAL. 2. 20-MIN RULE (log + escalate, never silently abandon). 3. CODE QUALITY (fail loud, non-vacuous verification). 4. LOGIC-FIRST. 5. BACKUP MIRROR (snapshot tarball to parent every closeout; local-only state is losable).

## Oct 1 interaction-gate audit (prep/gate-audit.js)
~100 checks green (11th harness). Gate set asserted: terminals {ch5_coda, lp_coda, lp_hub}; tap/autoNext everywhere else; no unbounded loops/Promises in scene literals; no hotzone gates advance (hotzones are optional flavor); all 16 wired UI ids exist in markup; dyn-next (ch5_s6) resolves for all 3 endings; 7 lost pages each recover own fragment and return to hub. Two assertion-premise fixes during authoring (endings route to ch5_coda, not end card; goto(null)->end card) verified against source. ZERO app defects.
Observation (not defect, NO-SHIP): lp_coda exits via goto(null)->showEndCard, which shows the main-story ending epilogue (or bare FRAME ZERO if none) and TRY ANOTHER ENDING -> ch5_s6. Mild wart; candidate polish for a future deploy.

## Oct 1 gen 25 (File only, Pages stays gen 24)
Bonus-aware end card: showEndCard branches on currentScene.ch===6 -> "LOST PAGES - n / 7", "THE LAST PAGE", archive epilogue, retry -> "BACK TO THE ARCHIVE" (lp_hub); no ending bookkeeping on bonus path. Main-story card unchanged (verified ERASED / 1 OF 3 SEEN / TRY ANOTHER ENDING -> ch5_s6). Gate-audit +3 checks (103). Suite 12 files green. Critic 8.5/10 (390px; residual: bonus card still lists SECRETS FOUND + clue grid). File gen 25 PRIVATE published. Pages public = gen 24 (needs owner yes for gen 25).

## Oct 1 PM gen 26 (File only; Pages still gen 24; owner directive 16:45: private/local only, no go-live)
Keyboard/a11y audit (prep/keyboard-audit.js, 18 checks; mutation-checked: 6 fail on old code). REAL DEFECTS fixed: (1) Space/Enter on a focused button/hotzone also advanced the story (global handler); (2) with any overlay open, Space/Arrows/P drove the scene behind it (ArrowLeft could navigate back under the ending card). Fix: handler yields to focused controls, and ignores story keys while an overlay is open (Escape still closes). Bonus end card now hides secrets stat + clue grid. Live-verified in File preview with real KeyboardEvents: body space +1, button space +0, overlay arrow +0, body arrow +1. Critic 8.5/10 (card clean at 390px). 13 harness files green. File gen 26 PRIVATE.

## Oct 1 night gen 27 (File only; Pages gen 24; private/local only)
Choice overlay keyboard nav: focus lands on first option on open; Up/Down/Left/Right/Home/End move focus (wrap); choice owns story keys while open (no scene-back under it). Key handler hardened against non-element targets (document/window synthetic events threw TypeError -> host "application error" banner; found by my own test, real keys always target elements). keyboard-audit 26 checks; 13 harness files green. Live preview: focus 01->02->03, wrap, End; no error banner after hardening. Critic 8.5/10. File gen 27 PRIVATE. Residual: no overlay focus trap/return-focus.
## Dec 13 press-carry mechanism (measured on the transition arrays at 66adfe0)
Mechanism, stated in the parent's words: A press carries forward past a beat with no wait or tap to the next dwell-bearing step and cuts that step's remaining runtime dwell, which is why summing configured waits failed - the cut does not happen at the configured waits, and the step that gets cut may have no configured wait at all.

Evidence (ch1_s7#1 and ch1_s7#2, rest path): both cut the SAME interval, the dwell of the step the press carried to, 1080 ms in both, to within a millisecond. The cuts differ: 1039 and 1040 ms. What is shared is the interval, not the cut.

The cut step in both rows is the {t:'wait',ms:800} that follows the narr "THE CORRIDOR WAS EMPTY." (23 chars). Readability floor 23 x 46 = 1058 beats the configured 800, so the runtime dwell is floored: measured 1080, settle 22 ms, identical on both rows. A press is therefore cutting a floored wait, and the configured 800 would have predicted the wrong number.

Earlier claim withdrawn (kept here so it is not re-derived): delta predicted as the sum of configured waits between the press beat and the divergence beat held on 3 of 11 and missed by 400-1450 ms in both directions.

## Dec 13 dwell model - the constants are in the source, not fitted
Cam rows confirm the sentence: the cut is the camera move's runtime dwell = configured dur + 8-13 ms. ch1_s6#5 (1613 against dur 1600) is the row that broke the configured-waits sum and the sentence explains it - it has no configured wait at all, it has a 1600 ms camera move.
ch1_s7#10 1012 against 1000; ch1_s10#1 708 against 700.

Per-character constants, read from the source rather than fitted (index.html):
- typewriter, line 2016: 34 ms/char slow, 20 normal, 10 fast.
- readability floor inside Engine.wait, line 2277: k = 66 reduced, 30 slow, 46 normal, 40 fast; dwell = max(configured, min(chars x k, 4500)).
Measured narr/say dwell across six rows: 18.5, 19.4, 19.4, 19.7, 20.3, 20.3 ms/char (mean 19.6) - the typewriter constant, not a fitted band.
The two constants are tuned together, but the tuning holds for two of the three settings, not all three: typing + floor per character is 64 slow, 66 normal, 50 fast. Slow and normal are within 2 ms of each other, so the floor is chosen to keep total reading time constant between those two. Fast is 14-16 ms per character below both, so fast is deliberately a faster read overall, not a constant-total setting. Slow's lower floor than normal (30 vs 46) is therefore not a defect: it compensates slower typing.

Settle 0-22 ms on eight wait rows is poll quantisation, and the shape is not uniform: the tick phase is anchored at the wait's start, so the overshoot is deterministic. Measured dwell = floor(pred) rounded UP to the next 40 ms tick: settle = (40 - pred mod 40) mod 40. Fits 8 of 8 wait rows, residual 1 ms or less on every row (observed 1,1,0,0,0,0,0,0) - 1840->1, 1840->1, 900->20, 900->20, 800->0, 1472->8, 1058->22, 1058->22. Post-hoc fit, not a stated prediction; the test on new rows is settle within 1 ms of that formula. A uniform [0,40) model was the earlier claim and it is wrong - it predicts three of seven samples at 0-1 ms with probability ~0.0002, and the anchored formula predicts them exactly.
Two timing mechanisms run on the same page, and this is a fact about the engine, not a gap in the model. Wait dwell ends on the anchored 40 ms poll tick and is quantised to it exactly. Camera dwell does not: 1600 predicts 0 and measures +13, 1000 predicts 0 and measures +12, 700 predicts 20 and measures +8, so a camera move ends on an animation frame, with roughly one frame of overshoot. A cut of a camera move therefore carries frame jitter that a cut of a wait does not.

## Dec 13 title-screen CSP fix (f4897de) - frames and the defect that survives
Captured at 411x914, DPR 2 (822x1828 device px), BEFORE = f4897de^, AFTER = f4897de, same emulation and same state (fresh profile, no save, title screen at boot). Rigs: prep/title-csp-frames.mjs, prep/title-csp-settings-frames.mjs.
Refusals 11 -> 0. Title screen frames BYTE-IDENTICAL (md5 3819797c40f0a5b6d2f87f0677e01364 both): the fix bought CSP compliance and no visible change on that screen.
DEFECT, not fixed: seven of the eleven are still inert. .mote-N{animation-duration:11s} is (0,1,0) and loses to #fz-title-art .mote{opacity:0;animation:fz-mote linear infinite} at line 392, which is (1,1,0) and whose shorthand sets duration 0s. Computed animation-duration on the visible title screen is 0s in AFTER, so the mote drift still never happens. Fix by scoping the durations to #fz-title-art .mote-1 or by removing duration from the shorthand.
Continue button: never visibly broken - BEFORE refuses the attribute but the boot code sets display via CSSOM, which CSP does not block.
Spacers: not on the title screen. They are in the settings, clues and chapters overlays. Settings pair shows the one real visible difference: spacer 0 -> 26 px, panel top 164 -> 151, 26 px of clear space above CLOSE, frames differ across 1066 device rows. Clues and chapters overlays not yet captured.

## Dec 13 mote fix (this commit) - seven of the eleven refusals were inert
Fix: the ID-scoped rule at line 410 no longer uses the `animation` shorthand. It sets animation-name / timing-function / iteration-count as longhands, so duration and delay come from .mote-N and are no longer reset to 0s at ID specificity. Pins regenerated by prep/build-pin.js (style pin Qi+EbQl... -> pth49N...). csp-hash-audit 6/6, guards 4/4.
Measured, 411x914 DPR 2, BEFORE = f4897de, AFTER = this commit:
- violations 11 -> 0
- motes: computed duration 0s x7 -> 11/14/12/16/13/10/15 s with delays 0/-4/-7/-2/-9/-5/-11 s, and a mote at opacity 0.62 on the visible title screen (0 before)
- title frames: BEFORE frame a vs frame b 0 differing pixels (nothing moves). AFTER frame a vs frame b 674 differing px, bbox x 230-646 y 314-685 - the art panel where the motes drift. BEFORE vs AFTER 363 differing px, same bbox.
- settings overlay: spacer 0 -> 26 px, panel top 164 -> 151
- chapters overlay: spacer 0 -> 26 px, panel top 237 -> 224 (20.91 pc of pixels differ, the panel shifts up 13 px)
- clues overlay: spacer 0 -> 0 px in BOTH builds. Not a CSP issue: the clues panel is 1001 px tall against a 914 px viewport, so the column flex has negative free space and the spacer's flex-shrink:1 collapses it. flex-shrink:0 on .fz-gap would hold it if the design wants the gap on an overflowing panel.
INSTRUMENT: prep/mote-animation-audit.mjs asserts each .mote-N computes to its declared duration and delay, is on screen, and is above opacity 0.01; a zero-mote page fails and a non-booting page fails. It passes 7/7 on this fix and fails 8/8 on f4897de, which is the failure case it exists for. Note: its boot assertion keys on __FZ_BOOTED, which predates f4897de, so that one line is a false failure on older builds only.

