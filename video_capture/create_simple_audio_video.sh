#!/bin/bash

# Create final video with simple synthesized audio

cd "$(dirname "$0")/output"

echo "=== Creating Sound Garden Video with Audio ==="
echo ""

# 1. Add simple ambient audio to gameplay video
echo "1. Adding ambient audio to gameplay..."
ffmpeg -i sound_garden_gameplay.mp4 \
  -f lavfi -i "sine=frequency=220:duration=41,sine=frequency=330:duration=41" \
  -filter_complex "[1:a][2:a]amix=inputs=2,volume=0.15,aecho=0.8:0.9:1000:0.3[audio]" \
  -map 0:v -map "[audio]" \
  -c:v copy -c:a aac -b:a 192k -shortest \
  -y gameplay_audio.mp4

# 2. Create title card with tone
echo "2. Creating title card..."
ffmpeg -f lavfi -i color=c=0x1a1a2e:s=1280x720:d=5 \
  -f lavfi -i "sine=frequency=440:duration=5" \
  -filter_complex "[1:a]volume=0.08[a]" \
  -map 0:v -map "[a]" \
  -vf "drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='Sound Garden':fontcolor=white:fontsize=80:x=(w-text_w)/2:y=(h-text_h)/2-50,\
       drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='Grow a Musical Symphony':fontcolor=0x9d4edd:fontsize=40:x=(w-text_w)/2:y=(h-text_h)/2+50" \
  -c:v libx264 -c:a aac -shortest -y title_audio.mp4

# 3. Create tech card with tone
echo "3. Creating tech card..."
ffmpeg -f lavfi -i color=c=0x1a1a2e:s=1280x720:d=5 \
  -f lavfi -i "sine=frequency=330:duration=5" \
  -filter_complex "[1:a]volume=0.08[a]" \
  -map 0:v -map "[a]" \
  -vf "drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='Built with ElevenLabs':fontcolor=white:fontsize=50:x=(w-text_w)/2:y=(h-text_h)/2-100,\
       drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='Sound Effects • Music • Text-to-Speech':fontcolor=0x9d4edd:fontsize=32:x=(w-text_w)/2:y=(h-text_h)/2,\
       drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='and Zed Editor':fontcolor=white:fontsize=40:x=(w-text_w)/2:y=(h-text_h)/2+80" \
  -c:v libx264 -c:a aac -shortest -y tech_audio.mp4

# 4. Create closing card with tone
echo "4. Creating closing card..."
ffmpeg -f lavfi -i color=c=0x1a1a2e:s=1280x720:d=5 \
  -f lavfi -i "sine=frequency=550:duration=5" \
  -filter_complex "[1:a]volume=0.08[a]" \
  -map 0:v -map "[a]" \
  -vf "drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='Sound Garden':fontcolor=white:fontsize=70:x=(w-text_w)/2:y=(h-text_h)/2-80,\
       drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='Paint to Grow • Seeds to Symphony':fontcolor=0x9d4edd:fontsize=36:x=(w-text_w)/2:y=(h-text_h)/2+20,\
       drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='synesthesia-one.vercel.app':fontcolor=0x7209b7:fontsize=28:x=(w-text_w)/2:y=(h-text_h)/2+80" \
  -c:v libx264 -c:a aac -shortest -y closing_audio.mp4

# 5. Concatenate all parts
echo "5. Concatenating all parts..."
cat > concat_final.txt << EOF
file 'title_audio.mp4'
file 'gameplay_audio.mp4'
file 'tech_audio.mp4'
file 'closing_audio.mp4'
EOF

ffmpeg -f concat -safe 0 -i concat_final.txt \
  -c:v libx264 -preset medium -crf 20 \
  -c:a aac -b:a 192k \
  -y sound_garden_with_audio.mp4

# 6. Add fade transitions
echo "6. Adding fade transitions..."
ffmpeg -i sound_garden_with_audio.mp4 \
  -vf "fade=t=in:st=0:d=0.5,fade=t=out:st=55:d=0.5" \
  -af "afade=t=in:st=0:d=0.5,afade=t=out:st=55:d=0.5" \
  -c:v libx264 -preset medium -crf 20 \
  -c:a aac -b:a 192k \
  -y sound_garden_final.mp4

# Copy to project root
cp sound_garden_final.mp4 ../../sound_garden_submission_final.mp4

echo ""
echo "✅ Final video with audio created!"
echo ""
echo "📁 Location: sound_garden_submission_final.mp4"
echo "🎵 Audio: Synthesized ambient tones (demo)"
echo "⏱️  Duration: ~56 seconds"
echo "📺 Resolution: 1280x720"
echo ""
echo "Note: This uses simple synthesized audio."
echo "The actual game has ElevenLabs-generated music and sound effects."
echo ""
