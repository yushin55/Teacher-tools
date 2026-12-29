"""make.mjs 가 부릅니다: python encode.py <폴더>. 폴더의 plan.json 대로 장면(.frames)과 소리(sound.pcm)를 mp4 하나로 묶습니다.
장면마다 따로 압축해 이어 붙이므로, 고친 장면만 다시 압축합니다. 처음 한 번: pip install av"""
import fractions, json, struct, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import av, numpy as np

TICK = fractions.Fraction(1, 12800)  # 화면 시각의 단위

def scene(job):
    src, out, length = job
    if out.exists() and out.stat().st_mtime > src.stat().st_mtime:
        return
    data, frames, at = src.read_bytes(), [], 0  # [시각(초) · 크기 · jpg] 가 이어져 있습니다
    while at < len(data):
        t, size = struct.unpack_from('<dI', data, at); frames.append((t, data[at + 12:at + 12 + size])); at += 12 + size
    jpg = av.CodecContext.create('mjpeg', 'r')
    with av.open(str(out), 'w', format='mp4') as mp4:
        v = mp4.add_stream('libx264', rate=25, options={'crf': '25', 'preset': 'slow', 'tune': 'animation', 'x264-params': 'keyint=250:scenecut=40:bframes=0'})
        v.width, v.height, v.pix_fmt, v.time_base, v.codec_context.time_base, v.codec_context.thread_count = 1280, 720, 'yuv420p', TICK, TICK, 2
        v.codec_context.color_range = 1; v.codec_context.colorspace = 1; v.codec_context.color_primaries = 1; v.codec_context.color_trc = 1
        for t, buf in frames:
            f = jpg.decode(av.Packet(buf))[0].reformat(format='yuv420p', src_colorspace='ITU601', dst_colorspace='ITU709', src_color_range='JPEG', dst_color_range='MPEG')
            f.pts, f.time_base, f.pict_type = round(t / TICK), TICK, 0
            mp4.mux(v.encode(f))
        mp4.mux(v.encode())

if __name__ == '__main__':
    root = Path(sys.argv[1]); plan = json.loads((root / 'plan.json').read_text('utf-8'))
    jobs = [(Path(s['frames']), Path(s['frames']).with_suffix('.mp4'), s['length']) for s in plan['scenes']]
    with ProcessPoolExecutor(4) as pool: list(pool.map(scene, jobs))
    pcm = np.fromfile(root / 'sound.pcm', '<i2')
    with av.open(plan['out'], 'w', options={'movflags': '+faststart'}) as mp4:
        first = av.open(str(jobs[0][1])); v = mp4.add_stream_from_template(first.streams.video[0]); a = mp4.add_stream('aac', rate=48000); a.bit_rate = 80000; a.layout = 'mono'; first.close()
        packets, sizes = [], []
        for s, (_, part, _) in zip(plan['scenes'], jobs):
            with av.open(str(part)) as src:
                for p in src.demux(video=0):
                    if p.dts is None: continue
                    move = round(s['from'] / p.time_base); p.pts += move; p.dts += move; packets.append((float(p.dts * p.time_base), p))
        for k in range(0, len(pcm), 1024):
            f = av.AudioFrame.from_ndarray((pcm[k:k + 1024] / 32768).astype('f4')[None], format='fltp', layout='mono'); f.sample_rate, f.pts, f.time_base = 48000, k, fractions.Fraction(1, 48000)
            packets += [(float(p.dts * p.time_base), p) for p in a.encode(f)]
        packets += [(float(p.dts * p.time_base), p) for p in a.encode()]
        for _, p in sorted(packets, key=lambda x: x[0]):
            if p.stream is not a: p.stream = v
            mp4.mux(p)
