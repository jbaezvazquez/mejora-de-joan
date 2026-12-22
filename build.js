// Generates the English and Spanish resume PDFs from their HTML sources. Requires Playwright.
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');

const files = [
  ['resume.html', 'Joan_Baez_Resume.pdf'],
  ['resume.es.html', 'Joan_Baez_Resume_ES.pdf'],
];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const [source, output] of files) {
    await page.goto(pathToFileURL(path.join(__dirname, source)).href);
    await page.pdf({ path: path.join(__dirname, output), preferCSSPageSize: true });
  }
  await browser.close();
})();
