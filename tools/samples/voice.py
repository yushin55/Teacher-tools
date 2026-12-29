"""lines.json([{file, text}])의 글을 쌤냥이 목소리로 읽어 wav(48kHz, 16bit, 한 채널)로 저장합니다. make.mjs 가 부릅니다.
이 컴퓨터에서만 돌아가는 공개 음성 모델 Supertonic 3(OpenRAIL-M)을 씁니다. 처음 한 번: pip install supertonic
라이선스에 따라 영상과 소개 글에 AI 음성이라고 밝혀야 합니다."""
import json, os, sys, wave
import numpy as np
from supertonic import TTS

VOICE, PITCH, SPEED = 'F2', 1.17, .93  # 천천히 읽힌 뒤 빠르게 돌려 음을 높입니다. 말 빠르기는 PITCH * SPEED 배
tts = TTS(model_dir=os.environ.get('SUPERTONIC_DIR'), auto_download=True)
style = tts.get_voice_style(voice_name=VOICE)

for line in json.load(open(sys.argv[1], encoding='utf-8')):
    wav, _ = tts.synthesize(line['text'], voice_style=style, lang='ko', total_steps=12, speed=SPEED)
    x = np.asarray(wav, dtype=np.float64).squeeze()
    n = int(len(x) / tts.sample_rate * 48000 / PITCH)  # 길이를 바꾸면서 48kHz 로 옮깁니다
    f = np.fft.rfft(x); m = n // 2 + 1
    f = f[:m] if m <= len(f) else np.pad(f, (0, m - len(f)))
    y = np.fft.irfft(f, n) * n / len(x)
    loud = np.sqrt(np.mean(y[np.abs(y) > .01] ** 2))
    y = np.tanh(y * .16 / loud)  # 줄마다 크기를 맞추고 튀는 소리를 눌러 줍니다
    with wave.open(line['file'], 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(48000)
        w.writeframes((y * 32000).astype('<i2').tobytes())
