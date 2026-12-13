import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile, access } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);

test('package entry points match the library build', async () => {
    const pkg = JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'));
    for (const path of [pkg.main, pkg.module, pkg.exports['./styles.css']]) {
        await access(resolve(root, path));
    }
    const esm = await import(pkg.name);
    const commonjs = require(pkg.name);
    assert.equal(typeof esm.ParadataBuilder, 'function');
    assert.equal(typeof commonjs.ParadataBuilder, 'function');
});

test('built demo and guide link to existing local pages and assets', async () => {
    const site = resolve(root, 'docs');
    for (const page of ['index.html', 'documentation/index.html']) {
        const path = resolve(site, page);
        const html = await readFile(path, 'utf8');
        for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
            const href = match[1];
            if (/^(?:https?:|#|data:)/.test(href)) continue;
            const [pathname, fragment] = href.split('#');
            const target = resolve(dirname(path), pathname);
            await access(target);
            if (fragment && target.endsWith('.html')) {
                const source = target === resolve(site, 'index.html')
                    ? resolve(root, 'demo/main.jsx')
                    : target;
                const content = await readFile(source, 'utf8');
                assert.ok(content.includes(`id="${fragment}"`), `${href} has no target`);
            }
        }
    }
});
