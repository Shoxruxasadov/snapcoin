const fs = require('fs');
const path = require('path');
const appJsonPath = path.join(__dirname, '..', 'app.json');
try {
  const appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf8'));
  if (appJson.expo.ios) {
    const n = parseInt(appJson.expo.ios.buildNumber || '1', 10);
    appJson.expo.ios.buildNumber = String(n + 1);
    console.log(`iOS buildNumber -> ${appJson.expo.ios.buildNumber}`);
  }
  if (appJson.expo.android) {
    const n = parseInt(appJson.expo.android.versionCode || 1, 10);
    appJson.expo.android.versionCode = n + 1;
    console.log(`Android versionCode -> ${appJson.expo.android.versionCode}`);
  }
  fs.writeFileSync(appJsonPath, JSON.stringify(appJson, null, 2) + '\n', 'utf8');
  console.log('Build version updated');
} catch (e) {
  console.error('Failed to bump build version:', e.message);
  process.exit(1);
}
