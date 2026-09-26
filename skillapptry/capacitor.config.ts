import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'online.skillera.app',
  appName: 'SkillEra',
  webDir: 'www',
  overrideUserAgent: 'Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Mobile Safari/537.36',
  server: {
    url: 'https://www.skillera.sbs',
    cleartext: true
  }
};

export default config;
