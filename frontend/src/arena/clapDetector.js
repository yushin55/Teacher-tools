// 손뼉 찾기. 높은 소리만 남긴(하이패스) 파형을 128 표본씩 넣으면, 손뼉이 시작된 조각에서 true 를 돌려줍니다.
//   손뼉은 조용하다가 갑자기 커지는 소리라서 (1) 정한 크기보다 크고 (2) 주변 소음보다 훨씬 크고 (3) 바로 앞보다 갑자기 커졌을 때만 셉니다.
//   여럿이 함께 치면 소리가 조금씩 어긋나므로 0.13초 안의 소리는 한 번으로 봅니다.
export const BLOCK = 128;
export const SENSES = [0.06, 0.022, 0.009]; // 둔하게 · 보통 · 잘 들리게 (손뼉으로 볼 가장 작은 크기)
const GAP = 0.13;

export function createDetector(sampleRate, sense = 1) {
  const dt = BLOCK / sampleRate, recent = new Array(Math.ceil(0.03 / dt)).fill(0);
  let floor = 0.002, at = 0, since = 1;
  return {
    setSense(value) { sense = value; },
    push(samples, from = 0) {
      let sum = 0;
      for (let i = from; i < from + BLOCK; i += 1) sum += samples[i] * samples[i];
      const rms = Math.sqrt(sum / BLOCK);
      const before = recent.reduce((s, x) => s + x, 0) / recent.length;
      since += dt;
      const hit = since > GAP && rms > (SENSES[sense] ?? SENSES[1]) && rms > floor * 5 && rms > before * 2.5;
      if (hit) since = 0;
      recent[at] = rms; at = (at + 1) % recent.length;
      // 소음 바닥은 천천히 오르고 빨리 내려갑니다. 짧은 손뼉에는 거의 오르지 않습니다.
      floor = Math.max(0.0005, floor + (rms - floor) * (rms > floor ? dt * 0.8 : dt * 6));
      return hit;
    },
  };
}
