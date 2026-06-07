const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");
const path = require("path");

const config = getDefaultConfig(__dirname);

// Fix for Windows ESM loader issue
config.resolver = config.resolver || {};

// ─── Web: stub out native-only modules ───────────────────────────────────────
// react-native-maps uses native codegen that crashes the web bundler.
// We redirect it to an empty stub when bundling for web.
const nativeOnlyModules = [
  "react-native-maps",
];

const originalResolver = config.resolver.resolveRequest;

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === "web" && nativeOnlyModules.some((m) => moduleName === m || moduleName.startsWith(m + "/"))) {
    return {
      type: "sourceFile",
      filePath: path.resolve(__dirname, "stubs/react-native-maps.js"),
    };
  }
  if (originalResolver) {
    return originalResolver(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

// Ensure watchFolders use proper paths for Windows
if (config.watchFolders) {
  config.watchFolders = config.watchFolders.map(folder => 
    typeof folder === 'string' ? folder : folder
  );
}

module.exports = withNativeWind(config, {
  input: "./global.css",
  forceWriteFileSystem: true,
});
