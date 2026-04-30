#!/bin/bash

# Sound Garden - Cover Image Creator
# Creates a polished cover image for hackathon submission

cd "$(dirname "$0")/output/frames"

# Use the game start frame as base
ffmpeg -i 02_game_start.png \
  -vf "drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='Sound Garden':fontcolor=white:fontsize=100:x=(w-text_w)/2:y=100:shadowcolor=black:shadowx=3:shadowy=3,\
       drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='Grow a Musical Symphony':fontcolor=0x9d4edd:fontsize=50:x=(w-text_w)/2:y=220:shadowcolor=black:shadowx=2:shadowy=2,\
       drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='Paint to Grow • Seeds to Symphony':fontcolor=white:fontsize=32:x=(w-text_w)/2:y=620:shadowcolor=black:shadowx=2:shadowy=2" \
  -y ../../sound_garden_cover.png

echo ""
echo "✅ Cover image created: sound_garden_cover.png"
echo ""
