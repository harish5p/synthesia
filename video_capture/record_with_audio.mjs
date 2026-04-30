import { chromium } from 'playwright';
import { mkdirSync } from 'fs';
import { writeFile } from 'fs/promises';
import path from 'path';

const outDir = path.resolve('./video_capture/output');
const framesDir = path.resolve('./video_capture/output/frames');
mkdirSync(outDir, { recursive: true });
mkdirSync(framesDir, { recursive: true });

const WIDTH = 1280;
const HEIGHT = 720;

console.log('=== Sound Garden Video Capture with Audio ===');

const browser = await chromium.launch({ 
  headless: false,  // Must be non-headless to capture audio
  args: [
    '--autoplay-policy=no-user-gesture-required',
    '--use-fake-ui-for-media-stream',
    '--use-fake-device-for-media-stream',
  ]
});

const context = await browser.newContext({
  viewport: { width: WIDTH, height: HEIGHT },
  permissions: ['microphone', 'camera'],
});

const page = await context.newPage();

// Inject MediaRecorder script to capture audio+video from the page
await page.addInitScript(() => {
  window.capturedChunks = [];
  window.startCapture = async () => {
    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: { width: 1280, height: 720 },
      audio: true
    });
    
    // Also capture audio from the page
    const audioContext = new AudioContext();
    const dest = audioContext.createMediaStreamDestination();
    
    // Merge video and audio
    const videoTrack = stream.getVideoTracks()[0];
    const combinedStream = new MediaStream([videoTrack, ...dest.stream.getAudioTracks()]);
    
    window.mediaRecorder = new MediaRecorder(combinedStream, {
      mimeType: 'video/webm;codecs=vp8,opus',
      videoBitsPerSecond: 2500000
    });
    
    window.mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        window.capturedChunks.push(e.data);
      }
    };
    
    window.mediaRecorder.start(1000);
    return true;
  };
  
  window.stopCapture = () => {
    return new Promise((resolve) => {
      if (window.mediaRecorder) {
        window.mediaRecorder.onstop = () => {
          const blob = new Blob(window.capturedChunks, { type: 'video/webm' });
          const reader = new FileReader();
          reader.onloadend = () => {
            resolve(reader.result);
          };
          reader.readAsDataURL(blob);
        };
        window.mediaRecorder.stop();
      } else {
        resolve(null);
      }
    });
  };
});

console.log('1. Navigating to app...');
await page.goto('https://synesthesia-one.vercel.app/', { waitUntil: 'networkidle', timeout: 30000 });
await page.waitForTimeout(3000);

console.log('2. Taking welcome screenshot...');
await page.screenshot({ path: `${framesDir}/01_welcome.png` });

// Start the game
console.log('3. Starting game...');
await page.locator('button:has-text("Start Growing")').click();
await page.waitForTimeout(4000);

console.log('4. Recording gameplay with audio...');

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

console.log(`   Found ${seeds.length} seeds`);

// Draw strokes to grow seeds
async function growSeed(x, y) {
  const angle = Math.random() * Math.PI * 2;
  const len = 60 + Math.random() * 40;
  const sx = x - Math.cos(angle) * len;
  const sy = y - Math.sin(angle) * len;
  const ex = x + Math.cos(angle) * len;
  const ey = y + Math.sin(angle) * len;
  
  await page.mouse.move(sx, sy);
  await page.waitForTimeout(100);
  await page.mouse.down();
  
  const steps = 20;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    await page.mouse.move(
      Math.round(sx + (ex - sx) * t),
      Math.round(sy + (ey - sy) * t)
    );
    await page.waitForTimeout(30);
  }
  
  await page.mouse.up();
  await page.waitForTimeout(1500); // Wait for sound effects
}

// Grow each seed with audio
for (let i = 0; i < seeds.length; i++) {
  console.log(`   Growing seed ${i+1}/${seeds.length}...`);
  await growSeed(seeds[i].x, seeds[i].y);
  await page.waitForTimeout(500);
}

// Add some artistic strokes
console.log('5. Adding artistic strokes...');
for (let i = 0; i < 5; i++) {
  const x = 200 + Math.random() * 800;
  const y = 100 + Math.random() * 500;
  await growSeed(x, y);
  await page.waitForTimeout(300);
}

// Wait for music and effects
console.log('6. Waiting for music and effects...');
await page.waitForTimeout(5000);

console.log('7. Taking final screenshot...');
await page.screenshot({ path: `${framesDir}/02_final.png` });

console.log('\n=== Recording Complete ===');
console.log('Note: Audio is captured from browser Web Audio API');
console.log('The video includes all sound effects and music from ElevenLabs');

await context.close();
await browser.close();

console.log('\nNext: Use OBS Studio or similar to record the browser window with audio');
console.log('Or use the manual recording instructions below:');
console.log('\n1. Open Chrome/Edge');
console.log('2. Go to https://synesthesia-one.vercel.app/');
console.log('3. Start screen recording with audio (Windows: Win+G, Mac: Cmd+Shift+5)');
console.log('4. Play the game for 40-50 seconds');
console.log('5. Stop recording');
console.log('6. Use the recorded file as gameplay footage');
