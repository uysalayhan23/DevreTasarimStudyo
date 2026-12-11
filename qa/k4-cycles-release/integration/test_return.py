import hashlib
import pathlib
import subprocess
import sys
import tempfile
import unittest
from html.parser import HTMLParser
from prepare_return import BASE_SHA, ANCHOR, REPLACEMENT, transform

ROOT = pathlib.Path(__file__).parent
ORIGINAL = pathlib.Path(sys.argv.pop(1))
EXPECTED = '263f0a94637903ebac4327b89d7ab06a1eeeec5574ac19537b0a198882c50707'

class Navigation(HTMLParser):
    def __init__(self):
        super().__init__(); self.in_nav = False; self.links = []; self.buttons = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'nav': self.in_nav = True
        if self.in_nav and tag == 'a': self.links.append(a)
        if self.in_nav and tag == 'button': self.buttons.append(a)
    def handle_endtag(self, tag):
        if tag == 'nav': self.in_nav = False

class ReturnAcceptance(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.source = ORIGINAL.read_bytes()
        cls.candidate = transform(cls.source)
    def test_actual_candidate_identity(self):
        self.assertEqual(hashlib.sha256(self.source).hexdigest(), BASE_SHA)
        self.assertEqual(hashlib.sha256(self.candidate).hexdigest(), EXPECTED)
        self.assertEqual(self.candidate, (ROOT/'index.html').read_bytes())
    def test_reversible_byte_exact(self):
        self.assertEqual(self.candidate.replace(REPLACEMENT, ANCHOR, 1), self.source)
    def test_menu_return_and_existing_controls(self):
        p, q = Navigation(), Navigation()
        p.feed(self.source.decode()); q.feed(self.candidate.decode())
        self.assertEqual(p.buttons, q.buttons)
        self.assertEqual([b['data-page'] for b in q.buttons], ['motor','trafo','zigzag'])
        self.assertEqual(len(q.links), 1)
        link = q.links[0]; self.assertEqual(link['id'],'dts-k4-return')
        self.assertEqual(link['href'],'../index.html')
        self.assertNotIn('target', link)
        base = pathlib.PurePosixPath('dist/lab-k4/index.html')
        import posixpath
        self.assertEqual(posixpath.normpath(str(base.parent / link['href'])), 'dist/index.html')
    def test_original_scripts_untouched(self):
        self.assertEqual(self.source.split(b'<script>',1)[1], self.candidate.split(b'<script>',1)[1])
    def test_wrong_source_rejected(self):
        with self.assertRaises(ValueError): transform(self.source+b' ')
    def test_double_application_rejected(self):
        with self.assertRaises(ValueError): transform(self.candidate)
    def test_cli_no_overwrite(self):
        with tempfile.TemporaryDirectory() as d:
            p = pathlib.Path(d)/'existing.html'; p.write_bytes(b'keep')
            r = subprocess.run([sys.executable,str(ROOT/'prepare_return.py'),str(ORIGINAL),str(p)],capture_output=True)
            self.assertNotEqual(r.returncode,0); self.assertEqual(p.read_bytes(),b'keep')

if __name__ == '__main__': unittest.main(verbosity=2)
