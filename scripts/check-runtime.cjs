const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const profile = require('../runtime-profile.json');
const pkg = require('../package.json');
const lock = require('../package-lock.json');

for (const [name, pin] of Object.entries(profile.libraries)) {
    assert.equal(pkg.devDependencies[name], pin.source, `${name}: package.json pin changed`);
    assert.equal(lock.packages[''].devDependencies[name], pin.source, `${name}: lockfile root pin changed`);
    const locked = lock.packages[`node_modules/${name}`];
    assert.ok(locked, `${name}: missing lock entry`);
    if (pin.revision) assert.equal(locked.resolved.split('#').pop(), pin.revision, `${name}: runtime revision changed`);
    if (pin.version) assert.equal(locked.version, pin.version, `${name}: runtime version changed`);
    const installed = path.join(root, 'node_modules', name, 'package.json');
    if (process.argv.includes('--installed')) {
        assert.ok(fs.existsSync(installed), `${name}: dependency was not installed on this build runner`);
        assert.equal(JSON.parse(fs.readFileSync(installed, 'utf8')).version, locked.version, `${name}: installed version mismatch`);
    }
}
for (const [name, entry] of Object.entries(lock.packages)) {
    if (entry.resolved?.startsWith('git+')) assert.match(entry.resolved, /#[a-f0-9]{40}$/, `${name}: unlocked Git dependency`);
}
console.log(`Runtime pins verified: ${profile.name}`);
