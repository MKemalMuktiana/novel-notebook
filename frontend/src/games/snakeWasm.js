let runtimePromise;
let enginePromise;

const HIGH_SCORE_KEY = 'novel-notebook.snake.high-score.v1';

function loadGoRuntime() {
  if (typeof globalThis.Go === 'function') {
    return Promise.resolve();
  }
  if (!runtimePromise) {
    runtimePromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = '/snake/wasm_exec.js';
      script.onload = resolve;
      script.onerror = () => reject(new Error('Runtime Go/WASM gagal dimuat.'));
      document.head.appendChild(script);
    }).catch((error) => {
      runtimePromise = null;
      throw error;
    });
  }
  return runtimePromise;
}

function parseResponse(rawResponse) {
  const result = JSON.parse(rawResponse);
  if (result.error) {
    throw new Error(result.error);
  }
  return result;
}

async function createEngine() {
  await loadGoRuntime();
  const response = await fetch('/snake/snake.wasm');
  if (!response.ok) {
    throw new Error(`Modul Snake gagal dimuat (${response.status}).`);
  }
  const bytes = await response.arrayBuffer();
  const go = new globalThis.Go();
  const { instance } = await WebAssembly.instantiate(bytes, go.importObject);
  let runtimeError;
  const runtime = go.run(instance);
  runtime.catch((error) => {
    runtimeError = error;
  });

  for (let attempt = 0; attempt < 20; attempt++) {
    if (globalThis.snakeWasm) {
      const api = globalThis.snakeWasm;
      return Object.freeze({
        newGame: (width, height) => parseResponse(api.newGame(width, height)),
        setDirection: (direction) => parseResponse(api.setDirection(direction)),
        tick: () => parseResponse(api.tick()),
        pause: () => parseResponse(api.pause()),
        resume: () => parseResponse(api.resume()),
        restart: () => parseResponse(api.restart()),
        snapshot: () => parseResponse(api.snapshot()),
      });
    }
    if (runtimeError) {
      throw new Error(`Mesin Snake gagal dijalankan: ${runtimeError.message}`);
    }
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  throw new Error('Mesin Snake tidak siap setelah runtime Go/WASM dimulai.');
}

export function loadSnakeEngine() {
  if (!enginePromise) {
    enginePromise = createEngine().catch((error) => {
      enginePromise = null;
      throw error;
    });
  }
  return enginePromise;
}

export function loadHighScore(storage = window.localStorage) {
  const storedScore = storage.getItem(HIGH_SCORE_KEY);
  if (storedScore === null) {
    return 0;
  }
  if (!/^\d+$/.test(storedScore)) {
    throw new Error('Data skor tertinggi tidak valid. Hapus data Snake di penyimpanan browser untuk memulihkan.');
  }
  const score = Number(storedScore);
  if (!Number.isSafeInteger(score)) {
    throw new Error('Data skor tertinggi tidak valid. Hapus data Snake di penyimpanan browser untuk memulihkan.');
  }
  return score;
}

export function saveHighScore(score, storage = window.localStorage) {
  if (!Number.isSafeInteger(score) || score < 0) {
    throw new Error('Skor tertinggi harus berupa bilangan bulat nonnegatif.');
  }
  storage.setItem(HIGH_SCORE_KEY, String(score));
}
