import { describe, expect, it } from 'vitest';
import { loadHighScore, saveHighScore } from './snakeWasm';

function createStorage(initialValue = null) {
  let value = initialValue;
  return {
    getItem: () => value,
    setItem: (_key, nextValue) => {
      value = nextValue;
    },
  };
}

describe('Snake high-score storage', () => {
  it('uses zero when there is no saved score and persists a new score', () => {
    const storage = createStorage();
    expect(loadHighScore(storage)).toBe(0);

    saveHighScore(40, storage);

    expect(loadHighScore(storage)).toBe(40);
  });

  it('rejects invalid stored scores instead of treating them as a record', () => {
    expect(() => loadHighScore(createStorage('invalid'))).toThrow(/tidak valid/);
    expect(() => loadHighScore(createStorage('-1'))).toThrow(/tidak valid/);
  });

  it('rejects invalid scores before saving', () => {
    expect(() => saveHighScore(-10, createStorage())).toThrow(/nonnegatif/);
  });
});
