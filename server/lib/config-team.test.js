'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { execFileSync } = require('child_process');

test('a space or line break pasted along with the team password is ignored', () => {
  const out = execFileSync(process.execPath, ['-e', "process.stdout.write(JSON.stringify(require('./server/config').team.password))"], {
    env: { ...process.env, TEAM_PASSWORD: ' gunung “tinggi” 3726\n' },
  });
  assert.strictEqual(JSON.parse(out), 'gunung “tinggi” 3726');
});
