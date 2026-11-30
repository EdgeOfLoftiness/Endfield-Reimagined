import { cpSync, existsSync, readdirSync, rmSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const plugin = join(process.env.PENGU_DIR ?? 'C:\\Program Files\\Pengu Loader', 'plugins', 'Endfield Reimagined');
const app = join(plugin, 'app');
const dist = 'dist/ReimaginedLC';

if (!['index.js', 'index.js_'].some((f) => existsSync(join(plugin, f)))) throw new Error(`plugin not found at ${plugin}`);
if (!existsSync(join(dist, 'index.js'))) throw new Error('missing dist/ReimaginedLC: build it first (npm run build:endfield)');

const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? walk(path) : [path];
});

cpSync(dist, app, { recursive: true, force: true });
const wanted = new Set(walk(dist).map((f) => relative(dist, f)));
let removed = 0;
for (const file of walk(app)) {
  if (!wanted.has(relative(app, file))) {
    rmSync(file, { force: true });
    removed++;
  }
}
const prune = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      prune(path);
      if (!readdirSync(path).length) rmSync(path, { recursive: true, force: true });
    }
  }
};
prune(app);
console.log(`installed to ${app} (${wanted.size} files, ${removed} removed)`);
