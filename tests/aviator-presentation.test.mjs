import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { createFlightProjection, FLIGHT_PATH_CYCLE } = require('../src/components/aviator/flightProjection.ts');
const root = path.resolve(import.meta.dirname, '..');

const atReferenceSeconds = (seconds, width = 416, height = 291) => createFlightProjection(Math.exp(seconds * 0.082), width, height);

test('la projection continue après 1,20x au lieu de rester figée', () => {
  const early = createFlightProjection(1.2, 416, 291);
  const later = createFlightProjection(2.2, 416, 291);
  assert.ok(later.planeX > early.planeX);
  assert.notEqual(later.planeY, early.planeY);
});

test('montée puis descente puis remontée douce du sommet sans changer la cote', () => {
  const start = atReferenceSeconds(1);
  const summit = atReferenceSeconds(7);
  const lower = atReferenceSeconds(10.9);
  const rebound = atReferenceSeconds(15.8);
  assert.ok(summit.planeY < start.planeY);
  assert.ok(lower.planeY > summit.planeY);
  assert.ok(rebound.planeY < lower.planeY);
  assert.ok(start.mRaw < summit.mRaw && summit.mRaw < lower.mRaw && lower.mRaw < rebound.mRaw);
});

test('les poses du graphe suivent le départ, le sommet et la baisse de la vidéo', () => {
  const start = createFlightProjection(1.25, 480, 336);
  const peak = createFlightProjection(1.74, 480, 336);
  const trough = createFlightProjection(2.37, 480, 336);
  const near = (actual, expected, tolerance) => assert.ok(Math.abs(actual - expected) <= tolerance, `${actual.toFixed(3)} != ${expected.toFixed(3)}`);
  near(start.planeX / 480, 0.40, 0.045);
  near(start.planeY / 336, 0.40, 0.055);
  near(peak.planeX / 480, 0.64, 0.045);
  near(peak.planeY / 336, 0.17, 0.07);
  near(trough.planeX / 480, 0.85, 0.045);
  near(trough.planeY / 336, 0.30, 0.08);
  near(start.points[0][1] / 336, 0.996, 0.01);
});

