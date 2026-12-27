import fs from 'node:fs';

const manifestPath = process.argv[2] || 'android/app/src/main/AndroidManifest.xml';
if (!fs.existsSync(manifestPath)) {
  console.error(`Manifest not found: ${manifestPath}`);
  process.exit(1);
}

let xml = fs.readFileSync(manifestPath, 'utf8');

const permissions = [
  'android.permission.SYSTEM_ALERT_WINDOW',
  'android.permission.FOREGROUND_SERVICE',
  'android.permission.FOREGROUND_SERVICE_SPECIAL_USE',
  'android.permission.WRITE_SETTINGS',
  'android.permission.CAMERA',
  'android.permission.ACCESS_NOTIFICATION_POLICY',
  'android.permission.POST_NOTIFICATIONS',
  'android.permission.ACCESS_WIFI_STATE',
  'android.permission.CHANGE_WIFI_STATE',
  'android.permission.BLUETOOTH',
  'android.permission.MODIFY_AUDIO_SETTINGS',
];

const permTags = permissions
  .filter((p) => !xml.includes(`android:name="${p}"`))
  .map((p) => `    <uses-permission android:name="${p}" />`)
  .join('\n');

if (permTags) {
  xml = xml.replace('</manifest>', `${permTags}\n</manifest>`);
}

if (!xml.includes('android.hardware.camera.flash')) {
  xml = xml.replace(
    '</manifest>',
    `    <uses-feature android:name="android.hardware.camera.flash" android:required="false" />\n</manifest>`
  );
}

const servicesBlock = `
        <service
            android:name=".LzShadeOverlayService"
            android:enabled="true"
            android:exported="false"
            android:foregroundServiceType="specialUse">
            <property
                android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE"
                android:value="Custom quick panel overlay triggered by top swipe gesture" />
        </service>

        <service
            android:name=".LzShadeAccessibilityService"
            android:exported="true"
            android:label="LzShade"
            android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE">
            <intent-filter>
                <action android:name="android.accessibilityservice.AccessibilityService" />
            </intent-filter>
            <meta-data
                android:name="android.accessibilityservice"
                android:resource="@xml/lzshade_accessibility_service" />
        </service>
`;

if (!xml.includes('android:name=".LzShadeOverlayService"')) {
  xml = xml.replace('</application>', `${servicesBlock}    </application>`);
}

fs.writeFileSync(manifestPath, xml, 'utf8');
console.log('Successfully patched AndroidManifest.xml with LzShade overlay & accessibility services.');
