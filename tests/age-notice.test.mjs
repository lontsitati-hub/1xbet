import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const root = path.resolve(import.meta.dirname, '..');
const component = fs.readFileSync(path.join(root, 'src/components/AgeNotice.tsx'), 'utf8');
const layout = fs.readFileSync(path.join(root, 'src/app/_layout.tsx'), 'utf8');
const language = fs.readFileSync(path.join(root, 'src/services/appLanguage.ts'), 'utf8');

test('l’avertissement d’âge bloque l’application et ne se ferme que par J’accepte', () => {
  assert.match(component, /backgroundColor: 'rgba\(30, 38, 50, 0\.48\)'/);
  assert.match(component, /accessibilityViewIsModal/);
  assert.match(component, /t\('ageNoticeTitle'\)/);
  assert.match(component, /t\('ageNoticeMessage'\)/);
  assert.match(component, /onPress=\{onAccept\}/);
  assert.match(component, /t\('ageNoticeAccept'\)/);
  assert.match(component, /Animated\.loop\(/);
  assert.match(component, /backgroundColor: '#8EA7F1'/);
  assert.match(component, /infoDot/);
  assert.match(component, /infoStem/);
  assert.match(component, /maxWidth: 380/);
  assert.doesNotMatch(component, /onPress=\{.*onClose/);
});

test('la modale est montée au niveau global après le déverrouillage', () => {
  assert.match(layout, /const \[ageNoticeVisible, setAgeNoticeVisible\] = useState\(false\)/);
  assert.match(layout, /setAgeNoticeVisible\(isUnlocked\)/);
  assert.match(layout, /<AgeNotice visible=\{ageNoticeVisible\} onAccept=\{\(\) => setAgeNoticeVisible\(false\)\} \/>/);
  assert.match(language, /ageNoticeTitle: \{ fr: 'Attention', en: 'Attention' \}/);
  assert.match(language, /ageNoticeAccept: \{ fr: "J'accepte", en: 'I accept' \}/);
});
