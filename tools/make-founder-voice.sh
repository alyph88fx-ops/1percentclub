#!/bin/bash
# Makes founder-voice.mp3, the robotic villain "Welcome back, Master Jay." played when the founder signs in.
# Needs: espeak-ng, mbrola, mbrola-us2 and ffmpeg (Ubuntu/Debian: apt-get install espeak-ng mbrola mbrola-us2 ffmpeg).
# Run from the repository root: bash tools/make-founder-voice.sh
set -e
TMP=$(mktemp -d)
cd "$TMP"
# speed 180 words a minute, low base pitch
espeak-ng -v mb-us2 -s 180 -p 10 -g 1 -w raw.wav "Welcome back, Master Jay."

# $1 name, $2 pitch factor (lower is deeper), $3 robot buzz Hz, $4 buzz mix, $5 low growl mix, $6 crunch mix
build() {
  ffmpeg -v error -y -i raw.wav -f lavfi -t 8 -i "aevalsrc=sin(2*PI*$3*t):s=44100" -filter_complex "
    [0:a]aresample=44100,asetrate=44100*$2,aresample=44100,atempo=$(awk "BEGIN{print 1/$2}"),highpass=f=95,lowpass=f=8000,
         acompressor=threshold=-20dB:ratio=4:attack=5:release=80,asplit=3[dry][oct][rin];
    [oct]asetrate=44100*0.55,aresample=44100,atempo=1.8182,lowpass=f=2500,volume=$5[low];
    [rin][1:a]amultiply,volume=$4[ring];
    [dry][low][ring]amix=inputs=3:normalize=0:duration=first,
      flanger=delay=1.5:depth=1.5:regen=12:width=45:speed=0.35,
      chorus=0.6:0.85:28|41:0.35|0.28:0.3|0.45:1.6|1.1,
      acrusher=bits=9:mode=log:mix=$6,
      equalizer=f=140:t=q:w=1:g=-3,equalizer=f=2600:t=q:w=1.2:g=3.5,
      aecho=0.8:0.55:70|160|330:0.32|0.2|0.12,
      apad=pad_dur=0.6,loudnorm=I=-16:TP=-1.5:LRA=9" -ar 44100 -ac 2 "$1-full.wav" && ffmpeg -v error -y -i "$1-full.wav" -af "areverse,silenceremove=start_periods=1:start_threshold=-50dB,afade=t=in:d=0.25,areverse" "$1.wav"
}
build voice 0.88 44 0.3 0.0 0.0
cd - >/dev/null
ffmpeg -v error -y -i "$TMP/voice.wav" -b:a 128k founder-voice.mp3
echo "wrote founder-voice.mp3"
