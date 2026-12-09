import lighthouse from 'lighthouse';
import { launch } from 'chrome-launcher';

async function runLighthouse() {
  const chrome = await launch({
    chromePath: 'C:\\Users\\MW71L0-USer\\AppData\\Local\\ms-playwright\\chromium-1255\\chrome-win64\\chrome.exe',
    chromeFlags: ['--headless', '--no-sandbox', '--disable-gpu'],
  });

  const options = {
    logLevel: 'info',
    output: 'json',
    onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
    port: chrome.port,
  };

  const runnerResult = await lighthouse('http://127.0.0.1:4322/', options);

  console.log('Lighthouse scores:');
  console.log('Performance:', runnerResult.lhr.categories.performance.score * 100);
  console.log('Accessibility:', runnerResult.lhr.categories.accessibility.score * 100);
  console.log('Best Practices:', runnerResult.lhr.categories['best-practices'].score * 100);
  console.log('SEO:', runnerResult.lhr.categories.seo.score * 100);

  // Save full report
  const fs = await import('fs');
  fs.writeFileSync('./lighthouse-report-desktop.json', JSON.stringify(runnerResult.lhr, null, 2));

  await chrome.kill();
}

runLighthouse().catch(console.error);