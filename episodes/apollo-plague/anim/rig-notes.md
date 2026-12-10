# rig-notes: apollo-plague (rigs + fx + sets)

Regenerate sheets: `node tools/anim/make_apollo_sheet.js [main|extra|sets|all]` -> turnaround-sheet.png, poses-extra.png, props-sheet.png, sets-sheet.png (this folder).
Code: `tools/anim/rigs.js` (block "MYTH CAST" + "BEASTS + PROPS"), `sakuga.js` (fx + aura), `sets.js` (4 sets), `stage.js` (HEADSZ/HEADOFF for cu/ecu).

## Rigs (kind) and actions
Humans (shared framework `buildMyth`, shared face, 2-bone IK `myArm`): flat-vector, no outline, rim via actor `rim`.
- `apollo`: ivory chiton + gold trim, baldric, starry night cape (flow cloth, `capeS/capeL` spread), gold hair + sun diadem, quiver with fletching (jitters, `quiver`), silver bow (dynamic limbs/string, `draw`, `slack`, `vib`, `glint`, arrow, `arrowCam` for the pov shot), rock seat. Actions: idle (sit+draw), draw, smile-tilt (jerky head), stand, descend, open-hand (palm + gold motes), plague-hand (fog from palm), lower-bow (string slack), aim-cam, string-snap.
  Cue tracks (tweened like `aura`): `plague` 0..1 (gold -> white/green tint, aura crossfades to `aura.colors2`, rim to `rim2`), `eyeGlow` 0..1 (white pupils on dark sclera + halo), `pupil` (iris scale).
- `chryses`: white hair/beard, slate himation, wool fillets on gold staff (dynamic ribbons, `wind`), tear streak. Actions: idle, walk, bow, kneel-raise (staff up; same pose twice for the match cut), pray, cry, hug (no staff), talk, back-walk.
- `king`: bronze cuirass, pteryges, red cloak, dark gauntlets, cold face. Actions: idle, talk, back (red cloak to camera), sweep (gauntlet knocks staff), clench (jaw muscles + head down).
- `soldier` (variant 0 plague-grey, 1 dawn warm): helmet + crest. Actions: idle (`sick`), cough, droop, sing/talk, snap-turn (stepped head turn, `t1..t3`), walk.
Beasts/props: `dog` (idle alert whine collapse lie), `mule` (idle sag collapse lie), `mouse` (variant 1 = stone, `glint`; idle run glint), `ship` (variant 1 adds the girl's shadow next to Odysseus; idle sail wave), `statue_apollo` (+stone mouse at the foot, torch flicker, glint; markers head/mouth/mouse), `girl_silhouette` (faceless; idle walk reach).
Markers for ecu/glint/tear: head eye mouth jaw tear hand handL body; apollo: string tip bow; chryses: staffTop.

## FX (sakuga.js)
`bowclang` (amp track or ring-down; `flatAt` flattens to a line), `plaguefog` (hill -> camp, `retreatAt` + x3,y3 sea), `mice` (ground stream + stakes), `pyre` (xs[], sun disc dimmed by smoke), `tear` (drop, stain, `spots` incl. gold, pupil reflection via actor), `fade_olympus`, `revshadow` (long shadow toward the sun, `dir`, `sunX`).

## Sets (sets.js)
`chryse-shore` (track `dawn`: dusk sun right -> dawn sun LEFT), `camp-red` (tracks `flick`, `plague`), `temple-chryse` (`flick`, `dim`), `apollo-hill` (`sick`). All use parallax layers + fg.

## Known weak points
- Apollo cu: arms crossing the lower frame in `smile-tilt` (draw pose); use ecu on `head` marker or `pose:{aR:[8,12]}` override for a clean chin.
- Seat rock is mostly hidden behind the cape; hill set carries the seat visually.
- Chryses `bow` bends from the hip (reads as a deep lean, not a cleaner bow); legs bare under robe sway are rigid.
- King back view: head is a plain dark ball (no hair detail). Statue is boxy/stiff (bow is a stick).
- Mule/dog are low-detail silhouettes; mouse tail ok but legs minimal. `sil` (silhouette) changes fills only, strokes/glow stay.
- Plague tint of Apollo is a global desaturate + explicit map; some folds go slightly green. Not run: full-episode render, validate-myth.js (legacy validate.js passes on old demo: 0 FAIL).
- Camp-red tents/hulls are muddy at wide; needs a manual look when the SHOT LIST is built.

## Task-2 fixes
- Apollo: closed thin smile (`thin:1` in apB, new `P.thin` in mkFace), cold eyes, white pupils; also on low shot.
- apollo-hill: no crosses; broken columns, rocks, small pyre. (Gravestones came from missing `scene:'apollo-hill'`.)
- Chryses bow: `legComp` keeps legs upright; lean reduced; staff shortened.
- King back: curls + gold circlet. camp-red: darker tents, brighter fires and sky, lighter smoke.
- chryse-shore: dark hill + tiny seated god (`god` track).
