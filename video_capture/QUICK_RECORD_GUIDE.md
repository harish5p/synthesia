# Quick Recording Guide - Sound Garden with Audio

## ⚡ Fastest Method: Windows Game Bar (5 minutes)

### Step 1: Open the Game
```powershell
start https://synesthesia-one.vercel.app/
```

### Step 2: Start Recording
1. Press `Win + G` (opens Xbox Game Bar)
2. Click the **Record** button (circle icon)
   - Or press `Win + Alt + R`
3. You'll see a small recording indicator in the corner

### Step 3: Play the Game (50 seconds)
1. Click "Start Growing"
2. Draw strokes to grow all 3 seeds slowly
3. Add a few artistic strokes
4. Let the music and sound effects play

### Step 4: Stop Recording
1. Press `Win + Alt + R` again
2. Or click the Stop button in the recording widget

### Step 5: Find Your Video
1. Open File Explorer
2. Go to: `C:\Users\<YourName>\Videos\Captures\`
3. Find the newest `.mp4` file
4. Rename it to: `gameplay_with_audio.mp4`
5. Move it to: `video_capture/output/gameplay_with_audio.mp4`

### Step 6: Create Final Video
```bash
cd video_capture
chmod +x create_final_with_audio.sh
./create_final_with_audio.sh
```

Done! Your final video with audio will be at: `sound_garden_submission_final.mp4`

---

## 🎬 Recording Tips

### Before Recording
- ✅ Close unnecessary tabs and windows
- ✅ Set browser to full screen (F11)
- ✅ Test audio (play the game briefly)
- ✅ Make sure volume is up

### During Recording (50 seconds)
```
0-5s:   Welcome screen → Click "Start Growing"
5-20s:  Grow seed #1 (slow, smooth stroke)
20-35s: Grow seed #2 (different direction)
35-45s: Grow seed #3 (show particles and effects)
45-50s: Add 2-3 artistic strokes, let music play
```

### What to Show
- ✅ Smooth, deliberate brush strokes
- ✅ Seeds blooming with particles
- ✅ Visual effects (ripples, glow)
- ✅ Multiple colors
- ✅ Final garden with all plants

### Audio Checklist
- ✅ Background music playing
- ✅ Sound effects on each stroke
- ✅ Bloom sounds when seeds grow
- ✅ No background noise

---

## 🔧 Troubleshooting

### "Game Bar not opening"
- Enable it: Settings → Gaming → Xbox Game Bar → On
- Or use Alt method below

### "No audio in recording"
- Check: Settings → Gaming → Captures → "Record audio" is ON
- Make sure browser tab is not muted
- Increase system volume

### "Video file too large"
Compress it:
```bash
ffmpeg -i gameplay_with_audio.mp4 -c:v libx264 -crf 23 -c:a aac -b:a 128k gameplay_compressed.mp4
```

---

## 🎯 Alternative: OBS Studio (Better Quality)

If Game Bar doesn't work, use OBS Studio:

### One-Time Setup
1. Download: https://obsproject.com/download
2. Install and open OBS
3. Add Source:
   - Click `+` under Sources
   - Select "Browser"
   - URL: `https://synesthesia-one.vercel.app/`
   - Width: 1280, Height: 720
   - Check "Control audio via OBS"
4. Settings → Output:
   - Recording Format: mp4
   - Encoder: x264

### Recording
1. Click "Start Recording" (or `Ctrl+Shift+R`)
2. Right-click Browser Source → Interact
3. Play the game (50 seconds)
4. Click "Stop Recording"
5. Find video: Settings → Output → Recording Path

---

## 📋 Complete Workflow

```bash
# 1. Record gameplay (50 seconds with audio)
#    Use Windows Game Bar: Win+G → Record

# 2. Move video to correct location
mv ~/Videos/Captures/latest.mp4 video_capture/output/gameplay_with_audio.mp4

# 3. Create final submission video
cd video_capture
./create_final_with_audio.sh

# 4. Verify the video
# Open: sound_garden_submission_final.mp4
# Check: Audio is working, video is smooth

# 5. Submit!
```

---

## ✅ Final Checklist

Before submitting, verify:
- [ ] Video is 50-65 seconds long
- [ ] Audio is clear (music + sound effects)
- [ ] Title card shows at start
- [ ] Gameplay shows seed growing
- [ ] Tech card mentions ElevenLabs
- [ ] Closing card shows URL
- [ ] No background noise
- [ ] Video quality is good (720p+)

---

## 🚀 Quick Commands

```powershell
# Open game
start https://synesthesia-one.vercel.app/

# After recording with Game Bar, move file
move "$env:USERPROFILE\Videos\Captures\*.mp4" video_capture\output\gameplay_with_audio.mp4

# Create final video (in WSL)
wsl bash -c "cd /home/devcontainers/uGithub/comps/synesthesia/video_capture && chmod +x create_final_with_audio.sh && ./create_final_with_audio.sh"
```

---

**Need help?** See `RECORD_WITH_AUDIO.md` for more detailed instructions.
