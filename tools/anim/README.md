# tools/anim - cutout animation engine (HTML + SVG + Playwright)

Deterministic: `window.renderFrame(t)` redraws the whole scene for time `t` (no requestAnimationFrame, no wall clock).
`render.js` opens `index.html` (1080x1920), loads a timeline JSON, screenshots every frame (4 parallel pages) and encodes with ffmpeg.

    node tools/anim/render.js --timeline tl.json --out out.mp4 [--audio mix.wav] [--scale 1] [--workers 4] [--crf 20] [--keep-frames --dump-dir DIR]
    node tools/anim/render.js --timeline tl.json --dump 1.5,4,7.2 --dump-dir DIR --scale 0.5   # only those frames (PNG) for quick checks
    python3 tools/anim/sheet.py DIR sheet.jpg 6                                                  # contact sheet of a frame dir

Speed (4 cores, scale 1, JPEG q93): ~90 ms/frame wall => 100 s episode (3000 f) ~ 4.5-5 min + ~1 min encode. `--scale 0.5` ~70 ms/frame.
Reference timeline (official format, docs/07): `tools/anim/demo/sakuga_demo.js` -> `sakuga_demo.json` -> `demo/sakuga-demo.mp4` (26 s, silent).

**Rules (docs/07):** every official episode is rendered with this engine. No still images / Ken Burns, no HP bars, no ROUND cards. Monster always screen-LEFT, guardian screen-RIGHT (`sides`, `--check` must print `180-RULE OK`).

## Files
**Rule tools:** `episode_kit.js` (Node: `opening(tl,cfg)` builds hook text + rewind glitch + 3 split-roll instances (dive L / emerge+dive R / emerge+VS) + intro title plates + ≤0.75 s pillars + VS/CTA and returns `cuts` for `captions_dyn.py --cut`; `kidFlee()` own shot of the kid running off-frame; `hideDuring()`; `chain()` 2-4 shot power chains) · `validate.js` (`node tools/anim/validate.js timeline.json --script script-anim.md [--strict]`: checks a timeline against docs/07, must be 0 FAIL before the full render).

core.js (svg/joint/easing/keyframes) | rigs.js (rigs + action library) | stage.js (arena, camera, shots, fx, split-roll, text, timeline eval) | **sakuga.js** (energy fx, domains, rising terrain, aura/rim, letterbox, embers) | timeline_words.js (map cues to words.json) | render.js | captions_dyn.py | sheet.py

## Timeline JSON (all times in seconds, wall clock)
    { fps, duration, camInit:{cx,cy,zoom},
      actors:{ name:{kind:'grim'|'vry'|'kid', x,y (feet), scale, flip(1=faces right,-1=left), z} },
      cues:[{actor, action, t0, t1, params}],
      cam:[{t0,t1,cx,cy,zoom,ease}], shake:[{t0,dur,amp}], flash:[{t0,dur,amp,color}], freeze:[{t0,dur}],
      fx:[{type:'dust'|'soil'|'impact'|'speed', t0,x,y,dur,n,r,spread,seed}],
      text:[{t0,t1,text,x,y,size,color,shadow,anim:'slam'|'fade'}],
      split:{end,shatter, left:{kind,lockT,N,tagText,label,fx,fy,fscale,idle}, right:{...}} }   // optional slot-roll intro
- An actor shows the pose of its latest cue (t0 <= t), held after t1; cue params: `x:[a,b]`, `y:[a,b]` (tweened over t0..t1, persist after), `arc` (parabola height on y), `ease`, `flip`, `scale`, `alpha:[a,b]`, `clipY` (clip below world y, for rising from soil), `blend` (crossfade s from previous pose, default .18), plus action params (`speed` for walk/run).
- `freeze`: actors hold their pose during the freeze, then continue at wall time (pose jumps by dur; hide it with a flash/shake). Camera/fx/text keep running.
- World: 1080x1920, horizon y=880, feet y~1080; camera center (cx,cy)+zoom; parallax layers.
- Cues from words: `cueOnWord(words,'bites',{actor,action,len,lead})` in timeline_words.js.

## Actions
- grim: idle walk run growl crouch lunge jump land bite blocked howl drag recoil fade(=idle; use alpha) 
- vry (Vrykolakas): idle rise(use clipY) walk claw-swipe grin grab-throw stagger choke fall twitch recoil
- kid (background character, no card/HP bar): idle-scared walk(flashlight) run hide(crouch + peek) cower look-up sleep wake. No bed/tombstone prop is drawn: hide = crouch (use clipY + a tombstone in front, or place in a scene prop); sleep = lying pose, add a bed prop in the scene.
Action = `fn({t,lt,dur,u,p}) -> partial pose`; add new ones in rigs.js (`ACTIONS.grim.myAction = ...`). Pose params: Grim bodyY/bodyRot/head/jaw/hackle/tail1/tail2/ear/FN,FF,RN,RF [thigh,shin]/eye/glow/brow/shake; Vry bodyRot/head/open/grin/aL,aR [upper,fore]/lL,lR/flap/wide/rage/sink/trail/grip; Kid bodyRot/head/aL/aR/lL/lR/lookX/lookY/wide/mouth/beam/sleep.

