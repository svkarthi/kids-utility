const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Ensure Three.js and GLB/audio asset extensions resolve cleanly on Metro (native & web).
config.resolver.assetExts = [
  ...new Set([...(config.resolver.assetExts || []), 'glb', 'gltf', 'wav', 'mp3']),
];

config.resolver.sourceExts = [
  ...new Set([...(config.resolver.sourceExts || []), 'cjs', 'mjs']),
];

module.exports = config;
