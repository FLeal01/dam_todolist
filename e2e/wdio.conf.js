import path from 'node:path';

export const config = {
  runner: 'local',
  specs: ['./specs/**/*.e2e.js'],
  maxInstances: 1,
  capabilities: [{
    platformName: 'Android',
    'appium:automationName': 'UiAutomator2',
    'appium:app': path.resolve('../android/app/build/outputs/apk/release/app-release.apk'),
  }],
  services: ['appium'],
  framework: 'mocha',
  reporters: ['spec'],
  waitforTimeout: 15000,
  mochaOpts: { timeout: 120000 },
};
