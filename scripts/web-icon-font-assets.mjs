import { createHash } from "node:crypto";

const iconFontAsset = /(["'])\/assets\/(?:[^"'\s]*\/)?node_modules\/@expo\/vector-icons\/build\/vendor\/react-native-vector-icons\/Fonts\/([A-Za-z0-9_-]+\.[a-fA-F0-9]{32}\.ttf)\1/g;

export function rewriteWebIconFontUrls(source) {
  return source.replace(iconFontAsset, (_match, quote, fileName) =>
    `${quote}/fonts/expo-icons/${fileName}${quote}`,
  );
}

export function webIconFontPublicName(fileName, bytes) {
  if (!fileName.endsWith(".ttf")) {
    throw new Error(`Expected a TrueType font, received ${fileName}`);
  }
  const hash = createHash("md5").update(bytes).digest("hex");
  return `${fileName.slice(0, -4)}.${hash}.ttf`;
}

export function webIconFontBundleName(fileName, source) {
  if (!fileName.endsWith(".js")) {
    throw new Error(`Expected a JavaScript bundle, received ${fileName}`);
  }
  const stem = fileName.slice(0, -3).replace(/-[a-fA-F0-9]{32}$/, "");
  const hash = createHash("md5").update(source).digest("hex");
  return `${stem}-${hash}.js`;
}
