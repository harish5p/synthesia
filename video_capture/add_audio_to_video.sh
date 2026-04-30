#!/bin/bash

# Add synthesized audio to the existing video
# This creates a demo audio track that represents the game's sound

cd "$(dirname "$0")/output"

echo "=== Adding Audio to Sound Garden Video ==="
echo ""

# Check if the silent video exists
if [ ! -f "sound_garden_gameplay.mp4" ]; then
    echo "❌ Error: sound_garden_gameplay.mp4 not found!"
    exit 1
fi

echo "1. Creating ambient music track..."
# Generate a simple ambient tone using ffmpeg's audio generator
ffmpeg -f lavfi -i "sine=frequency=220:duration=40,sine=frequency=330:duration=40,sine=frequency=440:duration=40" \
  -filter_complex "[0:a][1:a][2:a]amix=inputs=3:duration=longest:dropout_transition=2,volume=0.3,aecho=0.8:0.9:1000:0.3" \
  -t 40 -y ambient_music.mp3

echo "2. Creating sound effect samples..."
# Create short beep sounds for "seed growth" effects
ffmpeg -f lavfi -i "sine=frequency=880:duration=0.3" -af "afade=t=out:st=0.2:d=0.1,volume=0.5" -y sfx_bloom.mp3
ffmpeg -f lavfi -i "sine=frequency=660:duration=0.2" -af "afade=t=out:st=0.1:d=0.1,volume=0.4" -y sfx_stroke.mp3

echo "3. Creating composite audio track..."
# Mix ambient music with periodic sound effects
ffmpeg -i ambient_music.mp3 -i sfx_bloom.mp3 -i sfx_stroke.mp3 \
  -filter_complex "\
    [0:a]volume=0.6[music];\
    [1:a]adelay=5000|5000[sfx1];\
    [1:a]adelay=12000|12000[sfx2];\
    [1:a]adelay=20000|20000[sfx3];\
    [2:a]adelay=8000|8000[stroke1];\
    [2:a]adelay=15000|15000[stroke2];\
    [2:a]adelay=25000|25000[stroke3];\
    [music][sfx1][sfx2][sfx3][stroke1][stroke2][stroke3]amix=inputs=7:duration=first:dropout_transition=0" \
  -t 40 -y game_audio.mp3

echo "4. Merging audio with video..."
ffmpeg -i sound_garden_gameplay.mp4 -i game_audio.mp3 \
  -c:v copy -c:a aac -b:a 192k -shortest \
  -y sound_garden_gameplay_with_audio.mp4

echo "5. Creating final submission video with audio..."

# Create title card with audio
ffmpeg -f lavfi -i color=c=0x1a1a2e:s=1280x720:d=5 \
  -f lavfi -i "sine=frequency=440:duration=5" \
  -filter_complex "[1:a]volume=0.1[a]" \
  -map 0:v -map "[a]" \
  -vf "drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='Sound Garden':fontcolor=white:fontsize=80:x=(w-text_w)/2:y=(h-text_h)/2-50,\
       drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='Grow a Musical Symphony':fontcolor=0x9d4edd:fontsize=40:x=(w-text_w)/2:y=(h-text_h)/2+50" \
  -c:v libx264 -c:a aac -shortest -y title_with_audio.mp4

# Create tech card with audio
ffmpeg -f lavfi -i color=c=0x1a1a2e:s=1280x720:d=5 \
  -f lavfi -i "sine=frequency=330:duration=5" \
  -filter_complex "[1:a]volume=0.1[a]" \
  -map 0:v -map "[a]" \
  -vf "drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='Built with ElevenLabs':fontcolor=white:fontsize=50:x=(w-text_w)/2:y=(h-text_h)/2-100,\
       drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='Sound Effects • Music • Text-to-Speech':fontcolor=0x9d4edd:fontsize=32:x=(w-text_w)/2:y=(h-text_h)/2,\
       drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='and Zed Editor':fontcolor=white:fontsize=40:x=(w-text_w)/2:y=(h-text_h)/2+80" \
  -c:v libx264 -c:a aac -shortest -y tech_with_audio.mp4

# Create closing card with audio
ffmpeg -f lavfi -i color=c=0x1a1a2e:s=1280x720:d=5 \
  -f lavfi -i "sine=frequency=550:duration=5" \
  -filter_complex "[1:a]volume=0.1[a]" \
  -map 0:v -map "[a]" \
  -vf "drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='Sound Garden':fontcolor=white:fontsize=70:x=(w-text_w)/2:y=(h-text_h)/2-80,\
       drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='Paint to Grow • Seeds to Symphony':fontcolor=0x9d4edd:fontsize=36:x=(w-text_w)/2:y=(h-text_h)/2+20,\
       drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='synesthesia-one.vercel.app':fontcolor=0x7209b7:fontsize=28:x=(w-text_w)/2:y=(h-text_h)/2+80" \
  -c:v libx264 -c:a aac -shortest -y closing_with_audio.mp4

# Concatenate all parts
cat > concat_audio.txt << EOF
file 'title_with_audio.mp4'
file 'sound_garden_gameplay_with_audio.mp4'
file 'tech_with_audio.mp4'
file 'closing_with_audio.mp4'
EOF

ffmpeg -f concat -safe 0 -i concat_audio.txt \
  -c:v libx264 -preset medium -crf 20 \
  -c:a aac -b:a 192k \
  -y sound_garden_final_with_audio.mp4

# Copy to project root
cp sound_garden_final_with_audio.mp4 ../../sound_garden_submission_final.mp4

echo ""
echo "✅ Final video with audio created!"
echo ""
echo "📁 Location: sound_garden_submission_final.mp4"
echo "🎵 Audio: Synthesized ambient music + sound effects"
echo "⏱️  Duration: ~55 seconds"
echo "📺 Resolution: 1280x720"
echo ""
echo "Note: This uses synthesized audio as a demo."
echo "For real ElevenLabs audio, record gameplay manually with Win+G"
echo ""
