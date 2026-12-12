import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { createHash } from "node:crypto";
import test from "node:test";
import {
  rewriteWebIconFontUrls,
  webIconFontBundleName,
  webIconFontPublicName,
} from "../scripts/web-icon-font-assets.mjs";

const prefix = "/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/";
const hash = "b4eb097d35f44ed943676fd56f6bdc51";

test("Web font URLs work with both quote styles and retain their fingerprint", () => {
  for (const quote of ['"', "'"]) {
    const input = `module.exports=${quote}${prefix}Ionicons.${hash}.ttf${quote};`;
    assert.equal(rewriteWebIconFontUrls(input), `module.exports=${quote}/fonts/expo-icons/Ionicons.${hash}.ttf${quote};`);
  }
});

test("All shipped icon-family naming forms are supported", () => {
  for (const name of ["Ionicons", "MaterialIcons", "MaterialCommunityIcons", "FontAwesome5_Solid", "FontAwesome6_Brands", "SimpleLineIcons"]) {
    assert.equal(rewriteWebIconFontUrls(`"${prefix}${name}.${hash}.ttf"`), `"/fonts/expo-icons/${name}.${hash}.ttf"`);
  }
});

test("Workspace and pnpm export paths are normalized", () => {
  for (const pathPrefix of [
    prefix.replace("/assets/node_modules/", "/assets/___onexbet/node_modules/"),
    prefix.replace("/assets/node_modules/", "/assets/node_modules/.pnpm/icons/node_modules/"),
  ]) {
    assert.equal(rewriteWebIconFontUrls(`"${pathPrefix}Ionicons.${hash}.ttf"`), `"/fonts/expo-icons/Ionicons.${hash}.ttf"`);
  }
});

test("Unrelated fonts, images and external URLs are unchanged", () => {
  for (const value of [
    '"/assets/fonts/Roboto.ttf"',
    `"${prefix}Ionicons.${hash}.png"`,
    `"${prefix}Ionicons.ttf"`,
    `"https://example.com${prefix}Ionicons.${hash}.ttf"`,
  ]) assert.equal(rewriteWebIconFontUrls(value), value);
});

test("Web rewriting is idempotent", () => {
  const once = rewriteWebIconFontUrls(`"${prefix}Ionicons.${hash}.ttf"`);
  assert.equal(rewriteWebIconFontUrls(once), once);
});

test("Copied font filename matches its actual bytes", () => {
  const bytes = Buffer.from("font bytes remain unchanged");
  assert.equal(webIconFontPublicName("Ionicons.ttf", bytes), `Ionicons.${createHash("md5").update(bytes).digest("hex")}.ttf`);
  assert.throws(() => webIconFontPublicName("font.png", bytes), /TrueType/);
});

test("Changed JavaScript gets a new stable cache fingerprint", () => {
  const source = "module.exports='/fonts/expo-icons/Ionicons.ttf';";
  const oldName = `entry-${hash}.js`;
  const name = webIconFontBundleName(oldName, source);
  assert.notEqual(name, oldName);
  assert.equal(name, webIconFontBundleName(name, source));
  assert.notEqual(name, webIconFontBundleName(oldName, source + "\n"));
  assert.match(name, /^entry-[a-f0-9]{32}\.js$/);
});

test("Non-JavaScript input cannot be renamed as a bundle", () => {
  assert.throws(() => webIconFontBundleName("index.html", ""), /JavaScript/);
});
