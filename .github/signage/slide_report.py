#!/usr/bin/env python3
"""One-off slide check: find slides whose name or OCR matches a pattern, with plays per day since a date.
Inputs (env): SCREENCLOUD_API_KEY, REPORT_PUB (base64 P-256 point of the requester), MATCH (regex), SINCE (YYYY-MM-DD).
Output: report.bin sealed to REPORT_PUB (ECDH + AES-GCM). PUBLIC LOGS: counts only."""
import base64, hashlib, json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives import serialization
import publish  # reuses gql, PLAYLISTS, ocr_load, thumb_name

KEY = os.environ['SCREENCLOUD_API_KEY'].strip()
PAT = re.compile(os.environ.get('MATCH', 'txrh|texas roadhouse|legendary'), re.I)
SINCE = os.environ.get('SINCE', '2026-12-11')
RP = ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), base64.b64decode(os.environ['REPORT_PUB']))

p = publish.gql('{ allPlaylists(filter:{name:{in:%s}}){ nodes{ id name filesByPlaylistId(first:200){ nodes{ id name mimetype } } } } }' % json.dumps(publish.PLAYLISTS))
ocr = publish.ocr_load(os.path.join(publish.ROOT, 'sg', 'ocr.state'))
items = []
for pl in p['allPlaylists']['nodes']:
    for f in pl['filesByPlaylistId']['nodes']:
        o = ocr.get(publish.thumb_name(f['id']), None)
        items.append({'name': f['name'], 'playlist': pl['name'], 'playlist_id': pl['id'], 'ocr': o,
                      'match_name': bool(PAT.search(f['name'])), 'match_ocr': bool(o and PAT.search(o))})
b = open(os.path.join(publish.ROOT, 'signage-plays.state'), 'rb').read()
days = json.loads(AESGCM(hashlib.sha256(b'pulse-plays-state:' + KEY.encode()).digest()).decrypt(b[:12], b[12:], None))
plays = {}
for d, v in sorted(days.items()):
    if d < SINCE:
        continue
    for nm, (n, scr) in v.get('s', {}).items():
        if PAT.search(nm):
            plays.setdefault(nm, {})[d] = {'plays': n, 'screens': scr, 'groups': v.get('sg', {}).get(nm, {})}
rep = {'playlists_total': len(items), 'matches': [i for i in items if i['match_name'] or i['match_ocr']],
       'plays': plays, 'days_in_state': [d for d in sorted(days) if d >= SINCE]}
eph = ec.generate_private_key(ec.SECP256R1()); iv = os.urandom(12)
epub = eph.public_key().public_bytes(serialization.Encoding.X962, serialization.PublicFormat.UncompressedPoint)
open('report.bin', 'wb').write(epub + iv + AESGCM(eph.exchange(ec.ECDH(), RP)).encrypt(iv, json.dumps(rep).encode(), None))
print('items %d, matches %d, played names %d' % (len(items), len(rep['matches']), len(plays)))
