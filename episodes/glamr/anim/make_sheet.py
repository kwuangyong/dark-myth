#!/usr/bin/env python3
"""make_sheet.py video.mp4 out.jpg : contact sheet of the Gate-3 milestones (docs/01 section 6)."""
import subprocess, sys, tempfile, os
from PIL import Image, ImageDraw
V, OUT = sys.argv[1], sys.argv[2]
M = [(1.0, 'HOOK #1'), (3.9, 'HOOK #3'), (6.4, 'CONTEXT #4'), (12.5, 'CONTEXT #7'), (16.5, 'EYES OPEN #9'), (18.7, 'RULE #10'), (20.7, 'RULE #11'), (24.2, 'RULE #13'),
     (25.9, 'ESC #14'), (33.0, 'ESC #18'), (35.9, 'ESC #20'), (37.1, 'ESC #21'), (39.6, 'ESC #23'), (42.3, 'TURN #25'), (44.04, 'TURN #26 slow'), (44.78, 'HOLD 3f'), (44.95, 'CRASH #27'),
     (46.6, 'TURN #28'), (48.0, 'TURN #29'), (49.7, 'PRICE #30'), (54.1, 'PRICE #32'), (56.3, 'PRICE #33'), (59.0, 'TWIST #34'), (61.4, 'FIRE DIES #36'), (62.9, 'REVEAL #37'), (63.9, 'REVEAL #37'), (66.8, 'END #38')]
d = tempfile.mkdtemp(); tw, th, cols = 270, 480, 9
rows = (len(M) + cols - 1) // cols; S = Image.new('RGB', (cols * tw, rows * th), (0, 0, 0)); dr = ImageDraw.Draw(S)
for i, (t, lab) in enumerate(M):
    f = os.path.join(d, f'{i}.png'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', V, '-frames:v', '1', '-vf', f'scale={tw}:{th}', f], check=True)
    x, y = (i % cols) * tw, (i // cols) * th; S.paste(Image.open(f).convert('RGB'), (x, y)); dr.text((x + 6, y + 6), f'{t:.2f} {lab}', fill=(255, 255, 0))
S.save(OUT, quality=88); print('sheet', S.size)
