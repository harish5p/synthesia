#!/bin/bash

# Sound Garden - Final Submission Video with Audio
# This script takes your recorded gameplay (with audio) and adds title cards

cd "$(dirname "$0")/output"

# Check if gameplay video exists
if [ ! -f "gameplay_with_audio.mp4" ]; then
    echo "❌ Error: gameplay_with_audio.mp4 not found!"
    echo ""
    echo "Please record gameplay with audio first:"
    echo "1. Open https://synesthesia-one.vercel.app/"
    echo "2. Record 40-50 seconds of gameplay with audio"
    echo "3. Save as: video_capture/output/gameplay_with_audio.mp4"
    echo ""
    echo "See RECORD_WITH_AUDIO.md for detailed instructions"
    exit 1
fi

echo "=== Creating Final Submission Video with Audio ==="
echo ""

# Get duration of gameplay video
DURATION=$(ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 gameplay_with_audio.mp4)
echo "Gameplay duration: ${DURATION}s"

# Create title card with silent audio (5 seconds)
echo "1. Creating title card..."
ffmpeg -f lavfi -i color=c=0x1a1a2e:s=1280x720:d=5 \
  -f lavfi -i anullsrc=channel_layout=stereo:sample_rate=44100 \
  -vf "drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='Sound Garden':fontcolor=white:fontsize=80:x=(w-text_w)/2:y=(h-text_h)/2-50,\
       drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='Grow a Musical Symphony':fontcolor=0x9d4edd:fontsize=40:x=(w-text_w)/2:y=(h-text_h)/2+50" \
  -t 5 -c:v libx264 -c:a aac -shortest -y title_card_audio.mp4

# Create tech card with silent audio (5 seconds)
echo "2. Creating tech card..."
ffmpeg -f lavfi -i color=c=0x1a1a2e:s=1280x720:d=5 \
  -f lavfi -i anullsrc=channel_layout=stereo:sample_rate=44100 \
  -vf "drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='Built with ElevenLabs':fontcolor=white:fontsize=50:x=(w-text_w)/2:y=(h-text_h)/2-100,\
       drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='Sound Effects • Music • Text-to-Speech':fontcolor=0x9d4edd:fontsize=32:x=(w-text_w)/2:y=(h-text_h)/2,\
       drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='and Zed Editor':fontcolor=white:fontsize=40:x=(w-text_w)/2:y=(h-text_h)/2+80" \
  -t 5 -c:v libx264 -c:a aac -shortest -y tech_card_audio.mp4

# Create closing card with silent audio (5 seconds)
echo "3. Creating closing card..."
ffmpeg -f lavfi -i color=c=0x1a1a2e:s=1280x720:d=5 \
  -f lavfi -i anullsrc=channel_layout=stereo:sample_rate=44100 \
  -vf "drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='Sound Garden':fontcolor=white:fontsize=70:x=(w-text_w)/2:y=(h-text_h)/2-80,\
       drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='Paint to Grow • Seeds to Symphony':fontcolor=0x9d4edd:fontsize=36:x=(w-text_w)/2:y=(h-text_h)/2+20,\
       drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='synesthesia-one.vercel.app':fontcolor=0x7209b7:fontsize=28:x=(w-text_w)/2:y=(h-text_h)/2+80" \
  -t 5 -c:v libx264 -c:a aac -shortest -y closing_card_audio.mp4

# Trim gameplay to 45 seconds max (keep audio)
echo "4. Trimming gameplay..."
ffmpeg -i gameplay_with_audio.mp4 -ss 0 -t 45 -c:v libx264 -c:a aac gameplay_trimmed.mp4 -y

# Create concat file
echo "5. Concatenating all parts..."
cat > concat_list_audio.txt << EOF
file 'title_card_audio.mp4'
file 'gameplay_trimmed.mp4'
file 'tech_card_audio.mp4'
file 'closing_card_audio.mp4'
EOF

# Concatenate with audio
ffmpeg -f concat -safe 0 -i concat_list_audio.txt \
  -c:v libx264 -preset medium -crf 20 \
  -c:a aac -b:a 192k \
  -y sound_garden_submission_with_audio.mp4

# Add fade transitions
echo "6. Adding fade transitions..."
TOTAL_DURATION=$(ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 sound_garden_submission_with_audio.mp4)
FADE_OUT_START=$(echo "$TOTAL_DURATION - 0.5" | bc)

ffmpeg -i sound_garden_submission_with_audio.mp4 \
  -vf "fade=t=in:st=0:d=0.5,fade=t=out:st=${FADE_OUT_START}:d=0.5" \
  -af "afade=t=in:st=0:d=0.5,afade=t=out:st=${FADE_OUT_START}:d=0.5" \
  -c:v libx264 -preset medium -crf 20 \
  -c:a aac -b:a 192k \
  -y sound_garden_final_with_audio.mp4

# Copy to project root
cp sound_garden_final_with_audio.mp4 ../../sound_garden_submission_final.mp4

echo ""
echo "✅ Final submission video created with audio!"
echo ""
echo "📁 Location: sound_garden_submission_final.mp4"
echo "⏱️  Duration: ~${TOTAL_DURATION}s"
echo "🎵 Audio: Included (gameplay sounds + music)"
echo "📺 Resolution: 1280x720"
echo ""
echo "Next steps:"
echo "1. Watch the video to verify audio is working"
echo "2. Submit to hackathon platform"
echo "3. Post on social media"
echo ""
