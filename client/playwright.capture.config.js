import base from './playwright.config.js';

// FINAL-04: screenshot capture only (AC-75 matrix). Not part of `npm run test:e2e`.
export default { ...base, testDir: './capture', outputDir: '../.local/capture-results' };
