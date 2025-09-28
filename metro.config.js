// Learn more https://docs.expo.io/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

/** @type {import('expo/metro-config').MetroConfig} */
// eslint-disable-next-line no-undef
const config = getDefaultConfig(__dirname);

config.resolver.sourceExts.push('sql'); // <--- add this

// Resolve platform-specific modules
config.resolver.platforms = ['web', 'ios', 'android', 'native'];

// Add resolver to ignore SQLite modules on web
config.resolver.resolverMainFields = ['react-native', 'browser', 'main'];
config.resolver.alias = {
  ...(config.resolver.alias || {}),
};

// Add platform-specific resolver function
const originalResolver = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  // Block expo-sqlite on web platform
  if (platform === 'web' && (
    moduleName === 'expo-sqlite' ||
    moduleName.includes('expo-sqlite') ||
    moduleName.includes('wa-sqlite')
  )) {
    return {
      type: 'empty',
    };
  }

  // Use original resolver for everything else
  if (originalResolver) {
    return originalResolver(context, moduleName, platform);
  }

  return context.resolveRequest(context, moduleName, platform);
};

module.exports = withNativeWind(config, {
  input: './global.css',
  inlineRem: false,
  components: {
    SafeAreaProvider: false,
    SafeAreaView: false
  }
});
