const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// حزمة المصحف تضم 604 صورة محلية؛ عامل واحد يخفف ذروة الذاكرة عند الفهرسة والبناء.
config.maxWorkers = 1;

module.exports = withNativeWind(config, {
  input: "./global.css",
  // Force write CSS to file system instead of virtual modules
  // This fixes iOS styling issues in development mode
  forceWriteFileSystem: true,
});
