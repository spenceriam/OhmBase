/**
 * Renders every gauntlet case in the real OhmBase app (running `next start`)
 * and saves a browser screenshot of the canvas as visual proof.
 *
 * Usage:
 *   npx tsx gauntlet/screenshots.ts --url http://localhost:9012
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { GAUNTLET_CASES } from './corpus';
import { generateValidatedSchematic } from '@/lib/ai/pipeline';
import { layoutSchematic } from '@/lib/layout';

const require = createRequire('/tmp/opencode/pw/');
const { chromium } = require('playwright-core');

const EXECUTABLE = `${process.env.HOME}/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`;

async function main() {
  const args = process.argv.slice(2);
  let url = 'http://localhost:9012';
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--url') url = args[++i];
  }

  const outDir = path.resolve(process.cwd(), 'gauntlet', 'screenshots');
  fs.mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch({
    executablePath: EXECUTABLE,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2 });

  for (const testCase of GAUNTLET_CASES) {
    // Same pipeline as the gauntlet: fixture responses -> validation/repair loop
    let attemptIndex = 0;
    const pipeline = await generateValidatedSchematic(
      { description: testCase.prompt },
      {
        maxAttempts: 3,
        callModel: async () => {
          const responses = testCase.fixtureResponses;
          const response = responses[Math.min(attemptIndex, responses.length - 1)];
          attemptIndex++;
          return response;
        },
      }
    );
    if (pipeline.errors.length > 0) {
      throw new Error(`${testCase.id}: pipeline still has validation errors: ${pipeline.errors.join('; ')}`);
    }
    const { components, connections } = layoutSchematic(pipeline.schematic);

    await page.goto(url, { waitUntil: 'networkidle' });
    await page.evaluate((state: unknown) => {
      localStorage.setItem('ohmbase_project_state', JSON.stringify(state));
    }, { components, connections });
    await page.reload({ waitUntil: 'networkidle' });
    // Hide app chrome (toast + prompt box) so the screenshot shows the diagram
    await page.addStyleTag({ content: '.status-message, .prompt-container { display: none !important; }' });
    await page.waitForSelector('#schematic-canvas .wire', { state: 'attached', timeout: 15000 });
    await page.waitForTimeout(2000); // let fade-in animations finish

    const file = path.join(outDir, `${testCase.id}.png`);
    await page.locator('#schematic-canvas').screenshot({ path: file });
    const hopCount = connections.length; // wires rendered; hop detail in report
    console.log(`[shot] ${testCase.id} -> ${file} (${components.length} components, ${connections.length} wires)`);
  }

  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