## v2 additions (full-episode build)
- `scenes:[{t0,s}]` s = forest | grave | room (bedroom: bed, blanket, moon window, wooden door; `knocks:[t]` shakes the door) | church (buried-dog cut-away, track `dogEye`) | void.
- `tracks:{name:[{t0,t1,v,ease}]}` numeric tweens used by scene/props: `dawn` (orange sky, tower, bells), `bells`, `ring` (red ground aura following an actor), `limit` (red wall line), `inscr` (tomb inscription glow), `grave` (fills the open grave), `soil` (mound wobble), `blanket*`, `dogEye`.
- `props:[{type:'tomb'|'garlic'|'ring'|'limit', x,y,scale,z,scene,vis,follow,track}]` (z sorts with actors; tomb = hiding place for the kid).
- actor `vis:[[t0,t1],...]` visibility windows; cue params `z`, `rot:[a,b]` (spin about the body), `flip`.
- `splits:[{t0,shatter,end,left,right,fadeIn,opaque}]` (several slot-roll instances). Left column = MONSTER (blood drips, claw marks, red), right = GUARDIAN (gold halo, rays, rising sparks); titles on top; 17 named silhouettes (Koschei, Chupacabra, Jersey Devil, Draugr, Baba Yaga, Kelpie, Headless Horseman, Black-Eyed Child, Strigoi | Cerberus, Talos, Griffin, Garmr, Domovoi, Brownie, Matagot, Tomte). Lock: monster = blood splat, guardian = holy flash.
- `text:[{..., bg:{fill,stroke,..}, glow, shadow, anim:'slam'|'pop'|'blink'|'fade'}]`, multi-line with `\n`; `tints:[{t0,t1,a,color}]`, `black:[[t0,t1,alpha]]`, `glitch:[[t0,t1]]`.
- fx types: dust powder smoke soil sparks ripple impact speed.
- extra actions: grim shake-fur sit down weak dangle bite-shake crawl paw-line stalk dig bristle alert stand-up | vry circle fall-back pinned crawl-back stand-up neck-grab slash-down victory lunge-at cover-face kneel-cough disgust hand dead | kid hide(behind tomb) peek cower(hug knees) gasp scared-back chase lost bed-wake.
- `peek.sh TIMELINE out.jpg t1,t2,...` = quick low-res contact sheet of chosen times.

## v3: SHOT SYSTEM (cinematic cuts) - `shots:[{t, type, ...}]` (hard cut at t, shot lasts until the next shot; no `shots` = legacy `cam` tracks)
Common params: `scene` (switch scene at the cut), `push` (total zoom factor over the shot), `pan:[dx,dy]`, `dutch`/`dutchTo` (frame roll, deg), `hand` (handheld amplitude), `slow` (actor time-scale for the whole shot, e.g. 0.4; actors catch up smoothly afterwards; sound unaffected), `whip` (s: whip-pan blur+slide at the start, `whipDir` +-1), `rack:{bg,fg}` (blur px of background / foreground), `crash:{at,dur,k}` (crash-zoom: zoom x k at time `at`, with radial speed lines), `cx,cy,zoom`.
- `wide` / `establish` {cx,cy,zoom}  - `insert` {cx,cy,zoom} close-up on a prop (garlic, tomb, door, hole: pass its x,y)
- `versus` {a,b,dx,cy,zoom|maxZoom,margin} - side-on fighting-game framing of two actors (follows their midpoint)
- `cu` / `reaction` {actor, fill=0.6 (head width / frame), dx,dy} - close-up on the head (kid = REACTION-KID)
- `ecu` {actor, at:'eye'|'mouth'|'jaw'|'nose'|'hand'|'claw'|'head', zoom=5} - extreme close-up locked on a rig marker (grim: eye mouth jaw nose head; vry: eye mouth hand claw handL head; kid: eye lens head)
- `low` {actor|x, zoom, ground=0.88 (feet at 88% of frame height), sy=1.12} looming low angle; `high` {actor|x, zoom, sy=0.74, ground} looking down
- `ots` {side:'left'|'right', cx,cy,zoom, rack:{fg,bg}} over-the-shoulder: the kid's blurred hooded back in the lower corner, world in the distance
- `pov` {speed (m/s), sweep (px of flashlight sweep), cone (rad), dark, aimX,aimY, start} first-person kid: forest layers approach in perspective (44+ trees, fog, fireflies), oversized flashlight + hand bottom-right, cone of light with everything else black, step bob / roll / breathing.
- timeline_words.js `cutOnWord(words,'bites',{type:'cu',actor:'grim',lead:0.05})` builds a shot that cuts when the word is spoken. Top-level `slow:[{t0,t1,rate}]` and `freeze` also work outside shots.
- Test: episodes/vrykolakas-vs-church-grim/anim-test/make_cine_timeline.js -> cine-test.mp4 (12 s: POV 4 s, OTS 2 s, LOW 2 s, ECU 1 s, VERSUS + crash-zoom 3 s). Render ~49 ms/frame (blur filters on cut frames only).

## v6 additions (continuity, new kid, Grim talks, window monster)
- **Kid v2** (no hood): messy dark hair that bounces with running, big eyes with highlights, baggy striped pyjamas, red scarf + shoes. New actions `talk` (mouth follows voice amplitude), `wave`, `look-back`; OTS back view shows hair nape + scarf + striped sleeve; POV shows the striped sleeve. Sheet: `tools/anim/kid-v2-sheet.png`.
- **Talk**: `talk` action for grim / vry / kid; cue param `voice:'name'` + top-level `voices:{name:{words:[[s,e],..]}}` (word intervals, e.g. `wordIntervals(words,t0,t1)`) or `{fps,v:[..]}` from `node tools/anim/envelope.js voice.wav out.json`.
- **Bedroom window monster**: tracks `winMon` (rises behind the glass), `winGlow` (hollow eyes), `winBreath` (fog on the pane), `winScratch` (claws drag, scratches drawn), `winLean`; use `insert` shot with `push` for the slow push-in.
- **Transitions** (`tr` on the incoming shot): `{type:'whip',dur,dir}` horizontal blur across the cut; `{type:'dip',dur}` dip to black; `{type:'fade',dur}` crossfade (rendered through `renderFrameAsync`; render.js uses it automatically). **Match-cut**: actor time never resets across cuts (cues are global) and `anchor:{actor,at:'head'|'eye'|'body',sx,sy}` puts a marker at the same screen position across the cut.
- **180 degree rule**: top-level `sides:{left:'vry',right:'grim'}`; VERSUS shots mirror the world if the left actor is on the right; `node tools/anim/render.js --timeline tl.json --check` reports any frame where sides are swapped.
- **Dynamic captions**: `python3 tools/anim/captions_dyn.py captions.ass timeline.json out.ass` moves captions to y=1590 (83 %) in cu/ecu/reaction/low shots (shot param `cap:'low'|'top'|'mid'` overrides).
- **Look**: church cut-away is moonlit with a glowing silver-blue spirit dog; POV forest has volumetric trunks, 2-tone canopies, mist between depth layers, blurred near trees and a warm flashlight glow on the nearest trunks.
- Layout tip: put the tomb/kid at y~940 (further back) so the kid's head clears Grim's back, and keep Grim's nose x at least 60 px from the kid's head.
- Fonts: Oswald / Anton / League Gothic are not in the apt registry; `fonts-bebas-neue` installed (condensed bold caps) -> `make_captions.py --font "Bebas Neue" --size 104`.

