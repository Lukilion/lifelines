import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.lifelines.app',
  appName: 'Life Lines',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    cleartext: false,
  },
  android: {
    backgroundColor: '#EEF2F7',
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_lifelines',
      iconColor: '#C34AFD',
    },
  },
  ios: {
    backgroundColor: '#EEF2F7',
    contentInset: 'automatic',
  },
};

export default config;
