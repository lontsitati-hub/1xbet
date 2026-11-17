import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("dist/client");
const tags = {
  manifest: '<link rel="manifest" href="/manifest.webmanifest">',
  appleIcon:
    '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">',
  appleCapable: '<meta name="apple-mobile-web-app-capable" content="yes">',
  appleTitle: '<meta name="apple-mobile-web-app-title" content="1xbet.cm">',
  mobileCapable: '<meta name="mobile-web-app-capable" content="yes">',
  themeColor: '<meta name="theme-color" content="#03346D">',
};

async function collectHtml(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await collectHtml(file)));
    else if (entry.isFile() && entry.name.endsWith(".html")) files.push(file);
  }
  return files;
}

const htmlFiles = await collectHtml(root);
if (htmlFiles.length === 0) {
  throw new Error(`No exported HTML pages found in ${root}`);
}

let changed = 0;
for (const file of htmlFiles) {
  let html = await readFile(file, "utf8");
  const additions = [];
  if (!/href=["']\/manifest\.webmanifest["']/i.test(html)) {
    additions.push(tags.manifest);
  }
  if (!/href=["']\/apple-touch-icon\.png["']/i.test(html)) {
    additions.push(tags.appleIcon);
  }
  if (!/name=["']apple-mobile-web-app-capable["']/i.test(html)) {
    additions.push(tags.appleCapable);
  }
  if (!/name=["']apple-mobile-web-app-title["']/i.test(html)) {
    additions.push(tags.appleTitle);
  }
  if (!/name=["']mobile-web-app-capable["']/i.test(html)) {
    additions.push(tags.mobileCapable);
  }
  if (!/name=["']theme-color["']/i.test(html)) {
    additions.push(tags.themeColor);
  }
  if (additions.length === 0) continue;

  const headTag = /<head(?:\s[^>]*)?>/i;
  if (!headTag.test(html)) {
    throw new Error(`Exported HTML has no <head>: ${file}`);
  }
  html = html.replace(headTag, (match) => `${match}${additions.join("")}`);
  await writeFile(file, html);
  changed += 1;
}

console.log(`PWA metadata present in ${htmlFiles.length} exported HTML pages (${changed} updated).`);
