/**
 * Konfigurasi Capacitor untuk membungkus CetakStudio sebagai APK Android.
 * Jalankan:
 *   npm run build
 *   npx cap add android
 *   npx cap sync android
 *   npx cap open android
 */
const capacitorConfig = {
  appId: 'id.cetakstudio.app',
  appName: 'CetakStudio',
  webDir: 'dist',
  bundledWebRuntime: false,
  server: {
    androidScheme: 'https',
    cleartext: false,
  },
  android: {
    backgroundColor: '#E8E4DC',
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      backgroundColor: '#FAF8F4',
      showSpinner: false,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#FAF8F4',
    },
  },
};

export default capacitorConfig;
