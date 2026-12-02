"""Verify the immutable 1690-blob SC146 source ZIP without network access."""
import argparse
import hashlib
from pathlib import Path, PurePosixPath
import zipfile

COMMIT = '890d9c9b3cb1a9d5562460404e1cb52e8ecbb662'
TREE = '5bc547b0e3bbbcdda9a284db0f5d7b38b4869b2e'
MANIFEST = '97d5266bf068b613db762e900d44731c65bbe77d82ef4029825d9bd4e8316d65'
PREFIX = 'DevreTasarimStudyo-' + COMMIT + '/'

def git_hash(kind, payload):
    return hashlib.sha1(kind.encode() + b' ' + str(len(payload)).encode() + b'\0' + payload).hexdigest()

def tree_hash(blobs):
    nodes = {}
    for path, sha in blobs.items():
        node = nodes
        parts = path.split('/')
        for part in parts[:-1]:
            node = node.setdefault(part, {})
        node[parts[-1]] = sha
    def digest(node):
        entries = []
        for name, value in node.items():
            is_dir = isinstance(value, dict)
            label = name.encode('utf-8')
            sha = digest(value) if is_dir else value
            entries.append((label + (b'/' if is_dir else b''), (b'40000' if is_dir else b'100644') + b' ' + label + b'\0' + bytes.fromhex(sha)))
        return git_hash('tree', b''.join(value for _, value in sorted(entries)))
    return digest(nodes)

def verify(archive, manifest):
    raw = manifest.read_bytes()
    if hashlib.sha256(raw).hexdigest() != MANIFEST:
        raise ValueError('Target manifest SHA256 mismatch')
    expected = {path: sha for sha, path in (line.split('\t', 1) for line in raw.decode().splitlines())}
    actual = {}
    with zipfile.ZipFile(archive) as z:
        if z.testzip() is not None:
            raise ValueError('ZIP CRC mismatch')
        for info in z.infolist():
            if info.is_dir():
                continue
            if not info.filename.startswith(PREFIX):
                raise ValueError('Unexpected source prefix')
            path = info.filename[len(PREFIX):]
            parts = PurePosixPath(path).parts
            if not parts or path.startswith('/') or '\\' in path or any(p in ('..', '.git') for p in parts) or path in actual:
                raise ValueError('Unsafe or duplicate source path: ' + path)
            sha = git_hash('blob', z.read(info))
            if expected.get(path) != sha:
                raise ValueError('Unexpected or mismatched blob: ' + path)
            actual[path] = sha
    if actual != expected or len(actual) != 1690:
        raise ValueError('Incomplete source tree')
    root = tree_hash(actual)
    if root != TREE:
        raise ValueError('Git root tree mismatch: ' + root)
    print('SC146_FULL_SOURCE_PASS blobs=1690 root=' + root + ' crc=PASS')

if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('archive', type=Path)
    p.add_argument('manifest', type=Path)
    a = p.parse_args()
    verify(a.archive, a.manifest)
