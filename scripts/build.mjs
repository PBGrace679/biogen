import { cp, mkdir, rm, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
const root = process.cwd();
const dist = resolve(root, 'dist');
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
for (const file of ['index.html', 'styles.css', 'app.js', 'calculations.js', 'manifest.webmanifest']) {
  await cp(resolve(root, file), resolve(dist, file));
}
await cp(resolve(root, 'public'), dist, { recursive: true });
const htmlPath = resolve(dist, 'index.html');
let html = await readFile(htmlPath, 'utf8');
html = html.replace('href="/styles.css"', 'href="./styles.css"')
           .replace('src="/app.js"', 'src="./app.js"')
           .replace('href="/manifest.webmanifest"', 'href="./manifest.webmanifest"')
           .replaceAll('href="/icons/', 'href="./icons/')
           .replaceAll('src="/icons/', 'src="./icons/')
           .replace("register('/sw.js')", "register('./sw.js')");
await writeFile(htmlPath, html);
console.log('BioGen production build created in ./dist');
