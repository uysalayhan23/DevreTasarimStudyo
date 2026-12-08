#!/usr/bin/env python3
"""Rebuild a frozen SEN candidate from existing, reachable Git objects.
No checkout, branch/ref changes, network, source duplication or product publication.
Requires a Git object database containing the pinned base commit.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import shutil
import subprocess
import tempfile


def run(repo, *args, data=None, env=None):
    return subprocess.check_output(['git', '-C', str(repo), *args], input=data, env=env)


def valid(path):
    parts = path.split('/')
    if any(p in ('', '.', '..', '.git') for p in parts) or '\\' in path or '\0' in path:
        raise ValueError('Unsafe Git path: ' + repr(path))
    return path


def rows(repo, tree):
    result = {}
    for raw in run(repo, 'ls-tree', '-r', '-l', '-z', tree).split(b'\0'):
        if not raw:
            continue
        meta, name = raw.split(b'\t', 1)
        mode, typ, sha, size = meta.decode('ascii').split()
        path = valid(name.decode('utf-8'))
        if typ != 'blob' or mode not in ('100644', '100755') or path in result:
            raise ValueError('Unsupported or repeated entry: ' + path)
        result[path] = (mode, sha, int(size))
    return result


def restore(repo, manifest, output):
    base = manifest['base_head']
    base_tree = run(repo, 'rev-parse', base + '^{tree}').decode().strip()
    if base_tree != manifest['base_tree']:
        raise ValueError('Base tree mismatch')
    original = rows(repo, base_tree)
    if len(original) != manifest['base_count']:
        raise ValueError('Base count mismatch')
    # All candidate blobs must already be reachable at the pinned base.
    reachable = {(sha, size) for _, sha, size in original.values()}
    expected = original.copy()
    index_rows = []
    seen = set()
    allowed = set(manifest['replace_only'])
    for item in manifest['overlay']:
        path = valid(item['path'])
        mode, sha, size = item['mode'], item['blob'], item['bytes']
        if path in seen or mode not in ('100644', '100755') or (sha, size) not in reachable:
            raise ValueError('Unreachable, invalid or repeated overlay: ' + path)
        seen.add(path)
        if path in original and path not in allowed:
            raise ValueError('Existing path outside replacement scope: ' + path)
        expected[path] = (mode, sha, size)
        index_rows.append(f'{mode} {sha}\t{path}'.encode('utf-8') + b'\0')
    if seen & original.keys() != allowed or len(expected) != manifest['candidate_count']:
        raise ValueError('Overlay scope/count mismatch')
    output = Path(output).absolute()
    if output.exists() or output.is_symlink():
        raise FileExistsError(str(output))
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='sen-index-') as td:
        env = dict(os.environ, GIT_INDEX_FILE=str(Path(td) / 'index'))
        run(repo, 'read-tree', base_tree, env=env)
        run(repo, 'update-index', '-z', '--index-info', data=b''.join(index_rows), env=env)
        tree = run(repo, 'write-tree', env=env).decode().strip()
        if tree != manifest['candidate_tree'] or rows(repo, tree) != expected:
            raise ValueError('Combined tree mismatch')
    stage = Path(tempfile.mkdtemp(prefix='.sen-stage-', dir=output.parent))
    total = 0
    try:
        with subprocess.Popen(['git', '-C', str(repo), 'cat-file', '--batch'], stdin=subprocess.PIPE, stdout=subprocess.PIPE) as proc:
            for path, (mode, sha, size) in sorted(expected.items()):
                proc.stdin.write((sha + '\n').encode('ascii'))
                proc.stdin.flush()
                header = proc.stdout.readline().decode('ascii').strip().split()
                if header != [sha, 'blob', str(size)]:
                    raise ValueError('Object header mismatch: ' + path)
                data = proc.stdout.read(size)
                if len(data) != size or proc.stdout.read(1) != b'\n':
                    raise ValueError('Truncated object: ' + path)
                if hashlib.sha1(f'blob {size}\0'.encode() + data).hexdigest() != sha:
                    raise ValueError('Object hash mismatch: ' + path)
                target = stage / path
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(data)
                target.chmod(0o755 if mode == '100755' else 0o644)
                total += size
            proc.stdin.close()
            if proc.wait() != 0:
                raise ValueError('git cat-file failed')
        if output.exists() or output.is_symlink():
            raise FileExistsError(str(output))
        stage.rename(output)
    except BaseException:
        shutil.rmtree(stage, ignore_errors=True)
        raise
    return {'tree': tree, 'files': len(expected), 'bytes': total,
            'source_integrity': 'PASS', 'product_acceptance': 'NOT_RUN'}


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('repo', type=Path)
    ap.add_argument('manifest', type=Path)
    ap.add_argument('output', type=Path)
    args = ap.parse_args()
    print(json.dumps(restore(args.repo, json.loads(args.manifest.read_text(encoding='utf-8')), args.output), ensure_ascii=False))
