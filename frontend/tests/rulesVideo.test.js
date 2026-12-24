import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import clips from '../src/arena/rulesClips.js';
import { buildScenes, clipOf, hasRulesVideo } from '../src/arena/rulesScripts.js';

test('자막 한 줄마다 짝이 되는 녹화 토막이 있다', () => {
  for (const [game, cuts] of Object.entries(clips)) {
    const played = buildScenes(game, '제목').filter((scene) => scene.cuts);
    assert.equal(played.reduce((n, scene) => n + scene.lines.length, 0), cuts.length, game);
    for (const scene of played) {
      assert.equal(scene.cuts.length, scene.lines.length);
      for (const { from, to } of scene.cuts) assert.ok(from >= 0 && to - from > 0.5, game);
    }
    assert.ok(existsSync(new URL('../public' + clipOf(game), import.meta.url)), game);
    assert.ok(existsSync(new URL(`../public/covers/play/${game}.webp`, import.meta.url)), game);
  }
});

test('기본 게임 18종 모두 소개 영상이 있다', () => {
  assert.equal(Object.keys(clips).length, 18);
  assert.ok(Object.keys(clips).every(hasRulesVideo));
});
