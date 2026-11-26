# audio/ - kuchisake-onna (script v4 Edo + 1979 + Kenji, 262 words). All synthesized, no licences.
**mix-test.mp3 98.74 s, -13.9 LUFS, LRA 2.4, true peak -2.8 dBFS** (copy: preview/mix-v4.mp3). voice_dark.wav 98.2 s.
Rebuild: cd audio && export PYTHONPATH=../../../tools && python3 make_voice.py && python3 make_narrator_kokoro.py && python3 post_voice.py && python3 make_music.py && bash mix_test.sh
## Voices
- Narrator: Kokoro 60% am_onyx + 40% bm_george, speed 1.2 -> voice_fx deep, gap 0.32 s (+0.1..0.5 s breaths at scene changes, post_voice.py BONUS). Parentheticals not spoken.
- Husband "Who will call you beautiful now?": Kokoro bm_lewis speed 0.8, pitch 0.84, wooden-hall reverb (multi-tap aecho), char_cache/husband.wav.
- Kuchisake / wife / Kenji "Pomade" x3: unchanged from v3 (char_cache, am_michael).
## SFX in make_music.py (new in v4)
Edo night (insects, wind, lantern creaks, blade shing + thump at "sneered", husband footsteps on wood), clinic oil-lamp crackle + pomade hiss, newspaper rustle ("In January"), child whispers (unintelligible shaped noise) over "Children whispered...", cicadas at summer break, drop at "never left"; then rain / train / fluorescent / heartbeat as v3 (rain starts at "That autumn").
## Key marks (s): {"hook": 0.0, "rewind": 2.8, "edo": 3.3, "slit": 10.48, "husband": 12.33, "story": 23.17, "kenji": 38.31, "rule": 45.08, "appear": 56.7, "am_i_pretty": 57.08, "even_now": 62.66, "run": 66.31, "lights_out": 72.27, "shears": 75.71, "pomade": [79.6, 80.81, 82.1], "flinch_stinger_subdrop": 82.68, "home": 86.84, "music_cut": 91.27, "mom_reveal_stinger": 92.48, "whisper": 93.43}
## Captions: captions.ass via make_captions.py (max 4 words, <=18 chars), build.sh drops hook + CTA lines.