## Episode #002 additions (black-eyed-children-vs-cerberus)
- **cerberus** rig (`kind:'cerberus'`, three heads with own jaw/ear/eye): per-head pose arrays `hrot, jaw, eyeO, anger (amber->red), ear, sleepy`. Actions: idle growl lunge bite(`head:0|1|2`) block sleepy(`head:` = head falling asleep, lower indices already asleep; `u` = progress) fight-sleep (last head fights sleep) talk (3 overlapping voices, middle jaw biggest; `voice:`) open-gate wounded fade bite-hold(`head`, `shake`) drag-down(`head`, `speed`; move it with an x track backwards).
- **bec** rig (`kind:'bec'`, `variant:0` grey hoodie + messy light hair, `variant:1` olive coat + black bowl cut): pale child, pure black eyes (no whites), almost motionless. Actions: idle-still knock(`period`) head-tilt(`dir`,`dur`) step hum mimic(voice mouth) point smile enter turn-to-camera shriek dragged(`mouth`) dissolve-smoke (u 0..1 distorts + fades the rig; add `fx smoke {dark:true}` and an `alpha` track).
- **scenes** `cabin` (abandoned wooden cabin: porch, door hinged at left, windows, swinging oil lamp; tracks `door` 0..1, `thresh` glow, `knocks:[t]` shakes the door) and `cabin-in` (interior: planks, moon window, doorway + door leaf, tracks `door`, `gateLeak`; prop `torch` rolls via track `torchX`/`torchBeam`).
- **underworld gate** prop `{type:'gate', x,y,scale,track:'gate', closeAt:t}`: void ellipse, red-orange rings, spirals, embers, smoke; opens with track `gate` 0..1; `closeAt` = close-slam (collapses in 0.22 s + white shock ring; add shake/flash cues yourself).
- bedroom (`room`): track `vent` = flickering red light from a vent + floor cracks; layer `winGlass` is drawn over actors so two BECs placed at the window (x~190/330, y~745, scale .9) stand "behind the glass"; track `winBreath` fogs it.
- split roll already has BEC (`blackeyed`) and CERBERUS silhouettes; both rigs also work as `kind` of a locked card.
- Sheet: `node tools/anim/make_ep002_sheet.js` -> `tools/anim/ep002-rigs-sheet.png`.

## Episode #002 v2 additions (powers, no HUD)
- **HUD removed from the engine** (docs/07): a `hud` key in an old timeline is ignored. No ROUND text.
- Cerberus: `mane` (snake mane) / `serp` (serpent-tail head: jaw + forked tongue) params; actions `snake-hiss`, `tail-strike`, `tail-coil`, `venom-drool`; marker `tailtip`.
- BEC: `hypno-chant` (throat rattle, pair with `fx ripple` sound rings), `no-blink-stare`, `claw-planks` (marker `handR`), `dissolve-smoke`. Kid: `hand-drift`, `snap-awake`, `shake-head`.
- Props: `oillamp` (track `lamp`, `lampFlick`), `latch` (track `latch`), `aconite` (grass withers with track `wilt`, purple flowers with `bloom`), `scratch` (gouges on planks, track `scratch`); fx `drool`, `notes`.
- Shot `povgate`: looking up out of the burning gate (dog heads loom, serpent tail dangles, a grey face sinks into black smoke). Actor cue param `sil:[a,b]` silhouettes a rig (for the red-backlit bite).
- Actor `scenes:['cabin',...]` limits an actor to scenes; `clipRect:[x,y,w,h]` clips an actor to a window.

## Sakuga Cinematic (sakuga.js, docs/07 sections 3, 10, 11)
Energy fx (in `fx:[]`, world coordinates, follow the camera and the 180-degree mirror; `dur` gets a sensible default):
- `{type:'beam', t0, x,y, x2,y2, w=70, color, charge=0.35, grow=0.14, hit=true, r}`: charge orb + converging streaks -> halo / body / vibrating white core / 3 lightning strands wrapped along it -> burst at the target.
- `{type:'beam-clash', t0, dur=2.4, x,y (left origin), x2,y2 (right origin), colorL, colorR, w, amp=0.09, freq=4.5, win:'L'|'R', winAt}`: two beams meet, the clash orb pushes back and forth with sparks and shock rings; `win` drives it into the loser and explodes there.
- `{type:'orbs', t0, x,y, x2,y2, n=5, stagger=0.12, fly=0.55, arc=260, r=26, color}`: homing orbs on alternating arcs with comet trails, small burst on each hit.
- `{type:'slash', t0, x,y, x2,y2, r=230, fly=0.32, color, flipV, hit}`: crescent energy blade with afterimages.
- `{type:'pillar', t0, x,y (ground), w=180, h=1700, color, dur=0.75}`: column of light erupting skyward + ground ring + motes. In intros keep it ~0.75 s so faces stay clear.
- `{type:'glint', t0, actor, at:'eye', color, r=90, dur=0.5}`: lens-flare star locked on a rig marker.

