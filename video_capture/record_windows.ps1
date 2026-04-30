# Sound Garden - Windows Screen Recording with Audio
# Records browser gameplay with system audio

Write-Host "=== Sound Garden Screen Recording ===" -ForegroundColor Cyan
Write-Host ""

# Check if ffmpeg is available
$ffmpegPath = Get-Command ffmpeg -ErrorAction SilentlyContinue
if (-not $ffmpegPath) {
    Write-Host "❌ ffmpeg not found!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please install ffmpeg:" -ForegroundColor Yellow
    Write-Host "1. Download from: https://ffmpeg.org/download.html"
    Write-Host "2. Or use: winget install ffmpeg"
    Write-Host "3. Or use: choco install ffmpeg"
    Write-Host ""
    Write-Host "Alternative: Use Windows Game Bar (Win+G) to record" -ForegroundColor Green
    exit 1
}

Write-Host "✅ ffmpeg found" -ForegroundColor Green
Write-Host ""

# Open the game in default browser
Write-Host "1. Opening Sound Garden in browser..." -ForegroundColor Cyan
Start-Process "https://synesthesia-one.vercel.app/"
Start-Sleep -Seconds 5

Write-Host ""
Write-Host "2. Instructions:" -ForegroundColor Yellow
Write-Host "   - Position the browser window to fill your screen"
Write-Host "   - Click 'Start Growing' when ready"
Write-Host "   - Play for 40-50 seconds"
Write-Host "   - Press Ctrl+C in this window to stop recording"
Write-Host ""
Write-Host "3. Recording will start in 5 seconds..." -ForegroundColor Cyan
Start-Sleep -Seconds 5

Write-Host ""
Write-Host "🔴 RECORDING STARTED" -ForegroundColor Red
Write-Host "Press Ctrl+C to stop recording" -ForegroundColor Yellow
Write-Host ""

$outputPath = Join-Path $PSScriptRoot "output\gameplay_with_audio.mp4"

# Record screen with audio (requires DirectShow audio device)
# Note: This captures the entire screen - you may need to crop later
try {
    & ffmpeg -f gdigrab -framerate 30 -i desktop `
             -f dshow -i audio="Stereo Mix" `
             -c:v libx264 -preset ultrafast -crf 18 `
             -c:a aac -b:a 192k `
             $outputPath
} catch {
    Write-Host ""
    Write-Host "❌ Recording failed!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Common issues:" -ForegroundColor Yellow
    Write-Host "1. 'Stereo Mix' not enabled in Windows Sound Settings"
    Write-Host "2. No audio device available"
    Write-Host ""
    Write-Host "Solution: Use Windows Game Bar instead:" -ForegroundColor Green
    Write-Host "1. Press Win+G"
    Write-Host "2. Click Record button"
    Write-Host "3. Play the game"
    Write-Host "4. Press Win+Alt+R to stop"
    Write-Host "5. Find video in: C:\Users\$env:USERNAME\Videos\Captures\"
    exit 1
}

Write-Host ""
Write-Host "✅ Recording saved to: $outputPath" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Review the video"
Write-Host "2. Run: .\create_final_with_audio.sh"
Write-Host ""
