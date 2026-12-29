'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

/**
 * Vercel and Netlify pack only the files they can see being used. Their packer
 * does not know the "module-sync" kind of entry, which Node 22 prefers, so a
 * package with one arrives without the very file Node then asks for, and the
 * whole API fails to start. Everything works locally, so only this test tells.
 *
 * If it fails after an update: keep the older version with "overrides" in
 * package.json (as for get-intrinsic), or test the packed API before deploying.
 */
test('no package the API uses has an entry the hosts forget to pack', () => {
  const root = path.join(__dirname, '..');
  const { packages } = JSON.parse(fs.readFileSync(path.join(root, 'package-lock.json'), 'utf-8'));
  const risky = Object.entries(packages)
    .filter(([dir, p]) => dir && !p.dev && fs.existsSync(path.join(root, dir, 'package.json')))
    .filter(([dir]) => JSON.stringify(JSON.parse(fs.readFileSync(path.join(root, dir, 'package.json'), 'utf-8')).exports ?? '').includes('"module-sync"'))
    .map(([dir]) => dir);
  assert.deepStrictEqual(risky, []);
});
