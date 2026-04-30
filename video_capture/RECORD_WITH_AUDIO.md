# Recording Sound Garden with Audio

The Playwright recording doesn't capture system audio. Here are the best methods to record gameplay with sound:

## Method 1: Windows Game Bar (Easiest - Windows)

1. **Open the game**:
   ```bash
   # Open in your default browser
   start https://synesthesia-one.vercel.app/
   ```

2. **Start recording**:
   - Press `Win + G` to open Xbox Game Bar
   - Click the Record button (or press `Win + Alt + R`)
   - Make sure "Record audio" is enabled

3. **Play the game**:
   - Click "Start Growing"
   - Draw strokes to grow seeds (aim for 40-50 seconds of gameplay)
   - Let the music and sound effects play

4. **Stop recording**:
   - Press `Win + Alt + R` again
   - Video saved to: `C:\Users\<YourName>\Videos\Captures\`

5. **Find your video**:
   - Open File Explorer → Videos → Captures
   - The file will be named like `Sound Garden - Google Chrome 2026-04-30 10-30-45.mp4`

## Method 2: OBS Studio (Best Quality - All Platforms)

### Setup (One-time)

1. **Download OBS Studio**: https://obsproject.com/download
2. **Install and open OBS**
3. **Add Browser Source**:
   - Click `+` under Sources
   - Select "Browser"
   - Name it "Sound Garden"
   - URL: `https://synesthesia-one.vercel.app/`
   - Width: 1280, Height: 720
   - Check "Control audio via OBS"
   - Click OK

4. **Configure Audio**:
   - In Audio Mixer, make sure "Browser" is not muted
   - Adjust volume slider if needed

5. **Configure Output**:
   - Settings → Output
   - Recording Quality: "High Quality, Medium File Size"
   - Recording Format: mp4
   - Encoder: x264

### Recording

1. **Start OBS**
2. **Click "Start Recording"** (or press `Ctrl+Shift+R` / `Cmd+Shift+R`)
3. **In the Browser Source preview**:
   - Right-click → Interact
   - Click "Start Growing"
   - Draw strokes to grow seeds
   - Play for 40-50 seconds
4. **Click "Stop Recording"**
5. **Find video**: Settings → Output → Recording Path

## Method 3: Browser Extension (Chrome/Edge)

1. **Install "Screen Recorder" extension**:
   - Chrome: https://chrome.google.com/webstore (search "screen recorder")
   - Recommended: "Loom" or "Screencastify"

2. **Open the game**: https://synesthesia-one.vercel.app/

3. **Start recording**:
   - Click extension icon
   - Select "Current Tab" + "Tab Audio"
   - Click "Start Recording"

4. **Play the game** (40-50 seconds)

5. **Stop recording**:
   - Click extension icon → Stop
   - Download the video

## Method 4: Manual Screen Recording (Mac)

1. **Open the game** in Safari or Chrome:
   ```bash
   open https://synesthesia-one.vercel.app/
   ```

2. **Start recording**:
   - Press `Cmd + Shift + 5`
   - Select "Record Selected Portion" or "Record Entire Screen"
   - Click "Options" → Microphone: None
   - Make sure browser window is visible
   - Click "Record"

3. **Play the game** (40-50 seconds)

4. **Stop recording**:
   - Click Stop button in menu bar
   - Video saved to Desktop

## Method 5: FFmpeg Screen Capture (Advanced - Windows)

```bash
# Record screen with audio (Windows)
ffmpeg -f gdigrab -framerate 30 -i desktop -f dshow -i audio="Stereo Mix" -c:v libx264 -preset ultrafast -c:a aac -t 60 sound_garden_gameplay_audio.mp4

# Then crop to browser window if needed
ffmpeg -i sound_garden_gameplay_audio.mp4 -vf "crop=1280:720:0:0" sound_garden_cropped.mp4
```

## Recommended Workflow

**For best results, use Method 1 (Windows Game Bar) or Method 2 (OBS Studio)**:

1. Record 50-60 seconds of gameplay with audio
2. Save as `sound_garden_gameplay_with_audio.mp4`
3. Run the video creation script:

```bash
cd video_capture
./create_submission_video_with_audio.sh
```

This will:
- Add title card (5s)
- Use your gameplay footage (50s)
- Add tech card (5s)
- Add closing card (5s)
- Total: ~65 seconds with audio throughout

## Tips for Great Footage

1. **Before recording**:
   - Close unnecessary tabs/windows
   - Set browser to full screen (F11)
   - Make sure audio is working (test first)

2. **During recording**:
   - Draw smooth, deliberate strokes
   - Let sound effects play fully
   - Show seed growth animations
   - Capture the visual effects (particles, ripples)

3. **Gameplay sequence** (40-50 seconds):
   - 0-5s: Welcome screen, click "Start Growing"
   - 5-30s: Grow all 3 seeds (one at a time, slowly)
   - 30-40s: Add artistic strokes around the garden
   - 40-50s: Let music play, show final garden

4. **Audio checklist**:
   - ✅ Background music playing
   - ✅ Sound effects on each stroke
   - ✅ Bloom sounds when seeds grow
   - ✅ No background noise (close other apps)

## Troubleshooting

**No audio in recording?**
- Windows: Enable "Stereo Mix" in Sound Settings
- Mac: Use QuickTime Player → File → New Screen Recording → Options → Microphone
- Browser: Make sure tab is not muted

**Audio too quiet?**
- Increase browser tab volume
- Increase system volume
- In OBS: Adjust Audio Mixer levels

**Video too large?**
- Compress with: `ffmpeg -i input.mp4 -c:v libx264 -crf 23 -c:a aac -b:a 128k output.mp4`

**Game not loading?**
- Check internet connection
- Try different browser
- Clear browser cache

---

## Quick Start (Recommended)

**Windows users**:
```bash
# 1. Open game
start https://synesthesia-one.vercel.app/

# 2. Press Win+G, click Record
# 3. Play for 50 seconds
# 4. Press Win+Alt+R to stop
# 5. Find video in Videos/Captures folder
```

**Mac users**:
```bash
# 1. Open game
open https://synesthesia-one.vercel.app/

# 2. Press Cmd+Shift+5, click Record
# 3. Play for 50 seconds
# 4. Click Stop in menu bar
# 5. Video saved to Desktop
```

Then use the recorded file to create the final submission video with title cards!
