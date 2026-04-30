# Sound Garden Video Creation

## 🎯 Goal
Create a 60-90 second submission video with audio for the ElevenHacks hackathon.

## 📁 Files Created

- ✅ `QUICK_RECORD_GUIDE.md` - **START HERE** - 5-minute guide to record with audio
- ✅ `RECORD_WITH_AUDIO.md` - Detailed recording methods (Game Bar, OBS, etc.)
- ✅ `create_final_with_audio.sh` - Script to add title cards to your gameplay
- ✅ `record.mjs` - Automated Playwright recording (no audio)
- ✅ `create_submission_video.sh` - Creates video without audio (not recommended)

## ⚡ Quick Start (5 Minutes)

### 1. Record Gameplay with Audio
```powershell
# Open game
start https://synesthesia-one.vercel.app/

# Press Win+G → Click Record
# Play for 50 seconds
# Press Win+Alt+R to stop
```

### 2. Move Video File
```powershell
# Find in: C:\Users\<YourName>\Videos\Captures\
# Move to: video_capture\output\gameplay_with_audio.mp4
```

### 3. Create Final Video
```bash
cd video_capture
chmod +x create_final_with_audio.sh
./create_final_with_audio.sh
```

### 4. Result
Final video: `sound_garden_submission_final.mp4` (with audio!)

## 📋 What You'll Get

```
[Title Card - 5s]
"Sound Garden"
"Grow a Musical Symphony"

[Gameplay - 45s] ← YOUR RECORDING WITH AUDIO
- Seeds growing
- Music playing
- Sound effects
- Visual effects

[Tech Card - 5s]
"Built with ElevenLabs"
"Sound Effects • Music • Text-to-Speech"
"and Zed Editor"

[Closing Card - 5s]
"Sound Garden"
"Paint to Grow • Seeds to Symphony"
"synesthesia-one.vercel.app"
```

## 🎬 Recording Tips

### Gameplay Sequence (50 seconds)
```
0-5s:   Welcome screen → Click "Start Growing"
5-20s:  Grow seed #1 slowly
20-35s: Grow seed #2 
35-45s: Grow seed #3
45-50s: Add artistic strokes
```

### What to Capture
- ✅ Smooth brush strokes
- ✅ Seeds blooming with particles
- ✅ Visual effects (ripples, glow)
- ✅ Background music
- ✅ Sound effects on each stroke

## 🔧 Troubleshooting

**Game Bar not working?**
→ See `RECORD_WITH_AUDIO.md` for OBS Studio method

**No audio in recording?**
→ Check Settings → Gaming → Captures → "Record audio" is ON

**Video too large?**
→ Script automatically compresses to ~1MB

## 📂 Directory Structure

```
video_capture/
├── README.md                          ← You are here
├── QUICK_RECORD_GUIDE.md              ← Start here!
├── RECORD_WITH_AUDIO.md               ← Detailed methods
├── create_final_with_audio.sh         ← Main script
├── record.mjs                         ← Automated (no audio)
└── output/
    ├── gameplay_with_audio.mp4        ← Put your recording here
    ├── frames/                        ← Screenshots
    └── sound_garden_final_with_audio.mp4 ← Final output
```

## ✅ Checklist

- [ ] Record 50 seconds of gameplay with audio
- [ ] Move to `output/gameplay_with_audio.mp4`
- [ ] Run `create_final_with_audio.sh`
- [ ] Verify audio is working in final video
- [ ] Submit to hackathon!

## 🚀 Next Steps

1. Read `QUICK_RECORD_GUIDE.md`
2. Record your gameplay
3. Run the script
4. Submit!

---

**Questions?** Check the detailed guides or see `../SUBMISSION_READY.md`
