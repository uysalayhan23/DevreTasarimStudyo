#!/usr/bin/env python3
"""Read-only comparison of the DTS owner's pre-K4 and post-K4 ZIPs.
Checks scope, preservation of dashboard routes, and exact accepted K4 HTML.
Not a browser, simulator or full-regression acceptance tool.
"""
import argparse, hashlib, json, re, zipfile
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path, PurePosixPath

PREFIX = 'Devre_Tasarim_Studyosu/'
INDEX = 'dist/index.html'
K4 = 'dist/lab-k4/index.html'
K4_SHA256 = '263f0a94637903ebac4327b89d7ab06a1eeeec5574ac19537b0a198882c50707'
ALLOWED = {INDEX, 'dist/studio.js', 'dist/tutorial-labs.js', K4}
MODES = ['control', 'building', 'panel', 'arduino']


def require(ok, message):
    if not ok:
        raise ValueError(message)


class Routes(HTMLParser):
    def __init__(self, data):
        super().__init__()
        self.links, self.ids, self.modes = Counter(), Counter(), []
        self.feed(data.decode('utf-8'))

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'a' and a.get('href'):
            self.links[a['href']] += 1
        if a.get('id'):
            self.ids[a['id']] += 1
        if a.get('data-new-mode'):
            self.modes.append(a['data-new-mode'])


def read_zip(path, expected_sha):
    require(hashlib.sha256(path.read_bytes()).hexdigest() == expected_sha,
            'ZIP identity mismatch: ' + str(path))
    with zipfile.ZipFile(path) as z:
        require(z.testzip() is None, 'CRC failure')
        data = {}
        for info in z.infolist():
            require(info.filename.startswith(PREFIX) and not info.is_dir(), 'Noncanonical member')
            name = info.filename[len(PREFIX):]
            require(name and '\\' not in name and not name.startswith('/') and
                    not any(x in ('', '.', '..') for x in name.split('/')) and
                    not (info.external_attr >> 16) & 0o170000 == 0o120000 and name not in data,
                    'Unsafe or duplicate member: ' + name)
            data[name] = z.read(info)
        return data


def audit(before, after):
    require(INDEX in before and INDEX in after and K4 in after, 'Missing dashboard or K4 product')
    removed = sorted(set(before) - set(after))
    added = sorted(set(after) - set(before))
    changed = sorted(p for p in before.keys() & after.keys() if before[p] != after[p])
    require(not removed and set(added) <= {K4}, 'Unexpected additions or removals')
    require(set(changed) <= ALLOWED, 'Non-LAB source changed: ' + ', '.join(set(changed) - ALLOWED))
    old, new, lab = Routes(before[INDEX]), Routes(after[INDEX]), Routes(after[K4])
    require(old.modes[:4] == MODES and new.modes == old.modes, 'Locked workshop modes changed')
    require(all(new.links[href] >= n for href, n in old.links.items()), 'Existing dashboard link lost')
    require(new.ids['labK4Entry'] == 1 and new.links['lab-k4/index.html'] == 1, 'K4 route missing or duplicated')
    require(hashlib.sha256(after[K4]).hexdigest() == K4_SHA256, 'K4 accepted HTML identity changed')
    require(lab.ids['dts-k4-return'] == 1 and lab.links['../index.html'] == 1, 'K4 return link invalid')
    return {'status': 'PASS: scope and static route preservation only',
            'before_files': len(before), 'after_files': len(after),
            'unchanged': len(before) - len(changed), 'changed': changed, 'added': added,
            'removed': removed, 'existing_dashboard_link_instances': sum(old.links.values()),
            'k4_html_sha256': K4_SHA256,
            'combined_native_windows_edge': 'NOT_RUN', 'full_regression': 'NOT_RUN'}


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('before', type=Path)
    p.add_argument('after', type=Path)
    p.add_argument('--before-sha256', required=True)
    p.add_argument('--after-sha256', required=True)
    a = p.parse_args()
    print(json.dumps(audit(read_zip(a.before, a.before_sha256), read_zip(a.after, a.after_sha256)),
                     ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
