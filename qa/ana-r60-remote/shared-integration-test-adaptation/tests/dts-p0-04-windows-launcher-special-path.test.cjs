'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const launcher = fs.readFileSync(path.join(root, 'BASLAT.bat'), 'utf8');

test('launcher avoids expanding extracted or browser paths inside CMD parenthesized launch blocks', () => {
  assert.match(launcher, /if exist "%INDEX%" goto :index_found/i);
  assert.match(launcher, /^:index_found$/im);
  assert.match(launcher, /if not defined BROWSER goto :try_default_html/i);
  assert.match(launcher, /^:try_default_html$/im);
  assert.doesNotMatch(launcher, /if defined BROWSER\s*\(/i);
  assert.match(launcher, /^start "" "%BROWSER%" --new-window "%INDEX%"$/im);
});

test('launcher retains visible per-stage fallback failure diagnostics', () => {
  assert.match(launcher, /UYARI: Tarayici baslatma hatasi/i);
  assert.match(launcher, /Yedek acilis.*HTML/i);
  assert.match(launcher, /Yedek acilis.*PowerShell/i);
  assert.match(launcher, /:launch_error/i);
  assert.doesNotMatch(launcher,/^\s*pause\s*$/im);
  assert.match(launcher,/echo Acilis tanisi: tarayici penceresi dogrulanamadi[^\r\n]*\r?\nexit \/b 7/i);
});

const windowsTest = process.platform === 'win32' ? test : test.skip;

windowsTest('CMD opens correct package smoke and rejects missing/stale package under (1) & directory', t => {
  const fixtureRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'DTS (1) & path-'));
  t.after(() => fs.rmSync(fixtureRoot, { recursive: true, force: true }));

  const dist = path.join(fixtureRoot, 'dist');
  fs.mkdirSync(dist);
  fs.copyFileSync(path.join(root, 'BASLAT.bat'), path.join(fixtureRoot, 'BASLAT.bat'));
  const index = path.join(dist, 'index.html');
  const studio = path.join(dist, 'studio.js');

  const run = () => spawnSync('cmd.exe', ['/d', '/c', 'call BASLAT.bat'], {
    cwd: fixtureRoot,
    env: { ...process.env, DTS_LAUNCHER_TEST: '1' },
    input: '\n',
    encoding: 'utf8',
    timeout: 15000,
    windowsHide: true
  });

  fs.writeFileSync(index, '<div id="arduino-card"></div><div id="tutorial-card"></div>');
  fs.writeFileSync(studio, 'window.DTSStudio = {};');
  const good = run();
  assert.equal(good.error, undefined);
  assert.equal(good.status, 0, good.stdout + good.stderr);
  assert.match(good.stdout, /DTS_LAUNCHER_SMOKE_OK/);

  fs.rmSync(index);
  const missing = run();
  assert.equal(missing.status, 2, missing.stdout + missing.stderr);
  assert.match(missing.stdout, /HATA: dist\\index\.html bulunamadi/);

  fs.writeFileSync(index, '<div id="arduino-card"></div>');
  const stale = run();
  assert.equal(stale.status, 3, stale.stdout + stale.stderr);
  assert.match(stale.stdout, /HATA: Bu klasor guncel/);

  fs.writeFileSync(index, '<div id="arduino-card"></div><div id="tutorial-card"></div>');
  fs.rmSync(studio);
  const missingStudio = run();
  assert.equal(missingStudio.status, 3, missingStudio.stdout + missingStudio.stderr);
  assert.match(missingStudio.stdout, /HATA: Bu klasor guncel/);
});
