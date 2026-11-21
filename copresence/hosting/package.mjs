import { cp, mkdir, readFile, readdir, unlink } from 'node:fs/promises';
import path from 'node:path';

const release = path.resolve('.next/standalone');
// Next can copy local dotenv files into its standalone directory.
for (const entry of await readdir(release, { withFileTypes: true })) {
  if (entry.isFile() && /^\.env(?:\.|$)/.test(entry.name)) await unlink(path.join(release, entry.name));
}
for (const directory of ['public', 'projects', 'writings', '.next/static']) {
  await cp(directory, path.join(release, directory), { recursive: true });
}
const { routes } = JSON.parse(await readFile('.next/prerender-manifest.json', 'utf8'));
for (const [route, settings] of Object.entries(routes)) {
  if (settings.routeType !== 'page' || settings.initialRevalidateSeconds !== false ||
      settings.initialStatus || route.startsWith('/_') || route === '/') continue;
  const target = path.join(release, 'static-html', route + '.html');
  await mkdir(path.dirname(target), { recursive: true });
  await cp(path.join('.next/server/app', route + '.html'), target);
}

await mkdir(path.join(release, 'hosting'), { recursive: true });
await cp('hosting/start.cjs', path.join(release, 'hosting/start.cjs'));
await cp('node_modules/ws', path.join(release, 'node_modules/ws'), { recursive: true });
