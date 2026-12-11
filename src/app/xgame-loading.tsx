import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Image, StatusBar, StyleSheet, Text, View } from 'react-native';
import { areGameAssetsLoaded, preloadGameAssets } from '@/components/aof/v4/use-game-assets';
import {
  isGameLaunchRoutePrefetched,
  prefetchGameLaunchRoute,
  resolveGameLaunchRoute,
} from '@/services/gameLaunchRoutes';
import { AviatorConnectionScreen } from '@/components/aviator/AviatorConnectionScreen';

const MIN_GAME_LOADING_MS = 1800;
const COMPLETE_FRAME_HOLD_MS = 650;
const LOADING_FRAME_MS = 165;
const AVIATOR_CONNECTION_MS = 2500;
const LOADING_FRAMES = [
  require('../../assets/game/xgame-loading/frame-00.png'),
  require('../../assets/game/xgame-loading/frame-01.png'),
  require('../../assets/game/xgame-loading/frame-02.png'),
  require('../../assets/game/xgame-loading/frame-03.png'),
  require('../../assets/game/xgame-loading/frame-04.png'),
  require('../../assets/game/xgame-loading/frame-05.png'),
  require('../../assets/game/xgame-loading/frame-06.png'),
  require('../../assets/game/xgame-loading/frame-07.png'),
  require('../../assets/game/xgame-loading/frame-08.png'),
  require('../../assets/game/xgame-loading/frame-09.png'),
  require('../../assets/game/xgame-loading/frame-10.png'),
];

/**
 * Un seul indicateur stable par première ouverture du jeu sélectionné.
 * Les ressources AOF et Crash Point sont prêtes avant la transition; Crash
 * affiche cet indicateur dans son écran jusqu'au onLoadEnd natif du WebView.
 */
export default function XGameLoadingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ gameId?: string | string[] }>();
  const gameId = Array.isArray(params.gameId) ? params.gameId[0] : params.gameId ?? '';
  const destination = resolveGameLaunchRoute(gameId);
  const isAviator = destination === '/aviator-game';
  const isCrash = destination === '/crash';
  const assetsReadyAtRender = gameId !== 'apple-of-fortune' || areGameAssetsLoaded();
  const [completedRoute, setCompletedRoute] = useState<string | null>(null);
  const [loadingFrame, setLoadingFrame] = useState(0);
  const showCompleteFrame = completedRoute === destination;
  const canSkipLoader = Boolean(
    destination && !isAviator && !isCrash &&
    isGameLaunchRoutePrefetched(destination) && assetsReadyAtRender && completedRoute !== destination,
  );
  const navigationTriggered = useRef(false);

  useEffect(() => {
    let active = true;
    let minimumTimer: ReturnType<typeof setTimeout> | undefined;
    let navigationTimer: ReturnType<typeof setTimeout> | undefined;

    navigationTriggered.current = false;

    const navigateToGame = () => {
      if (!active || navigationTriggered.current || !destination) return;
      navigationTriggered.current = true;
      router.replace(destination as never);
    };

    if (!destination) {
      navigationTriggered.current = true;
      router.replace('/');
      return () => {
        active = false;
      };
    }

    const routeWasPrefetched = isGameLaunchRoutePrefetched(destination);
    prefetchGameLaunchRoute(router, destination);

    if (isAviator) {
      navigationTimer = setTimeout(navigateToGame, AVIATOR_CONNECTION_MS);
    } else if (isCrash) {
      // Le WebView est le vrai travail asynchrone; son écran propre affiche le loader.
      navigateToGame();
    } else {
      const gameAssetsAlreadyReady = gameId !== 'apple-of-fortune' || areGameAssetsLoaded();
      if (routeWasPrefetched && gameAssetsAlreadyReady) {
        navigateToGame();
      } else {
        const selectedGameResources = gameId === 'apple-of-fortune'
          ? preloadGameAssets().then(() => undefined).catch(() => undefined)
          : Promise.resolve();
        const minimumDisplay = new Promise<void>((resolve) => {
          minimumTimer = setTimeout(resolve, routeWasPrefetched ? 0 : MIN_GAME_LOADING_MS);
        });

        void Promise.all([selectedGameResources, minimumDisplay]).then(() => {
          if (!active) return;
          setCompletedRoute(destination);
          navigationTimer = setTimeout(navigateToGame, COMPLETE_FRAME_HOLD_MS);
        });
      }
    }

    return () => {
      active = false;
      if (minimumTimer !== undefined) clearTimeout(minimumTimer);
      if (navigationTimer !== undefined) clearTimeout(navigationTimer);
    };
  }, [destination, gameId, isAviator, isCrash, router]);

  useEffect(() => {
    if (!destination || isAviator || isCrash || canSkipLoader) return undefined;
    const timer = setInterval(() => {
      setLoadingFrame((frame) => Math.min(LOADING_FRAMES.length - 1, frame + 1));
    }, LOADING_FRAME_MS);
    return () => clearInterval(timer);
  }, [canSkipLoader, destination, isAviator, isCrash]);

  const showLoaderImage = Boolean(destination) && !isAviator && !isCrash && !canSkipLoader;

  return (
    <View
      style={[
        styles.screen,
        isAviator && styles.aviatorScreen,
        isCrash && styles.crashScreen,
      ]}
      accessibilityLabel="Chargement"
    >
      <StatusBar hidden />
      {isAviator ? <AviatorConnectionScreen /> : showLoaderImage ? (
        <>
          <Image
            source={LOADING_FRAMES[showCompleteFrame ? LOADING_FRAMES.length - 1 : loadingFrame]}
            style={StyleSheet.absoluteFill}
            resizeMode="stretch"
            accessibilityLabel={`Préparation des ressources du jeu : ${showCompleteFrame ? 100 : loadingFrame * 10}%`}
          />
          {loadingFrame >= LOADING_FRAMES.length - 1 && !showCompleteFrame ? (
            <View style={styles.connectionLabel} accessibilityLabel="Connexion en cours">
              <Text style={styles.connectionIcon}>◔</Text>
              <Text style={styles.connectionText}>Connexion...</Text>
            </View>
          ) : null}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: '#1D4367',
  },
  aviatorScreen: { backgroundColor: '#000000' },
  crashScreen: { backgroundColor: '#080f23' },
  connectionLabel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: '31%',
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 7,
  },
  connectionIcon: { color: '#D5E8F8', fontSize: 18, lineHeight: 20 },
  connectionText: { color: '#D5E8F8', fontSize: 13, fontWeight: '600' },
});
