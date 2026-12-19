#!/bin/sh
set -eu

if [ "$#" -lt 3 ]; then
  echo "Usage: $0 <adult-voice.wav> <text> <output.wav>" >&2
  exit 2
fi

voice=$1
text=$2
output=$3

if [ ! -f "$voice" ]; then
  echo "Voice reference not found: $voice" >&2
  exit 1
fi

uvx --python 3.12 pocket-tts generate \
  --config 'hf://anak10thn/pocket-tts-indonesian/indonesian_6l.yaml@17257664e384561c957b02ac92edd1a24807f0e5' \
  --voice "$voice" \
  --text "$text" \
  --eos-threshold -6.0 \
  --output-path "$output"
