// Generates Joan_Baez_Resume.pdf from resume.html. Requires Playwright.
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(pathToFileURL(path.join(__dirname, 'resume.html')).href);
  await page.pdf({ path: path.join(__dirname, 'Joan_Baez_Resume.pdf'), preferCSSPageSize: true });
  await browser.close();
})();
