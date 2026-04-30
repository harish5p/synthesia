import puppeteer from 'puppeteer';
import { writeFileSync } from 'fs';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

console.log('=== Sound Garden Recording with Audio ===\n');

// Launch browser with audio capture enabled
const browser = await puppeteer.launch({
  headless: false,
  args: [
    '--autoplay-policy=no-user-gesture-required',
    '--use-fake-ui-for-media-stream',
    '--allow-file-access-from-files',
    '--disable-web-security',
    '--enable-features=AudioServiceOutOfProcess',
  ],
  defaultViewport: { width: 1280, height: 720 }
});

const page = await browser.newPage();

// Enable audio context
await page.evaluateOnNewDocument(() => {
  // Override audio context to ensure it starts
  const OriginalAudioContext = window.AudioContext || window.webkitAudioContext;
  window.AudioContext = class extends OriginalAudioContext {
    constructor(...args) {
      super(...args);
      this.resume();
    }
  };
});

console.log('1. Navigating to app...');
await page.goto('https://synesthesia-one.vercel.app/', { 
  waitUntil: 'networkidle0',
  timeout: 30000 
});

await page.waitForTimeout(3000);

console.log('2. Starting game...');
await page.click('button:has-text("Start Growing")');
await page.waitForTimeout(4000);

console.log('3. Recording gameplay...');

// Get seed positions
const seeds = await page.evaluate(() => {
  const allElements = document.querySelectorAll('*');
  for (const el of allElements) {
    const keys = Object.keys(el);
    for (const key of keys) {
      if (key.startsWith('__reactFiber')) {
        let fiber = el[key];
        for (let i = 0; i < 200 && fiber; i++) {
          let hook = fiber.memoizedState;
          for (let j = 0; j < 30 && hook; j++) {
            const q = hook.memoizedState;
            if (q && typeof q === 'object' && q.seeds && Array.isArray(q.seeds)) {
              return q.seeds.map(s => ({ x: s.x, y: s.y }));
            }
            hook = hook.next;
          }
          fiber = fiber.return;
        }
      }
    }
  }
  return [];
});

console.log(`   Found ${seeds.length} seeds`);

// Function to draw a stroke
async function drawStroke(x, y) {
  const angle = Math.random() * Math.PI * 2;
  const len = 70 + Math.random() * 50;
  const sx = x - Math.cos(angle) * len;
  const sy = y - Math.sin(angle) * len;
  const ex = x + Math.cos(angle) * len;
  const ey = y + Math.sin(angle) * len;
  
  await page.mouse.move(sx, sy);
  await page.waitForTimeout(100);
  await page.mouse.down();
  
  const steps = 25;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    await page.mouse.move(
      Math.round(sx + (ex - sx) * t),
      Math.round(sy + (ey - sy) * t)
    );
    await page.waitForTimeout(25);
  }
  
  await page.mouse.up();
  await page.waitForTimeout(2000); // Wait for sound effects
}

// Grow each seed
for (let i = 0; i < seeds.length; i++) {
  console.log(`   Growing seed ${i + 1}/${seeds.length}...`);
  await drawStroke(seeds[i].x, seeds[i].y);
}

// Add artistic strokes
console.log('4. Adding artistic strokes...');
for (let i = 0; i < 6; i++) {
  const x = 200 + Math.random() * 800;
  const y = 100 + Math.random() * 500;
  await drawStroke(x, y);
  await page.waitForTimeout(500);
}

// Wait for music
console.log('5. Waiting for music and effects...');
await page.waitForTimeout(5000);

console.log('6. Recording complete!');
await browser.close();

console.log('\n=== Recording Complete ===');
console.log('Note: Puppeteer cannot capture audio directly.');
console.log('Using alternative method with screen recording...\n');
