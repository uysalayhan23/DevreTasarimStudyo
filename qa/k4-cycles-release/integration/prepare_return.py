"""Prepare K4 shared-runtime entry from an exact accepted standalone HTML.
Developer only. No network, CI, installation, or shared repository writes.
"""
import hashlib
import sys
from pathlib import Path

BASE_SHA = '915e91d150e8c74f4ebbe8e380b2d4326bfeb43e6430dff62a0533fec5a2d99c'
ANCHOR = b'</button></nav><div class="scope">'
RETURN = ('<a id="dts-k4-return" href="../index.html" '
          'style="display:inline-flex;align-items:center;min-height:45px;padding:9px 16px;'
          'border:1px solid #60879e;border-radius:7px;background:#fff;color:#173348;'
          'font:600 17px system-ui;text-decoration:none" '
          'title="Bu laboratuvar oturumunu bitirir">← DTS ana menüsüne dön</a>').encode('utf-8')
REPLACEMENT = b'</button>' + RETURN + b'</nav><div class="scope">'


def transform(source):
    if hashlib.sha256(source).hexdigest() != BASE_SHA:
        raise ValueError('Wrong accepted K4 source')
    if source.count(ANCHOR) != 1 or b'id="dts-k4-return"' in source:
        raise ValueError('Missing/ambiguous navigation anchor')
    result = source.replace(ANCHOR, REPLACEMENT, 1)
    if result.replace(REPLACEMENT, ANCHOR, 1) != source:
        raise ValueError('Non-additive transformation')
    return result


if __name__ == '__main__':
    if len(sys.argv) != 3:
        raise SystemExit('Usage: python prepare_return.py ACCEPTED_INDEX OUTPUT_INDEX')
    source, target = map(Path, sys.argv[1:])
    result = transform(source.read_bytes())
    # Exclusive creation: never overwrite an existing product or source.
    with target.open('xb') as out:
        out.write(result)
    print(hashlib.sha256(result).hexdigest(), len(result))
