import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("..", import.meta.url);

test("le manifeste PWA demande un affichage standalone sans fond blanc", async () => {
  const manifest = JSON.parse(await readFile(new URL("public/manifest.webmanifest", root), "utf8"));
  assert.equal(manifest.display, "standalone");
  assert.ok(manifest.display_override.includes("standalone"));
  assert.equal(manifest.background_color, "#101820");
  assert.equal(manifest.theme_color, "#03346D");
});

test("l’injection PWA couvre le viewport et l’encoche iOS", async () => {
  const source = await readFile(new URL("scripts/inject-pwa-meta.mjs", root), "utf8");
  assert.match(source, /viewport-fit=cover/);
  assert.match(source, /apple-mobile-web-app-status-bar-style/);
  assert.match(source, /html,body,#root/);
  assert.match(source, /background:#101820/);
});
