import { chromium } from 'playwright';
import { mkdirSync } from 'fs';
import path from 'path';

const outDir = path.resolve('./video_capture/output');
const framesDir = path.resolve('./video_capture/output/frames');
mkdirSync(outDir, { recursive: true });
mkdirSync(framesDir, { recursive: true });

const WIDTH = 1280;
const HEIGHT = 720;

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: WIDTH, height: HEIGHT },
  recordVideo: { dir: outDir, size: { width: WIDTH, height: HEIGHT } }
});

const page = await context.newPage();
page.on('pageerror', () => {});
page.on('console', () => {});

console.log('=== Sound Garden Video Capture v2 ===');
await page.goto('https://synesthesia-one.vercel.app/', { waitUntil: 'networkidle', timeout: 30000 });
await page.waitForTimeout(3000);

console.log('1. Welcome screen...');
await page.screenshot({ path: `${framesDir}/01_welcome.png` });

// Start game
console.log('2. Starting game...');
await page.locator('button', { hasText: 'Start Growing' }).click();
await page.waitForTimeout(4000);
await page.screenshot({ path: `${framesDir}/02_game_start.png` });

// Extract seed positions from React fiber tree
async function getSeeds() {
  return await page.evaluate(() => {
    const allElements = document.querySelectorAll('*');
    for (const el of allElements) {
      const keys = Object.keys(el);
      for (const key of keys) {
        if (key.startsWith('__reactFiber$')) {
          let fiber = el[key];
          for (let i = 0; i < 200 && fiber; i++) {
            let hook = fiber.memoizedState;
            for (let j = 0; j < 30 && hook; j++) {
              const q = hook.memoizedState;
              if (q && typeof q === 'object' && q.seeds && Array.isArray(q.seeds)) {
                return q.seeds.map(s => ({ x: s.x, y: s.y, color: s.color, grown: s.grown }));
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
}

async function getGameState() {
  return await page.evaluate(() => {
    const body = document.body.innerText;
    const seedsMatch = body.match(/Seeds:\s*(\d+)\/(\d+)/);
    const scoreMatch = body.match(/Score:\s*([\d,]+)/);
    return {
      seedsGrown: seedsMatch ? parseInt(seedsMatch[1]) : 0,
      totalSeeds: seedsMatch ? parseInt(seedsMatch[2]) : 0,
      score: scoreMatch ? scoreMatch[1] : '0',
      hasLevelComplete: body.includes('Level Complete'),
      hasGameComplete: body.includes('Garden Complete')
    };
  });
}

// Get initial seeds
let seeds = await getSeeds();
console.log('3. Seeds found:', seeds.length, seeds.map(s => `(${Math.round(s.x)},${Math.round(s.y)})`).join(' '));

// Draw a stroke precisely through a seed position
async function growSeed(x, y) {
  const angle = Math.random() * Math.PI * 2;
  const len = 60 + Math.random() * 40;
  const sx = x - Math.cos(angle) * len;
  const sy = y - Math.sin(angle) * len;
  const ex = x + Math.cos(angle) * len;
  const ey = y + Math.sin(angle) * len;
  
  await page.mouse.move(sx, sy);
  await page.waitForTimeout(50);
  await page.mouse.down();
  
  const steps = 15;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    await page.mouse.move(
      Math.round(sx + (ex - sx) * t),
      Math.round(sy + (ey - sy) * t)
    );
    await page.waitForTimeout(25);
  }
  
  await page.mouse.up();
  await page.waitForTimeout(1000);
}

// Flowing artistic stroke through an area
async function artStroke(cx, cy, w, h) {
  const pts = [];
  const n = 4 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) {
    pts.push({
      x: cx + (Math.random() - 0.5) * w,
      y: cy + (Math.random() - 0.5) * h
    });
  }
  
  await page.mouse.move(pts[0].x, pts[0].y);
  await page.waitForTimeout(30);
  await page.mouse.down();
  
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i-1], cur = pts[i];
    for (let s = 1; s <= 6; s++) {
      const t = s / 6;
      await page.mouse.move(
        Math.round(prev.x + (cur.x - prev.x) * t),
        Math.round(prev.y + (cur.y - prev.y) * t)
      );
      await page.waitForTimeout(20);
    }
  }
  await page.mouse.up();
  await page.waitForTimeout(500);
}

// Grow each seed
console.log('4. Growing seeds...');
for (let i = 0; i < seeds.length; i++) {
  const s = seeds[i];
  console.log(`   Seed ${i+1}/${seeds.length} at (${Math.round(s.x)}, ${Math.round(s.y)})`);
  
  await growSeed(s.x, s.y);
  
  const state = await getGameState();
  console.log(`   -> Seeds: ${state.seedsGrown}/${state.totalSeeds}, Score: ${state.score}`);
  
  await page.screenshot({ path: `${framesDir}/03_seed_${i+1}.png` });
}

// Wait for effects
await page.waitForTimeout(1500);
await page.screenshot({ path: `${framesDir}/04_level_complete.png` });

const stateAfterGrow = await getGameState();
console.log('5. After growing all seeds:', stateAfterGrow);

// Handle level complete or draw more
if (stateAfterGrow.hasLevelComplete) {
  console.log('   Level complete! Clicking next...');
  await page.waitForTimeout(2000);
  await page.screenshot({ path: `${framesDir}/05_level_complete_overlay.png` });
  
  const nextBtn = page.locator('button', { hasText: /next/i });
  if (await nextBtn.count() > 0) {
    await nextBtn.click();
    await page.waitForTimeout(3000);
    
    // Level 2 seeds
    const seeds2 = await getSeeds();
    console.log(`6. Level 2: ${seeds2.length} seeds found`);
    await page.screenshot({ path: `${framesDir}/06_level2_start.png` });
    
    // Grow level 2 seeds  
    for (let i = 0; i < seeds2.length; i++) {
      console.log(`   Growing L2 seed ${i+1}/${seeds2.length}`);
      await growSeed(seeds2[i].x, seeds2[i].y);
      await page.screenshot({ path: `${framesDir}/07_l2_seed_${i+1}.png` });
    }
    
    await page.waitForTimeout(1500);
    const state2 = await getGameState();
    console.log('   Level 2 state:', state2);
    await page.screenshot({ path: `${framesDir}/08_level2_complete.png` });
    
    // Try level 3
    if (state2.hasLevelComplete) {
      await page.waitForTimeout(1500);
      const nextBtn2 = page.locator('button', { hasText: /next/i });
      if (await nextBtn2.count() > 0) {
        await nextBtn2.click();
        await page.waitForTimeout(3000);
        
        const seeds3 = await getSeeds();
        console.log(`7. Level 3: ${seeds3.length} seeds found`);
        await page.screenshot({ path: `${framesDir}/09_level3_start.png` });
        
        // Grow level 3 seeds (they have time limit so be quick)
        for (let i = 0; i < seeds3.length; i++) {
          console.log(`   Growing L3 seed ${i+1}/${seeds3.length}`);
          await growSeed(seeds3[i].x, seeds3[i].y);
        }
        
        await page.waitForTimeout(1500);
        await page.screenshot({ path: `${framesDir}/10_level3_progress.png` });
      }
    }
  }
} else {
  console.log('5b. Level not complete, drawing more...');
  // More artistic strokes
  for (let i = 0; i < 8; i++) {
    await artStroke(200 + Math.random() * 800, 100 + Math.random() * 500, 200, 150);
    await page.waitForTimeout(300);
  }
  await page.screenshot({ path: `${framesDir}/05_art_strokes.png` });
}

// Final frame
await page.waitForTimeout(2000);
await page.screenshot({ path: `${framesDir}/11_final.png` });
const finalState = await getGameState();
console.log('8. Final state:', finalState);

console.log('\n=== Capture Complete ===');
await context.close();
await browser.close();