Domains (territories + the single battlefield): `domains:{ key:{ sky:[top,bottom], glow, floor:[top,bottom], motif:'monoliths'|'spires'|'columns'|'runes'|'none', rock, sigil:color|null, motes, mist, horizon=900 } }`, used as scene `domain-<key>` (shot `scene:'domain-mon'`). Layers: gradient sky, glow, motif silhouettes, floor, rotating ground sigil, mist, rising motes.

Rising terrain on the battlefield (no backdrop swap mid-fight): prop `{type:'monolith'|'spire', x,y, scale, h, w, tilt, color (crack glow), rock, track:'rise', scene}`; track 0..1 raises it out of the ground with shake + dust.

Actors: `aura:{colors:[outer..inner], r=230, h=190, motes:true, on=1}` (layered glow + flame silhouette + rising motes behind the rig; cue param `aura:[a,b]` scales it), `rim:'#color', rimPx=7` (drop-shadow rim light). Hide THE KID during the 1v1 with actor `vis` windows.

Screen overlays: `cinema:[[t0,t1]]` (150 px letterbox bars, slide in/out 0.25 s), `embers:[[t0,t1,color]]` (floating ember particles). Hook rewind = `glitch:[[t0,t1]]` + flash.

Split-roll extensions (per instance in `splits:[]`): half `spin: cards/s` (keeps rolling, silhouettes), half `locked:true` (already locked when this instance starts: no flash, name shown), instance `dive:{t0,t1,side:'L'|'R',k=9}` (zoom THROUGH the card into its territory, whiteout at the end) and `emerge:{t0,t1,side}` (reverse, back out of the card). Intro flow = 3 instances: [spin both -> lock L -> dive L] · [emerge L (L locked) -> lock R -> dive R] · [emerge R (both locked) -> VS -> shatter]. See `demo/sakuga_demo.js`.

## Known limits
Fx are simple (no real particles beyond dust/soil/impact/speed lines). Silhouette/split-roll decoys are 7 generic shapes. Grim is very dark on dark ground (rim light is weak). Kid poses hide/cower are rough. Freeze skips actor time (see above).

## Episode #003 additions (apep-vs-thor)
- **apep** rig (`kind:'apep'`, faces +x, origin = sand point where the neck rises; 17-joint spine, Catmull-Rom resampled). Pose params: `rear` (0..1 head height), `reach` (px), `headRot`, `hs`, `waveA/waveP` (slither), `tailUp/tailSwing`, `sway`, `tlen` (tail length), `jaw`, `unhinge`, `tongue`, `eyeGlow`, `hypno` (eye spiral), `hood`, `sink` (0..1, translates 900 px down: give the cue `clipY`=ground y), `hurt`, `girth`, `bulge/bulgeAmp` (swallowed lump), `coil` (0..1) + `wrapX/wrapY/wrapR/wrapH/turns/squeeze` (helix around a point, local Apep px), `layer` (0 all, 1 back arcs only, 2 front arcs + head: use two actors, z below/above the victim, for the squeeze). Actions: idle idle-card rise-from-sand strike(`reach`,`rear2`) coil-squeeze(`wrapX,wrapR,wrapH,turns,layer`) hypno-gaze roar swallow recoil hurt sink talk. Markers: eye head mouth tail body. `cu`/`reaction` on apep follow the `head` marker.
- **thor** rig (`kind:'thor'`, faces +x, flip -1 on the right). Params: `aL/aR` [upper,fore] angles (180 = up; hammer extends along forearm), `lF/lB` leg [thigh,shin], `hammer` (0..1 visible), `hAng`, `hglow`, `crackle`, `belt` (rune glow, >1 = white), `eyeGlow`, `mouth`, `brow`, `beard`, `hair`, `cloak`, `trail`, `lift`, `venom`. Actions: idle land-hero walk run throw-hammer catch-hammer swing lightning-call belt-power block strangled stagger-venom kneel recoil talk. Markers: eye head mouth hand hammer body.
- Split roll: silhouettes `apep` / `thor`; for locked cards use apep `idle:'idle-card'`, fscale ~0.4, fx 10, fy 255; thor fscale 0.5, fy 270.
- Domain motif `ruins` (dunes, broken columns, obelisk, toppled pharaoh head; colours `rock`, `sand:[3]`) and per-domain `eclipse:{x,y,r,track,dir,sun,moon,corona,dark}` (track 0..1 = none..total: moon slides over the sun, sky darkens, corona + rays at totality).
- Sheet: `node episodes/apep-vs-thor/anim/make_rigs_sheet.js`.

