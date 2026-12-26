const fs = require('fs');
const path = require('path');
const { withDangerousMod } = require('expo/config-plugins');

const RULES_MARKER = '# Kids Utility R8/ProGuard keep rules for Expo Modules & GLView';

const PROGUARD_RULES = `
${RULES_MARKER}
# SimpleViewManagerWrapper uses reflection to look up (Context, AppContext) constructors.
# NOTE: expo.modules.gl.GLView extends android.view.TextureView (NOT ExpoView), so it needs
# an explicit keep rule in addition to the ExpoView rule below.
# TODO(stabilization): narrow the broad expo.modules.** rule after device matrix verification.
-keep class expo.modules.gl.GLView {
    public <init>(android.content.Context, expo.modules.kotlin.AppContext);
    *;
}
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
