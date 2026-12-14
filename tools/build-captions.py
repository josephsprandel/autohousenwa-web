#!/usr/bin/env python3
"""Write concept/assets/radio/captions.json: the timed lyric lines for every song in music/songs.json.

    python3 tools/build-captions.py [lyrics-dir ...]

The timings are the ones the lyric videos were rendered from: each song's "<Title> - lyrics.json" on the Drive share
(~/gdrive/Suno Video/ and ~/gdrive/New Lobby Songs/, the same files tools/build-music.py reads; pass other folders if
the share is copied elsewhere). Lines are [start, end, text] in seconds from the start of the song; the videos (and the
radio's m4a, stream-copied from them) are padded by LEAD seconds at the start, so the player adds LEAD.
The text is checked against songs.json line for line; a song whose lines differ is left out rather than mistimed.
"""
import glob, json, os, re, sys

HOME = os.path.expanduser('~')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRCS = sys.argv[1:] or [os.path.join(HOME, 'gdrive', 'Suno Video'), os.path.join(HOME, 'gdrive', 'New Lobby Songs')]
SKIP = {"Lobby (Coffee's Free)", 'He Brought His Own Parts'}   # as in build-music.py
LEAD = 0.6                                                      # as in build-music.py


def slug(title):
    t = re.sub(r'\(.*?\)', '', title).replace("'", '')
    return re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')


files = {}
for d in SRCS:
    for f in sorted(glob.glob(os.path.join(d, '**', '* - lyrics.json'), recursive=True)):
        full = os.path.basename(f)[:-len(' - lyrics.json')]
        if full not in SKIP:
            files.setdefault(slug(full), f)

songs = json.load(open(os.path.join(ROOT, 'music', 'songs.json')))
out, skipped = {}, []
for s in songs:
    f = files.get(s['slug'])
    if not f:
        skipped.append(s['slug'])
        continue
    lines = [[round(ln[0], 2), round(ln[1], 2), ln[2]] for sec in json.load(open(f))['sections'] for ln in sec['lines']]
    if [ln[2] for ln in lines] != [ln for sec in s['lyrics'] for ln in sec['lines']]:
        skipped.append(s['slug'] + ' (lines differ from songs.json)')
        continue
    out[s['slug']] = lines

dest = os.path.join(ROOT, 'concept', 'assets', 'radio', 'captions.json')
with open(dest, 'w') as fh:
    json.dump({'lead': LEAD, 'songs': out}, fh, ensure_ascii=False, separators=(',', ':'))
print(f'{len(out)} songs -> {dest}; no captions: {", ".join(skipped) or "none"}')