test('le mouvement revient et se répète jusqu’à 1 000× sans atteindre le bord', () => {
  const cycleMultiplier = Math.exp(FLIGHT_PATH_CYCLE * 0.082);
  const close = (actual, expected, tolerance) => assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} != ${expected}`);
  const trough = createFlightProjection(2.37, 480, 336);
  const returning = createFlightProjection(2.5, 480, 336);
  assert.ok(returning.planeX < trough.planeX);
  assert.ok(returning.planeY < trough.planeY);
  for (const multiplier of [1.25, 1.74, 2.37, 1000]) {
    const first = createFlightProjection(multiplier, 480, 336);
    const repeat = createFlightProjection(multiplier * cycleMultiplier, 480, 336);
    close(repeat.planeX / 480, first.planeX / 480, 0.002);
    close(repeat.planeY / 336, first.planeY / 336, 0.002);
  }
  for (const multiplier of [1.25, 1.74, 2.37, 4.48, 1000, 1e12]) {
    const point = createFlightProjection(multiplier, 480, 336);
    assert.ok(point.planeX >= 480 * 0.035 && point.planeX / 480 < 0.86);
    assert.ok(point.planeY >= 48 * (480 / 416) && point.planeY < 336);
  }
});

test('avion et courbe restent dans leurs marges pendant tous les vols testés', () => {
  for (const [width, height] of [[320, 156], [360, 224], [416, 340], [768, 360]]) {
    for (let seconds = 0; seconds <= 140; seconds += 0.25) {
      const projection = atReferenceSeconds(seconds, width, height);
      const assetScale = Math.max(0.78, Math.min(1.18, width / 416));
      assert.ok(projection.planeX >= width * 0.035 && projection.planeX <= width - 46 * assetScale);
      assert.ok(projection.planeY >= 48 * assetScale && projection.planeY <= height - 5);
      if (projection.points.length) {
        assert.deepEqual(projection.points.at(-1), [projection.planeX, projection.planeY]);
        for (let index = 1; index < projection.points.length; index += 1) {
          assert.ok(projection.points[index][0] >= projection.points[index - 1][0]);
          assert.ok(projection.points[index][1] <= projection.points[index - 1][1]);
        }
      }
    }
  }
});

test('la projection ne déclenche aucun pari et ne calcule ni crash ni gain', () => {
  const source = fs.readFileSync(path.join(root, 'src/components/aviator/flightProjection.ts'), 'utf8');
  assert.doesNotMatch(source, /placeBet|cashOut|computeCrashPoint|updateBalance|Math\.random/);
  const viewport = fs.readFileSync(path.join(root, 'src/components/aviator/GameViewport.tsx'), 'utf8');
  assert.doesNotMatch(viewport, /VISUAL_CURVE_CAP|Math\.min\(t, timeForMultiplier/);
  assert.match(viewport, /<Stop offset="1" stopColor="#A50A1D" stopOpacity="0\.68" \/>/);
});

test('le rectangle tourné du sprite complet reste dans le cadre dès le décollage', () => {
  const frames = [[0, 5], [2, 8], [4, 15], [6, 20], [8, 30], [10, 30], [12, 35], [14, 27], [18, 35]];
  const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const angle = time => {
    for (let i = 1; i < frames.length; i++) {
      const [t0, a0] = frames[i - 1]; const [t1, a1] = frames[i];
      if (time <= t1) return a0 + (a1 - a0) * ease((time - t0) / (t1 - t0));
    }
    return 35;
  };
  for (const [width, height] of [[320, 156], [360, 224], [416, 340], [768, 360]]) {
    const scale = Math.max(0.78, Math.min(1.18, width / 416));
    for (let seconds = 0; seconds <= 12; seconds += 0.1) {
      const p = atReferenceSeconds(seconds, width, height);
      const theta = (11.9 - angle(p.t)) * Math.PI / 180;
      const c = Math.cos(theta), s = Math.sin(theta);
      const centerX = p.planeX - (-29.5 * c - 13.3 * s) * scale;
      const centerY = p.planeY - (-29.5 * s + 13.3 * c) * scale;
      for (const x of [-30, 30]) for (const y of [-15, 15]) {
        const px = centerX + (x * c - y * s) * scale;
        const py = centerY + (x * s + y * c) * scale;
        assert.ok(px >= -1 && px <= width + 1 && py >= -1 && py <= height + 1, `${width}x${height} t=${seconds} corner=${px},${py}`);
      }
    }
  }
});

test('Aviator utilise son nouveau chargement et ne change pas les autres jeux', () => {
  const source = fs.readFileSync(path.join(root, 'src/app/xgame-loading.tsx'), 'utf8');
  assert.ok(source.includes("const isAviator = destination === '/aviator-game';"));
  assert.ok(source.includes("const isCrash = destination === '/crash';"));
  assert.ok(source.includes('const AVIATOR_CONNECTION_MS = 2500;'));
  assert.ok(source.includes('setTimeout(navigateToGame, AVIATOR_CONNECTION_MS)'));
  assert.ok(source.includes('const MIN_GAME_LOADING_MS = 300;'));
  assert.ok(source.includes('if (routeWasPrefetched && gameAssetsAlreadyReady)'));
  assert.doesNotMatch(source, /setInterval/);
  assert.ok(source.includes('isAviator ? <AviatorConnectionScreen'));
  const connection = fs.readFileSync(path.join(root, 'src/components/aviator/AviatorConnectionScreen.tsx'), 'utf8');
  assert.match(connection, /\[0, 1, 2\]\.map/);
  assert.match(connection, />Connexion<\/Text>/);
  assert.doesNotMatch(connection, /Animated\.loop/);
});

test('les deux panneaux Aviator restent montés et compacts sur écran court', () => {
  const screen = fs.readFileSync(path.join(root, 'src/components/aviator/AviatorGameScreen.tsx'), 'utf8');
  const panel = fs.readFileSync(path.join(root, 'src/components/aviator/BetPanel.tsx'), 'utf8');
  assert.equal((screen.match(/compact=\{compactLayout\}/g) || []).length, 2);
  assert.match(screen, /removeClippedSubviews=\{false\}/);
  for (const label of ['Miser', 'Annuler', 'Encaisser', 'Auto']) assert.ok(panel.includes(`"${label}"`) || panel.includes(`>${label}</Text>`));
  assert.match(panel, /\[100, 200, 500, 1000\]/);
  assert.match(panel, /onPress=\{handleAction\}/);
});

test('Encaisser apparaît pour une mise active en vol et chaque panneau cible son propre pari', () => {
  const screen = fs.readFileSync(path.join(root, 'src/components/aviator/AviatorGameScreen.tsx'), 'utf8');
  const panel = fs.readFileSync(path.join(root, 'src/components/aviator/BetPanel.tsx'), 'utf8');
  const hook = fs.readFileSync(path.join(root, 'src/components/aviator/useAviatorGame.ts'), 'utf8');

  assert.match(panel, /phase === "flying" && bet && bet\.cashedOutAt === null[\s\S]*?label: "Encaisser"/);
  assert.match(panel, /phase === "flying" && !bet[\s\S]*?label: "Miser"/);
  assert.match(screen, /bet=\{bets\[0\]\}[\s\S]*?onCashOut=\{\(\) => cashOut\(0\)\}[\s\S]*?bet=\{bets\[1\]\}[\s\S]*?onCashOut=\{\(\) => cashOut\(1\)\}/);
  assert.match(hook, /if \(isFlying && crashNotYet\) \{[\s\S]*?betsRef\.current\[index\] = \{ amount, cashedOutAt: null, active: true \}[\s\S]*?setBets\(\[\.\.\.betsRef\.current\]\)/);
});

test('le bouton compact Aviator reprend la largeur de la maquette sans modifier ses actions', () => {
  const panel = fs.readFileSync(path.join(root, 'src/components/aviator/BetPanel.tsx'), 'utf8');
  assert.match(panel, /mainBtn:\s*\{[\s\S]*?flexGrow:\s*1\.15,[\s\S]*?flexShrink:\s*1,[\s\S]*?flexBasis:\s*0/);
  assert.match(panel, /compactMainBtn:\s*\{\s*flexGrow:\s*0,\s*flexShrink:\s*0,\s*flexBasis:\s*"55%"/);
  assert.match(panel, /const \[amount, setAmount\] = useState\(25\)/);
  assert.match(panel, /quickBtn:\s*\{[\s\S]*?flexBasis:\s*"47%"/);
  assert.match(panel, /compactQuickBtn:\s*\{ flexBasis:\s*"47%"/);
  assert.match(panel, /onPress=\{handleAction\}/);
  assert.match(panel, /backgroundColor: mainBtn\.bg/);
  assert.match(panel, /\[100, 200, 500, 1000\]/);
});
