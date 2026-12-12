"""Build the exact K4 REVIEW candidate from accepted integrated HTML, offline.
Developer recovery only. Does not publish, edit dashboard, or run CI/browser tests.
"""
import argparse
import hashlib
import json
from pathlib import Path
from runpy import run_path

ROOT = Path(__file__).resolve().parent
BASE = '263f0a94637903ebac4327b89d7ab06a1eeeec5574ac19537b0a198882c50707'
STAGES = (
    ('apply_detail.py', 'detail-viewer.js', 'cfe179657d26560be57273422caac2b43d55b59936f1110626ff0badf1d5a962'),
    ('apply_principles.py', 'principles.js', 'df965d7f023fc85a9c521a776fe88b3a65cf5b0ab2d68ef002e3134bc5e5d5df'),
    ('apply_energy.py', 'energy-flow.js', '7646b874d36fc69b3c4485a97013db9acf8af0b2c0c23f7140a843561db3fab6'),
    ('apply_terminal.py', 'terminal-guide.js', '992276067ccf1f5b00ceef2c64f318a9234dd9f5517f2866f8ab3e7b0202192e'),
    ('apply_phasor.py', 'phasor-guide.js', 'c0ce02c7cd7a05b4cb75f391727bec42c30ae55fa1cb705c1626290eab7f45f8'),
)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def build(raw, root=ROOT):
    if sha(raw) != BASE:
        raise ValueError('Accepted integrated source identity mismatch')
    start, end = b'const pages={', b';const nav='
    def embedded(data):
        if data.count(start) != 1 or data.count(end) != 1:
            raise ValueError('Ambiguous embedded page boundary')
        return data.split(start, 1)[1].split(end, 1)[0]
    original = embedded(raw)
    records = []
    for module, source, expected in STAGES:
        transform = run_path(str(root / module))['transform']
        raw = transform(raw, (root / source).read_text(encoding='utf-8'))
        if sha(raw) != expected or embedded(raw) != original:
            raise ValueError('Stage identity or embedded page mismatch: ' + module)
        records.append({'stage': module, 'bytes': len(raw), 'sha256': expected})
    return raw, records


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('accepted', type=Path)
    p.add_argument('output', type=Path)
    a = p.parse_args()
    if a.output.exists():
        raise FileExistsError(a.output)
    raw, records = build(a.accepted.read_bytes())
    with a.output.open('xb') as out:
        out.write(raw)
    print(json.dumps({'status': 'REVIEW', 'stages': records, 'browser': 'NOT_RUN',
                      'windows_edge': 'NOT_RUN'}, indent=2))


if __name__ == '__main__':
    main()
