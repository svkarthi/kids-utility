import fs from 'fs';
import path from 'path';

const ROOT = path.resolve(__dirname, '..');

function readProjectFile(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

describe('Android & Hermes regression guards', () => {
  test('metro.config.js resolves "three" to pure ESM build (never three.cjs with process.emitWarning)', () => {
    const metroConfig = require(path.join(ROOT, 'metro.config.js'));
    const resolveRequest = metroConfig?.resolver?.resolveRequest;
    expect(typeof resolveRequest).toBe('function');

    const resolved = resolveRequest({}, 'three', 'android');
    expect(resolved.type).toBe('sourceFile');
    expect(resolved.filePath.replace(/\\/g, '/')).toContain('three/build/three.module.js');
    expect(resolved.filePath).not.toContain('three.cjs');
  });

  test('index.ts imports gesture-handler first and loads Hermes polyfills before App', () => {
    const indexSrc = readProjectFile('index.ts');
    const lines = indexSrc.trim().split('\n');
    expect(lines[0]).toContain('react-native-gesture-handler');
    expect(lines[1]).toContain('hermesPolyfills');

    const polySrc = readProjectFile('src/core/bootstrap/hermesPolyfills.ts');
    expect(polySrc).toContain('emitWarning');
  });

  test('MathIslandsCanvas.native.tsx disables antialias (avoids msaaSamples: 4 crash on expo-gl)', () => {
    const canvasSrc = readProjectFile(
      'src/features/mathIslands/world/MathIslandsCanvas.native.tsx',
    );
    expect(canvasSrc).toContain('antialias: false');
    expect(canvasSrc).not.toContain('antialias: true');
    expect(canvasSrc).toContain('ErrorBoundary');
  });

  test('RootNavigator.tsx lazy-loads 3D screens and avoids Stack.Screen orientation: "landscape"', () => {
    const navSrc = readProjectFile('src/core/navigation/RootNavigator.tsx');
    expect(navSrc).toContain('lazy(');
    expect(navSrc).toContain('ErrorBoundary');
    expect(navSrc).not.toMatch(/orientation:\s*['"]landscape['"]/);
  });

  test('app.json keeps unused expo-audio recording & background service permissions disabled', () => {
    const appJson = JSON.parse(readProjectFile('app.json'));
    const plugins: unknown[] = appJson.expo.plugins ?? [];
    const audioEntry = plugins.find(
      (entry) => Array.isArray(entry) && entry[0] === 'expo-audio',
    ) as [string, Record<string, boolean>] | undefined;

    expect(audioEntry).toBeDefined();
    expect(audioEntry![1].recordAudioAndroid).toBe(false);
    expect(audioEntry![1].enableBackgroundPlayback).toBe(false);
    expect(audioEntry![1].enableBackgroundRecording).toBe(false);
  });

  test('android-build.yml runs zipalign, apksigner V1+V2+V3 verify, and targets arm64-v8a', () => {
    const wf = readProjectFile('.github/workflows/android-build.yml');
    expect(wf).toContain('arm64-v8a');
    expect(wf).toContain('zipalign');
    expect(wf).toContain('apksigner');
    expect(wf).toContain('apksigner" verify');
    expect(wf).toContain('--v1-signing-enabled true');
    expect(wf).toContain('--v2-signing-enabled true');
    expect(wf).toContain('--v3-signing-enabled true');
  });

  test('app.json registers withProguardRules to keep ExpoView (GLView) constructors under R8', () => {
    const appJson = JSON.parse(readProjectFile('app.json'));
    const plugins: unknown[] = appJson.expo.plugins ?? [];
    expect(plugins).toContain('./plugins/withProguardRules');

    const pluginSrc = readProjectFile('plugins/withProguardRules.js');
    expect(pluginSrc).toContain('-keep class expo.modules.**');
    expect(pluginSrc).toContain('expo.modules.kotlin.views.ExpoView');
    expect(pluginSrc).toContain('public <init>(android.content.Context, expo.modules.kotlin.AppContext)');
  });
});
