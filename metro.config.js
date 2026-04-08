const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Ensure .cjs files are resolved (some ESM-only packages need this)
config.resolver.sourceExts.push('cjs');

module.exports = config;
