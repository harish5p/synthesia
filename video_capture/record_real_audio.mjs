import puppeteer from 'puppeteer';
import { exec } from 'child_process';
import { promisify } from 'util';
import { writeFileSync } from 'fs';

const execAsync = promisify(exec);

console.log('=== Recording Sound Garden with Real Audio ===\n');

// Start ffmpeg screen recording in background
console.log('1. Starting screen recording with ffmpeg...');
const ffmpegProcess = exec(
  'ffmpeg -video_size 1280x720 -framerate 25 -f x11grab -i :99 ' +
  '-f pulse -i default ' +
  '-c:v libx264 -preset ultrafast -crf 18 ' +
  '-c:a aac -b:a 192k ' +
  '-t 50 ' +
  'video_capture/output/gameplay_real_audio.mp4',
  (error, stdout, stderr) => {
    if (error && !error.killed) {
      console.error('FFmpeg error:', error);
    }
  }
);

// Give ffmpeg time to start
await new Promise(resolve => setTimeout(resolve, 2000));

console.log('2. Launching browser...');
const browser = await puppeteer.launch({
  headless: false,
  args: [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--autoplay-policy=no-user-gesture-required',
    '--window-size=1280,720',
    '--window-position=0,0',
  ],
  defaultViewport: { width: 1280, height: 720 }
});

const page = await browser.newPage();

console.log('3. Navigating to app...');
await page.goto('https://synesthesia-one.vercel.app/', { 
  waitUntil: 'networkidle0',
  timeout: 30000 
});

await page.waitForTimeout(3000);

console.log('4. Starting game...');
await page.click('button:has-text("Start Growing")');
await page.waitForTimeout(4000);

console.log('5. Playing game with audio...');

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
  await page.waitForTimeout(2500); // Wait for sound effects to play
}

// Grow each seed slowly to capture audio
for (let i = 0; i < seeds.length; i++) {
  console.log(`   Growing seed ${i + 1}/${seeds.length}...`);
  await drawStroke(seeds[i].x, seeds[i].y);
}

// Add artistic strokes
console.log('6. Adding artistic strokes...');
for (let i = 0; i < 6; i++) {
  const x = 200 + Math.random() * 800;
  const y = 100 + Math.random() * 500;
  await drawStroke(x, y);
}

// Wait for music to play
console.log('7. Waiting for music...');
await page.waitForTimeout(8000);

console.log('8. Stopping recording...');
await browser.close();

// Stop ffmpeg
ffmpegProcess.kill('SIGINT');

await new Promise(resolve => setTimeout(resolve, 3000));

console.log('\n✅ Recording complete!');
console.log('File: video_capture/output/gameplay_real_audio.mp4');
console.log('\nNote: This method requires X11 display and PulseAudio');
console.log('For Windows, use the manual recording method with Win+G');