## Episode #003 v2 additions (giant monster, medium tempo)
- **`serpent-coils` prop** (sakuga.js): giant body arcs rising out of the ground and diving back in (dune ridges made of scales). `{type:'serpent-coils', x,y,scale,z,scene, track:'rise', body,body2,sheen,vein,sand,haze, sp, arcs:[{x0,x1,y,h,w,d (0 near..1 far, hazed),ph,delay,lean}]}`. Use far / mid / near sets (near set with high z passes in front of the actors). Reusable for any colossal serpent / tentacle monster.
- **`shape` prop** (sakuga.js): generic vector prop for one-off objects (tent, altar, ox head, flashlight, hollow, thunder cart, serpent shadow, eye under sand). `shapes:[{k:'poly'|'ell'|'glow',…, track, txTrack/tyTrack, syTrack+pivot, flick}]`, optional `attach:{actor,marker,track}` to follow a rig marker.
- **apep** v2 params: `len` (body length factor), `lam` (wave length), `rearK` (rear height factor), `coilLift` (raise head above the last coil in a squeeze so the victim's face stays visible), `layer` 3, marker `fang`.
- **Actor-level `pose:{}`** defaults (merged under every action) and **cue `pose:{}`** overrides (e.g. boost Thor `eyeGlow`, add `venom`).
- **`captions_dyn.py --cut t1,t2`**: captions spanning those times end there (keep split-roll card labels clear at each `emerge`).
- Timeline tip (`episodes/apep-vs-thor/anim/make_timeline.js`): the helper `M(t)` remaps v1 seconds to v2 audio; times taken from `sections.json` / `words.json` are already current, so wrap those shots in `RAW = true … RAW = false`.
- Scale guide for colossal monsters: apep scale ~2.8 with thor scale 0.8 (Thor ≈ 1/4.5 of Apep's reared height); establishing shots zoom ~0.55–0.62, low angles `ground 0.84`.


## Độ mượt
Chẩn đoán tập kuchisake-onna: video đã đúng 30 fps CFR, 0% khung trùng, render theo `t = i/fps` (không round/nhân khung). "Lag" đến từ: chuyển động quá nhỏ (idle 1-2 px, push 1.12, pan 26 px), ease `inOut` làm camera đứng yên đầu/cuối mỗi shot (cắt mỗi ~1.6 s nên giật nhịp), không có motion blur ở 30 fps, bitrate cuối thấp (1.5 Mbps cho 1080x1920).

Mặc định mới (tương thích timeline/rig cũ):
- `render.js --blur 3 --shutter 0.5`: mỗi khung xuất ra = trung bình 3 mẫu thời gian (shutter 0.5 chu kỳ khung, ~180 độ) qua `tmix`; mẫu không bao giờ vượt qua một cú cắt shot (không bóng ma). `--blur 1` = như cũ (nhanh gấp 3). Thêm `--from s --to s` để dựng thử một đoạn.
- Ease camera mặc định `soft` (in-out nhẹ, giữ ~50% tốc độ ở hai đầu) cho `push` và `pan` (`pushEase`, `panEase` ghi đè được).
- Rung tay (`hand`) mặc định **0.4** (v5; trước 1.5), giá trị đặt trong shot bị chặn ở `timeline.handMax` (mặc định 1.2): chỉ nâng 0.8-1.2 ở cảnh căng; `hand: 0` = khóa máy. Tần số rung ≤ 0.7 Hz (sin chậm).
- Mọi actor luôn "sống": thở/đung đưa liên tục (y ±2.2 px, xoay ±0.45°, scale ±0.5%), `timeline.life = 0|false` tắt, `life = 2` gấp đôi.
- Blend pose khi đổi action mặc định **0.35 s** (smoothstep in-out; `timeline.blend` đổi mặc định, `params.blend` ghi đè từng cue).
- Khi encode cuối nên dùng `-maxrate 4000k -bufsize 8000k` (hoặc bỏ maxrate, crf 21) thay vì 1500k.

### Độ mượt v5 (người dùng báo "giật, không tự nhiên", ep kuchisake-onna)
Nguyên nhân đo được (vị trí marker đầu theo khung): (1) action `twitch` của Kuchisake đổi góc 9 lần/s + rung `sin(70t)` (11 Hz) dùng 7 cue ~15 s: đầu rms 23-39 px (thế giới), 61/69 khung có gia tốc > 3 px; (2) rung sợ `sin(t*30..43)` (5-7 Hz) của Kenji/silhouette, nhân với zoom ECU 3-4x thành 6-10 px; (3) `shake` dùng số ngẫu nhiên MỖI KHUNG (nhiễu trắng 30 Hz); (4) `talk` cho tay/lông mày/đầu theo biên độ lời nói thô (đổi mỗi âm tiết); (5) rung tay mặc định 1.5, nhiều shot đặt 2-5; (6) blend 0.2 s.
Luật mới (engine, mọi tập):
- Không dùng `sin(t*k)` với k > ~12 rad/s cho thân/đầu/tay. Run sợ = `shiv(t)` (rigs.js, 2 sin chậm ~1.2-1.8 Hz, biên độ <= 0.6 px); mắt/miệng run <= 2 Hz.
- Nhiễu ngẫu nhiên phải là value-noise liên tục: `vnoise(t*rate, seed)` (stage.js, dùng cho `shake`), `snoise` (rigs.js). Cấm hash theo khung.
- `talk`: chỉ miệng dùng `c.amp` (nhanh); tay/đầu/mày dùng `c.ampS` (trung bình +-0.25 s).
- Kuchisake: `twitch` = đứng gần như im, đầu nghiêng chậm mỗi ~2 s; giật cục chỉ ở action `jerk` (snap 0.09 s rồi giữ 0.75 s, `per` đổi nhịp), dùng đúng 2-3 khoảnh khắc chủ ý.
- Debug số liệu: `window.markerScreen(t,actor,marker)` (px màn hình), `window.camAt(t)`, `window.markerAt` (thế giới).

## Episode zeus-metis (sets.js: sn-set)
Scenes (3 layers bg/far/gr + near + fg; cùng quy ước `mkLayers`): `othrys` (hang Cronus, đỏ than), `olympus-storm` (điện cẩm thạch đêm bão, 3 vòm cửa, tường phẳng x 220..860 cho bóng Zeus, cột fg), `olympus-feast` (cùng điện, bàn tiệc near, vạc lửa). Storm và feast cùng bố cục/vị trí vạc (cú lửng: chỉ đổi đèn).
- Tracks othrys: `ember` 0..1.3 (độ sáng than), `emberPulse` (thở), `quake` 0..1 (rơi bụi, vải lắc), `suck` 0..1 + `suckX` (khói/lửa/vải nghiêng hút về x; vần với nuốt của Zeus).
- Tracks olympus-*: `storm` 0..1 (mây, lá, gió), `lightning` 0..1 (chớp tay) + `boltX`, `braziers` 0..1 (master; storm mặc định 0.3, feast 1), `cold` 0..1 (ép sang chàm; mặc định tự tính = 1 - mức vạc), `suck` + `suckX` (lửa vạc nghiêng về x), `beat` 0..1 (gợn rượu trong cốc nhịp tim).
- Sét: config `sets:{'olympus-storm':{bolts:[{t,x,seed}]}}` = 1 khung 0.07 s trắng, 0.03 s xám, 0.05 s lại bật, đuôi 0.25 s; tia hiện qua cửa vòm tại x.
- Tắt vạc: `lightsOut:[{t,i,dur?=0.15,on?}]` (i = 0..3, hoặc 'all'; không flash).
- Config: `sets:{ 'olympus-feast':{table:{x0,x1}, fg:[{x,w}], braziers:[x..]}, othrys:{coals:[x..], fg:[{x,w,h}]} }`.
- Nguồn sáng để rim nhân vật: othrys = 2 vạc than x -40 và 1000 (đỏ than) + khe nứt sàn; storm = sét qua vòm x 80 / 1000 (vàng-trắng); feast = vạc x 220 / 860 (ấm) -> chàm từ bụng (trung tâm x 540).
- Vật quen bị làm lạ: Othrys = hàm răng hang + giá phơi tã rỗng; Olympus = lửa vạc nghiêng về một điểm (`suck`) ngược gió; cốc rượu gợn theo nhịp tim (`beat`).
- Props (đăng ký vào bảng prop của sakuga qua `G.SETS.init`): `stone-swaddle` {x,y,scale, tracks `unwrap` 0..1 (tã tuột), `swGlow` 0..1}; `kylix` {x,y,scale, tracks `beat` (gợn), `tilt` độ}.
- **Scene `vase`** (v2 black-figure, bình CHỈ 0-17 s): amphora đất nung, flat frieze toạ độ cố định (panel x 64..2200, y 232..1560; **chân actor y=1395**, scale ~1.3 cho kenji-size), palmette-sen trên, meander dưới, lưỡi gà vai, tia chân, men đen bong lấm tấm, rạn phục chế. Toàn arena bị uốn trụ bằng SVG filter `feDisplacementMap` (map canvas: cos góc + bow 0.13) + lớp sáng (khuếch tán, vệt men chỉ trên men đen, hạt) nằm trong arena nên cong cùng bình. Máy: pan `cx` = bình xoay (mọi layer PAR=1, actor trôi cùng tranh).
  Tracks: `theta` (độ, 20..75, mặc định 60; push-in = giảm theta + zoom), `rot` (khổ 1080 px, chỉ dịch decor bình, không dịch actor), `glaze` 0..1.5, `glazeShift` (rad), `crack` 0..1 (10 tia + nhánh từ `sets:{vase:{crack:{x,y}}}`, mặc định x=panel+520,y=1230 = chỗ bé Zeus; phát sáng hổ phách; 15,5-17,0 s = 0->1), `shatter` 0..1 (32 mảnh polygon bay về camera, xoay, lộ nền đen + ánh vàng; flash trắng 0.78->1, =1 toàn trắng để cắt sang SVG), `dark` 0..1 (biến thể hang Cronus: tím-nâu multiply + 2 than đỏ tía `sets:{vase:{coals:[x..]}}`) + `flick` 0..1 (than chập chờn).
  Lưu ý kỹ thuật: shatter chụp snapshot ở `G.SETS.ready()` (renderFrameAsync, stage.js sửa 1 dòng) nên chỉ đúng khi render bằng render.js; `feImage` map nạp xong mới chụp.
- Sửa SVG: `othrys` sàn/tiền cảnh đầy (gradient đá, nứt than sáng chậm theo `ember`, tảng đá fg, quầng than trên sàn); `olympus-storm`/`feast` có **bức tường cẩm thạch lớn** (slab x 232..848, y 250..960, gờ + chân đế, bắt sét/ánh vạc) để in bóng Zeus, bậc thềm kéo xuống đáy khung. Prop `stone-swaddle` vẽ lại (cuộn tã nằm, đá lộ ra khỏi cổ tã, dải tã chéo, dây buộc).
- Prop **`shard`** {x,y,scale}: mảnh gốm vỡ (men đen, đất nung, mảnh figure + meander, mép vỡ sáng), track `shardGlow` 0..1 (đặt trên bàn tiệc: x≈625, y≈992).
- Sheet: `node tools/anim/make_zeus_sets_sheet.js` -> `episodes/zeus-metis/preview/sets-sheet-v2.png` (vase x5, othrys, storm x2, feast x2).

## Episode zeus-metis (rigs: zeus, zeus-shadow, metis, cronus, athena, hephaestus)
Sheet: `node tools/anim/make_zeus_sheet.js` -> `episodes/zeus-metis/preview/rigs-sheet.png` (turnaround flip +1/-1, 3 poses, expression tables, 1/4-size lineup). Poses via cue `params.pose:{...}`; silhouette via cue/track `sil` (0..1, colour `#07040a`), rim via actor `rim`/`rimPx`. Heights: zeus = thor; metis scaled 1.0 in rig (use actor scale 0.95), athena 0.92, hephaestus 0.9; **cronus is baked x3.5** (use actor scale ~0.13 next to zeus 0.5). Boss override (Cong 1): Athena = **gold** armour (HH28), Hephaestus = **single-blade bronze hatchet** (Pindar O7), not a labrys. All faces: markers `head eye mouth hand body` (+ extras below); `stage.js` HEADSZ/HEADOFF registered for cu/reaction.
- **zeus** (variant 1 = feast: no bolt, cup=1). Markers + `handL belly bolt`. Params: `jaw` 0..1 (talk adds `talk`*0.55); **1..2 only effective when sil > 0.7** (abnormal jaw), `suck` 0..1 (silver light inside the dropped jaw, silhouette hook); `sil`; `aura` (size, 0 = off) + `dark` 0..1 (gold -> white -> lavender -> sick purple, 3 star-spike layers, no raw rgb lerp); `belly` 0..1 (indigo veins + silver dots, heartbeat); `pain` 0..1 (hands to temples, brows kinked, shoulders hunched, slow `shiv`); `eyeWhite`, `smile` -1..1 + `eyeCold` 0..1 (flat brows, taut lower lid), `fear`, `wary`, `brow` (+ angry / - raised), `look`/`lookY`, `eye`; `bolt` 0/1, `boltGlow`, `boltAng` (absolute, 180 = upright); `cup` 0/1 (kylix, stays upright); `hair`, `beard`, `cloak`.
- **zeus-shadow** (wall shadow, 1.4x tall, skewed, flat `#05050c` a=0.85; place on the marble wall): `sjaw` 0..2 (independent jaw gap), `sEye` 0..1 (Metis' silver eye), `lag` (frames; actions must feed `head`/`hx` evaluated at t - lag/30, idle does this for its own sway), `head`, `hx`, `shadowA`. Markers `head eye mouth body`.
- **metis**: `glow` (silver aura), `shift` 0..3 (human -> water -> fire -> bird; rig alpha fades, silver-starred shapes), `fear`, `plead`, `wary`, `talk`, `smile`, `brow`, `hair`, `twinkle`, `look`, `sil`. Markers + `handL star`.
- **cronus** (colossal): `jaw` 0..1.4 (dark swallow, no interior), `eyeGlow` (left eye bigger), `retch` 0..1, `sickle` (absolute angle, 180 = upright; edge is the only lit curve), `rage`, `eye`. Markers `head eye mouth hand sickle body`. Prop `stone-swaddle` is separate (sets/props).
- **athena** (gold armour, plume `#2b2a6b`): `shout` 0..1 (square mouth, chin up), `rise` 0..1 (front foot lands first), `spear` (tilt deg), `shield` 0..1, `glow` (gold-white slab), `plume`, `look`, `talk`. Markers `head eye mouth hand handR spear shield body`.
- **hephaestus** (silhouette only, no face): `raise` 0..1, `swing` 0..1.2 (smear ghosts; cut before impact), `hAng`, hatchet marker `axe`/`blade`. Rim `#fff3c4` 8 px.
- Minimal ACTIONS: only `idle` (+`fade`) per kind. **Actions sn-motion must add**: zeus `idle-regal speak-sweet grip-bolt clutch-head roar toast hand-belly walk`; zeus-shadow `follow` (lag feed) `jaw-open eye-open`; metis `idle calm wary recoil plead shift-water shift-fire shift-bird swallowed-fade`; cronus `idle swallow retch rage raise-sickle`; athena `rise-from-light shout stand-guard spear-raise`; hephaestus `raise-hatchet swing-stop` (stop before contact).
- **v2 fixes (SVG rigs, used from 17.0 s)**: hephaestus no longer pure black (warm rim `#ffd9a0` that survives `sil`, muscle relief, leather apron, bronze bracers, pointed pilos + beard mass; **arms are 2-bone IK onto the hatchet grips**, so no floating hand; bronze single-blade hatchet with bright edge; `raise` 0 = axe held low); athena = Attic helmet (brow band with studs, bronze crest-holder, **red horsehair crest**, `plume` swings it) + **gold** cuirass (`#f2c23c`, pecs/abs/gorgoneion boss, leather pteruges); zeus = angular deltoid caps + clasps + shoulder rim, open jaw now has teeth, tongue and a silver jaw rim (`jrim`, visible when jaw > 0.15 incl. in sil); metis = cheek tint, lid creases + lashes, eyeshadow, nostril, lip gloss. Cronus SVG unchanged (reused in Metis' potion scene, othrys).
- **Black-figure rigs (0-17 s vase; `episodes/zeus-metis/style/style-frame.html` coordinates)**: kinds `zeus-bf`, `cronus-bf` (same builder, baked x1.6, white almond eye, wild hair, red mantle, harpe with red edge), `rhea-bf` (WHITE skin, black thin features, red veil/fillet, carries a bundle), `babe-bf` (swaddled baby / stone bundle, baked x2.4). Profile facing +x (use actor `flip`), feet at y=0, actor scale ~0.5 like the SVG cast (zeus-bf 578 u tall). Fills are registered so `sil` works (incised lines hide with sil, silhouette keeps shape); the `rim`/`rimPx` actor options are ignored. `variant`: 0 = lo detail (8 beard strokes), 1 = hi (18 strokes, close-ups).
  - Common params: `inc` 0/1 (incised lines), `incW` screen px (1.6 full body, 3.4 close-up; non-scaling stroke), `wear` 0/1 (glaze flakes filter), `bodyRot bodyY shakeX shakeY sx sy head hx`.
  - **zeus-bf / cronus-bf**: joints (relative degrees added to the keraunos rest pose) `aB:[upper,fore]` (back/raised arm), `aF:[upper,fore]` (front arm), `lB`, `lF` `[thigh,shin]`; `stand` 0..1 ADDS the standing preset (aB -134,-41; aF 66,44; lB -27,3; lF 38.5,-18); `jaw` 0..2 (x26 deg about cheek hinge, gap shows background, `talk` adds 0.35), `anger`, `fear`, `brow`, `smile` (-1..1, feast only), `look`/`lookY`, `eye`; `bolt` 0/1 + `wAng` (zeus), `harpe` 0/1 (cronus); `drape` (himation sway; it counter-rotates so it always hangs). Cronus defaults: bodyRot 7, head 5. Markers `head eye mouth jaw hand handL bolt body`. Poses: keraunos = defaults; swallow (cronus, hand to mouth) `aF:[-75,-55] jaw 1.2 bodyRot 10`; zeus eat `stand 1 aF:[-141,-99] jaw 1.1`; receive `aF:[-6,0] harpe 0`.
  - **rhea-bf**: `hold` 0..1 (cradle), `offer` 0..1 (arms out), `palm` 0..1 (far hand raised), `bundle` 0/1 (+ `stone` 0/1: baby head or faceless stone lump; bundle follows the near hand by FK), `nA`/`fA` `[upper,fore]` extra arm deg, `fear`, `sad`, `talk`, `smile`, `eye`. Markers `head eye mouth hand handL bundle body`.
  - **babe-bf**: `stone` 0/1, `wriggle` 0..1. Place it at Cronus' marker `hand` (swallow) or let Rhea's own bundle do the hand-over.
  - Not done here (needs stage.js owner): add `zeus-bf cronus-bf rhea-bf babe-bf` to `HEADSZ`/`HEADOFF` for `cu`/`reaction` shots (eye origin of bf rigs: head marker; zeus-bf head ~ (8,-517) before flip, size ~ 190).
  - Sheet: `node tools/anim/make_zeus_sheet.js` -> `episodes/zeus-metis/preview/rigs-sheet-v2.png` (bf row on terracotta, then fixed SVG rigs; `ONLY=substr` filters panels).

## Episode zeus-metis: ACTIONS (sn-motion, rigs.js block "ep zeus-metis ACTIONS")
Each action = the kind's `idle` (breath, sway, cloth lag) + overrides, keyed with `kf()` (C1 Hermite, anticipation -> action -> overshoot -> settle; no per-frame noise, sines <= 3 Hz). Humans move smooth; **entities** (`cronus-bf`, `zeus-shadow`) use `stepT` (held pose + 0.07 s snap every 0.34-0.6 s). Talk: cue `voice` (amp) or `say:1` (fake lip-sync for tests). Test: `node episodes/zeus-metis/anim/motion_test.js` -> `preview/motion-test.mp4` (52 clips, 540x960; `--frames`, `ONLY=substr`).
- **zeus-bf**: `bf-keraunos-hold` (chest, chin, bolt `wAng`, drape lag), `bf-jaw-wide` {to 1.4; only with `sil`>0.7}, `bf-eat` (stand + `aF` to mouth, jaw 1.1).
- **cronus-bf** (stepped): `bf-idle-breathe`, `bf-eye-open` (2 held beats), `bf-sickle-turn` (head/hx turn to the rack, 1.8 s), `bf-lean-swallow` (rear, lunge, `aF` to mouth, jaw 1), `bf-jaw-close` (jaw 1 -> 0, hand drops).
- **rhea-bf**: `bf-swaddle` (hold + bundle stone, hands wrap 0.8 Hz), `bf-offer-up` (offer + `nA/fA` lift, step). **babe-bf**: `bf-wriggle`.
- **zeus**: `idle-regal`, `speak-sweet` (smile + eyeCold, left-hand gesture), `grip-bolt` (slow tremor), `listen-wary`, `fear-jaw`, `walk` {speed 0.8, stride 22; body speed ~ 2*speed*stride*pi/180*300*scale px/s}, `stride-throne` {speed 0.62}, `sit-enthroned` (legs forward; set y so hip = seat), `spin-head` (1.2 s look-around), `clutch-head` (+ shiv), `pain` {v 1; #37 v 0.3}, `kneel-collapse` (~1.6 s: sway, knees hit bodyY +150, fold), `reach-up-brace`, `roar`, `toast` (variant 1, cup), `smile-fade` {cup 1}, `hand-belly` {belly 0.8; hand aR [18,-78]}, `stare-white` (eyeWhite, #64 only).
- **zeus-shadow**: `follow` {lag 2-3, walk 0/1, speed} (head/body evaluated at t - lag/30), `jaw-open` {from 0.3, to 1.6, delay 0.3, lag}, `hunch-cronus` (sx 1.2, lean, hx), `eye-open` (sEye 0 -> 0.35 -> 1).
- **metis**: `calm`, `offer-cup` (right arm out), `wary`, `plead`, `recoil` (0.1 s snap back), `shift-water|fire|bird` (shift 1/2/3), `swallowed-fade` (glow up, shrink to a spark, pair with cue `alpha:[1,0]`).
- **cronus (SVG)**: `swallow`, `retch` {v 0.8, heaves ~2.4 Hz}, `rage`, `raise-sickle`. **athena**: `rise-from-light` {to 0.6}, `shout` (inhale then burst), `stand-guard`, `spear-raise`. **hephaestus**: `raise-hatchet` {from 0.5, to 1}, `swing-stop` {stop 0.85: halts before contact}.

- **v3 (Cong 3 art fix, SVG zeus/metis/cronus/athena/hephaestus/zeus-shadow)**: palette = 4 earth tones (black #1a1210, earth orange #b5532a, cream #e8d3b0, vermilion #7a1f12; `ZM` map in rigs.js), 3.5 px dark glaze outline on opaque parts (`zS`; cronus 1.6 px), cream/orange incised lines (`zInc`, hidden by `sil`; beard, mane, folds, brow creases), almond eyes (`zmEyes`; fear widens less), Metis V-neck, Zeus face lines. Zeus `aura` is now IGNORED (halo removed; sn-fx draws earth-orange rim). Params/markers unchanged. Sheet: `node tools/anim/make_zeus_sheet.js` -> `preview/rigs-sheet-v3.png` (SVG only; `BF=1` adds bf rows).
