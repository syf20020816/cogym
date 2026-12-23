import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.cogym.app',
  appName: 'cogym',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
