# Record Sound Garden with Real Audio - 5 Minutes

## Quick Steps

### 1. Open the Game (30 seconds)
```powershell
start https://synesthesia-one.vercel.app/
```
- Wait for it to load
- Make sure your volume is up
- Test: Click around to hear sounds

### 2. Start Recording (10 seconds)
**Press `Win + G`** to open Xbox Game Bar

Click the **Record button** (red circle) or press **`Win + Alt + R`**

You'll see a small recording timer appear

### 3. Play the Game (50 seconds)
Follow this exact sequence:

**0-5s**: Click "Start Growing" button

**5-20s**: Draw a slow, smooth stroke through the first glowing seed
- Watch it bloom with particles
- Listen for the sound effect

**20-35s**: Draw through the second seed
- Different direction
- Listen for the bloom sound

**35-45s**: Draw through the third seed
- Show the visual effects
- Let the sound play

**45-50s**: Add 2-3 more artistic strokes around the canvas
- Let the background music play

### 4. Stop Recording (5 seconds)
**Press `Win + Alt + R`** again

The recording will save automatically

### 5. Find Your Video (30 seconds)
1. Open File Explorer
2. Go to: `C:\Users\<YourName>\Videos\Captures\`
3. Find the newest `.mp4` file (should be ~50 seconds)
4. **Right-click → Rename** to: `gameplay_with_audio.mp4`

### 6. Move the File (30 seconds)
Copy it to the project:
```powershell
copy "$env:USERPROFILE\Videos\Captures\gameplay_with_audio.mp4" video_capture\output\
```

### 7. Create Final Video (1 minute)
```bash
wsl bash -c "cd /home/devcontainers/uGithub/comps/synesthesia/video_capture && chmod +x create_final_with_audio.sh && ./create_final_with_audio.sh"
```

---

## Tips for Great Recording

### Before Recording
- ✅ Close other tabs/windows
- ✅ Set browser to full screen (F11)
- ✅ Turn up volume (50-75%)
- ✅ Test audio by clicking around first

### During Recording
- ✅ Draw SLOWLY through each seed
- ✅ Wait 2-3 seconds after each bloom for sound
- ✅ Show the particles and ripples
- ✅ Let the music play at the end

### What to Capture
- ✅ Seed bloom sound effects (3 times)
- ✅ Brush stroke sounds
- ✅ Background music
- ✅ Visual effects (particles, glow)

---

## Troubleshooting

**Game Bar won't open?**
- Settings → Gaming → Xbox Game Bar → Turn ON
- Or use OBS Studio (see RECORD_WITH_AUDIO.md)

**No audio in recording?**
- Settings → Gaming → Captures → "Record audio" must be ON
- Make sure browser tab isn't muted
- Increase system volume

**Recording too short/long?**
- That's fine! The script will trim it to 45 seconds

**Can't find the video?**
- Check: `%USERPROFILE%\Videos\Captures\`
- Sort by "Date modified" (newest first)

---

## Alternative: Use OBS Studio

If Game Bar doesn't work:

1. Download OBS: https://obsproject.com/download
2. Add Browser Source: https://synesthesia-one.vercel.app/
3. Click "Start Recording"
4. Play the game (50 seconds)
5. Click "Stop Recording"
6. File saved in: Settings → Output → Recording Path

---

## Ready? Let's Record!

1. **Open game**: `start https://synesthesia-one.vercel.app/`
2. **Press Win+G** → Click Record
3. **Play for 50 seconds** (follow the sequence above)
4. **Press Win+Alt+R** to stop
5. **Move file** to `video_capture\output\gameplay_with_audio.mp4`
6. **Run script** to create final video

**Total time: 5 minutes**

The final video will have:
- Title card with audio
- YOUR gameplay with REAL ElevenLabs audio
- Tech card with audio
- Closing card with audio

Perfect for submission! 🎬
