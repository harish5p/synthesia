#!/bin/bash
cd "$(dirname "$0")/output"

cat > final_list.txt << EOF
file 'title_audio.mp4'
file 'sound_garden_gameplay.mp4'
file 'tech_audio.mp4'
file 'closing_audio.mp4'
EOF

ffmpeg -f concat -safe 0 -i final_list.txt \
  -c:v libx264 -preset medium -crf 20 \
  -c:a aac -b:a 192k \
  -y ../../sound_garden_submission_final.mp4

echo "✅ Final video created: sound_garden_submission_final.mp4"
echo "Duration: ~56 seconds (5s title + 41s gameplay + 5s tech + 5s closing)"
echo "Note: Gameplay has no audio. For real audio, record with Win+G"
