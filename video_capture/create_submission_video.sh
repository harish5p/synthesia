#!/bin/bash

# Sound Garden - Submission Video Creator
# Creates a polished 60-90 second video with title cards and gameplay

cd "$(dirname "$0")/output"

# Create title card (5 seconds)
ffmpeg -f lavfi -i color=c=0x1a1a2e:s=1280x720:d=5 \
  -vf "drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='Sound Garden':fontcolor=white:fontsize=80:x=(w-text_w)/2:y=(h-text_h)/2-50,\
       drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='Grow a Musical Symphony':fontcolor=0x9d4edd:fontsize=40:x=(w-text_w)/2:y=(h-text_h)/2+50" \
  -y title_card.mp4

# Create tech card (5 seconds)
ffmpeg -f lavfi -i color=c=0x1a1a2e:s=1280x720:d=5 \
  -vf "drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='Built with ElevenLabs':fontcolor=white:fontsize=50:x=(w-text_w)/2:y=(h-text_h)/2-100,\
       drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='Sound Effects • Music • Text-to-Speech':fontcolor=0x9d4edd:fontsize=32:x=(w-text_w)/2:y=(h-text_h)/2,\
       drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='and Zed Editor':fontcolor=white:fontsize=40:x=(w-text_w)/2:y=(h-text_h)/2+80" \
  -y tech_card.mp4

# Trim gameplay to 50 seconds (remove slow parts)
ffmpeg -i sound_garden_gameplay.mp4 -ss 0 -t 50 -c copy gameplay_trimmed.mp4 -y

# Create closing card (5 seconds)
ffmpeg -f lavfi -i color=c=0x1a1a2e:s=1280x720:d=5 \
  -vf "drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='Sound Garden':fontcolor=white:fontsize=70:x=(w-text_w)/2:y=(h-text_h)/2-80,\
       drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='Paint to Grow • Seeds to Symphony':fontcolor=0x9d4edd:fontsize=36:x=(w-text_w)/2:y=(h-text_h)/2+20,\
       drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='synesthesia-one.vercel.app':fontcolor=0x7209b7:fontsize=28:x=(w-text_w)/2:y=(h-text_h)/2+80" \
  -y closing_card.mp4

# Create file list for concatenation
cat > concat_list.txt << EOF
file 'title_card.mp4'
file 'gameplay_trimmed.mp4'
file 'tech_card.mp4'
file 'closing_card.mp4'
EOF

# Concatenate all parts
ffmpeg -f concat -safe 0 -i concat_list.txt -c copy sound_garden_submission_draft.mp4 -y

# Re-encode for better compatibility and add fade transitions
ffmpeg -i sound_garden_submission_draft.mp4 \
  -vf "fade=t=in:st=0:d=0.5,fade=t=out:st=64:d=0.5" \
  -c:v libx264 -preset medium -crf 20 \
  -c:a aac -b:a 192k \
  -y sound_garden_submission_final.mp4

echo ""
echo "✅ Submission video created: sound_garden_submission_final.mp4"
echo "Duration: ~65 seconds"
echo "Resolution: 1280x720"
echo ""
