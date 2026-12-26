const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Ensure Three.js and GLB/audio asset extensions resolve cleanly on Metro (native & web).
config.resolver.assetExts = [
  ...new Set([...(config.resolver.assetExts || []), 'glb', 'gltf', 'wav', 'mp3']),
];

config.resolver.sourceExts = [
  ...new Set([...(config.resolver.sourceExts || []), 'cjs', 'mjs']),
];

// Three.js 0.188's CJS wrapper calls `process.emitWarning(...)`, which is undefined in Hermes
// and crashes Android on load. Always resolve `three` to its pure ESM entry.
const threeModulePath = path.resolve(__dirname, 'node_modules/three/build/three.module.js');
const prevResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'three') {
    return {
      filePath: threeModulePath,
      type: 'sourceFile',
    };
  }
  if (prevResolveRequest) {
    return prevResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
