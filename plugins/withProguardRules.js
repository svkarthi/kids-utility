const fs = require('fs');
const path = require('path');
const { withDangerousMod } = require('expo/config-plugins');

const RULES_MARKER = '# Kids Utility R8/ProGuard keep rules for Expo Modules & GLView';

const PROGUARD_RULES = `
${RULES_MARKER}
# SimpleViewManagerWrapper uses reflection to look up (Context, AppContext) constructors
# on Expo module views such as expo.modules.gl.GLView.
-keep class expo.modules.** { *; }
-keepclassmembers class expo.modules.** {
    public <init>(...);
}
-keepclassmembers class * extends expo.modules.kotlin.views.ExpoView {
    public <init>(android.content.Context, expo.modules.kotlin.AppContext);
}
`;

function withProguardRules(config) {
  return withDangerousMod(config, [
    'android',
    async (modConfig) => {
      const proguardPath = path.join(
        modConfig.modRequest.platformProjectRoot,
        'app',
        'proguard-rules.pro',
      );
      const existing = fs.existsSync(proguardPath) ? fs.readFileSync(proguardPath, 'utf8') : '';
      if (!existing.includes(RULES_MARKER)) {
        fs.writeFileSync(proguardPath, `${existing.trimEnd()}\n${PROGUARD_RULES}\n`, 'utf8');
      }
      return modConfig;
    },
  ]);
}

module.exports = withProguardRules;
