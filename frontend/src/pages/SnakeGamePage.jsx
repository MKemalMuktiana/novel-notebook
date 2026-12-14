import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Gamepad2,
  Home,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { loadHighScore, loadSnakeEngine, saveHighScore } from '../games/snakeWasm';

const BOARD_WIDTH = 24;
const BOARD_HEIGHT = 16;
const TICK_MS = 180;

const stages = [
  ['Goals', 'Tentukan target: tumbuh dan raih skor tertinggi.'],
  ['Intention to Act', 'Pilih makanan sebagai target berikutnya.'],
  ['Sequence of Action', 'Pilih arah dengan panah atau WASD.'],
  ['Execution', 'Ular bergerak satu sel pada setiap langkah.'],
  ['Perceiving States', 'Amati gerak, makanan, dan perubahan skor.'],
  ['Interpreting Perceptions', 'Pahami pesan dan status permainan.'],
  ['Evaluating Interpretations', 'Bandingkan hasil dan pilih langkah berikutnya.'],
];

const directionButtons = [
  { direction: 'up', label: 'Atas', Icon: ArrowUp },
  { direction: 'left', label: 'Kiri', Icon: ArrowLeft },
  { direction: 'down', label: 'Bawah', Icon: ArrowDown },
  { direction: 'right', label: 'Kanan', Icon: ArrowRight },
];

function describeBoard(snapshot) {
  if (!snapshot) {
    return 'Arena Snake, permainan belum dimulai.';
  }
  return `Arena ${snapshot.width} kali ${snapshot.height}. Ular sepanjang ${snapshot.snake.length} sel, skor ${snapshot.score}.`;
}

function statusLabel(screen) {
  return {
    menu: 'Menu utama',
    instructions: 'Petunjuk',
    playing: 'Bermain',
    paused: 'Jeda',
    gameover: 'Game Over',
    won: 'Menang',
  }[screen];
}

function gameOverTitle(screen) {
  return screen === 'won' ? 'Papan Penuh!' : 'Game Over';
}

export function SnakeGamePage() {
  const [engine, setEngine] = useState(null);
  const [snapshot, setSnapshot] = useState(null);
  const [screen, setScreen] = useState('menu');
  const [activeStage, setActiveStage] = useState(1);
  const [feedback, setFeedback] = useState('Tujuan: makan makanan, tumbuh, dan raih skor tertinggi.');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [operationError, setOperationError] = useState('');
  const [storageError, setStorageError] = useState('');
  const [highScore, setHighScore] = useState(0);
  const [newRecord, setNewRecord] = useState(false);
  const highScoreRef = useRef(0);
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');
    loadSnakeEngine()
      .then((loadedEngine) => {
        if (active) {
          setEngine(loadedEngine);
          setLoading(false);
        }
      })
      .catch((error) => {
        if (active) {
          setLoadError(error.message);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [loadAttempt]);

  useEffect(() => {
    try {
      const score = loadHighScore();
      highScoreRef.current = score;
      setHighScore(score);
    } catch (error) {
      setStorageError(error.message);
    }
  }, []);

  const updateSnapshot = useCallback((nextSnapshot) => {
    setSnapshot(nextSnapshot);
  }, []);

  const persistHighScore = useCallback((score) => {
    if (score <= highScoreRef.current) {
      return;
    }
    highScoreRef.current = score;
    setHighScore(score);
    setNewRecord(true);
    try {
      saveHighScore(score);
      setStorageError('');
    } catch (error) {
      setStorageError(`Skor tertinggi tidak dapat disimpan: ${error.message}`);
    }
  }, []);

  const startGame = useCallback(() => {
    if (!engine) {
      return;
    }
    try {
      const result = engine.newGame(BOARD_WIDTH, BOARD_HEIGHT);
      updateSnapshot(result.state);
      setOperationError('');
      setNewRecord(false);
      setScreen('playing');
      setActiveStage(2);
      setFeedback('Pilih arah gerak, lalu arahkan ular ke makanan.');
    } catch (error) {
      setOperationError(error.message);
    }
  }, [engine, updateSnapshot]);

  const turn = useCallback(
    (direction) => {
      if (!engine || screen !== 'playing') {
        return;
      }
      try {
        const result = engine.setDirection(direction);
        updateSnapshot(result.state);
        if (result.accepted) {
          setActiveStage(3);
        }
      } catch (error) {
        setOperationError(error.message);
      }
    },
    [engine, screen, updateSnapshot],
  );

  const pauseGame = useCallback(() => {
    if (!engine || screen !== 'playing') {
      return;
    }
    try {
      const result = engine.pause();
      updateSnapshot(result.state);
      setScreen('paused');
      setActiveStage(5);
      setFeedback('Permainan dijeda. Tekan Lanjutkan untuk bermain lagi.');
    } catch (error) {
      setOperationError(error.message);
    }
  }, [engine, screen, updateSnapshot]);

  const resumeGame = useCallback(() => {
    if (!engine || screen !== 'paused') {
      return;
    }
    try {
      const result = engine.resume();
      updateSnapshot(result.state);
      setScreen('playing');
      setActiveStage(4);
      setFeedback('Permainan dilanjutkan.');
    } catch (error) {
      setOperationError(error.message);
    }
  }, [engine, screen, updateSnapshot]);

  const restartGame = useCallback(() => {
    if (!engine) {
      return;
    }
    try {
      const result = engine.restart();
      updateSnapshot(result.state);
      setOperationError('');
      setNewRecord(false);
      setScreen('playing');
      setActiveStage(2);
      setFeedback('Permainan baru dimulai. Arahkan ular ke makanan.');
    } catch (error) {
      setOperationError(error.message);
    }
  }, [engine, updateSnapshot]);

  useEffect(() => {
    if (!engine || screen !== 'playing' || snapshot?.status !== 'playing' || operationError) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      try {
        const result = engine.tick();
        updateSnapshot(result.state);
        if (result.event?.type === 'ate') {
          setActiveStage(6);
          setFeedback(result.event.message);
        } else if (result.event?.type === 'gameover' || result.event?.type === 'won') {
          const nextScreen = result.event.type === 'won' ? 'won' : 'gameover';
          setScreen(nextScreen);
          setActiveStage(7);
          setFeedback(result.event.message);
          persistHighScore(result.state.score);
        } else if (activeStage === 3) {
          setActiveStage(4);
        }
      } catch (error) {
        setOperationError(error.message);
      }
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [
    activeStage,
    engine,
    operationError,
    persistHighScore,
    screen,
    snapshot?.status,
    updateSnapshot,
  ]);

  useEffect(() => {
    if (screen !== 'playing' && screen !== 'paused') {
      return undefined;
    }
    function handleKeyDown(event) {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        target.closest('input, textarea, select, [contenteditable="true"]')
      ) {
        return;
      }
      const key = event.key.toLowerCase();
      const directions = {
        arrowup: 'up',
        w: 'up',
        arrowdown: 'down',
        s: 'down',
        arrowleft: 'left',
        a: 'left',
        arrowright: 'right',
        d: 'right',
      };
      if (screen === 'playing' && directions[key]) {
        event.preventDefault();
        turn(directions[key]);
        return;
      }
      if ((key === ' ' || key === 'p') && !event.repeat) {
        if (key === ' ' && target instanceof HTMLElement && target.closest('button, a')) {
          return;
        }
        event.preventDefault();
        if (screen === 'playing') {
          pauseGame();
        } else {
          resumeGame();
        }
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [pauseGame, resumeGame, screen, turn]);

  const snakeCells = useMemo(() => {
    const cells = new Map();
    snapshot?.snake.forEach((point, index) => {
      cells.set(point.y * BOARD_WIDTH + point.x, index === 0 ? 'head' : 'body');
    });
    return cells;
  }, [snapshot]);
  const foodIndex = snapshot ? snapshot.food.y * BOARD_WIDTH + snapshot.food.x : -1;
  const boardDescription = describeBoard(snapshot);

  function showInstructions() {
    setScreen('instructions');
    setActiveStage(3);
    setFeedback('Petunjuk kontrol dan aturan permainan.');
  }

  function showMenu() {
    setScreen('menu');
    setActiveStage(1);
    setFeedback('Tujuan: makan makanan, tumbuh, dan raih skor tertinggi.');
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#snake-main">
        Lewati navigasi
      </a>
      <Navbar />
      <main id="snake-main" className="page-container snake-page">
        <header className="page-header">
          <div>
            <h1 className="page-title">Snake Game</h1>
            <p className="page-subtitle">
              Makan makanan untuk tumbuh dan raih skor tertinggi. Hindari dinding dan tubuh sendiri.
            </p>
          </div>
          <Link to="/" className="btn btn-secondary">
            <Home size={17} aria-hidden="true" />
            <span>Dashboard</span>
          </Link>
        </header>

        <div className="snake-layout">
          <section className="snake-arena-panel" aria-label="Arena permainan Snake">
            <div className="snake-arena-header">
              <span className={`snake-status snake-status--${screen}`}>
                <span className="snake-status-dot" aria-hidden="true" />
                {statusLabel(screen)}
              </span>
              <div className="snake-arena-scores">
                <span>Skor <strong>{snapshot?.score ?? 0}</strong></span>
                <span>Rekor <strong>{highScore}</strong></span>
                <span>Panjang <strong>{snapshot?.snake.length ?? '—'}</strong></span>
              </div>
            </div>

            <div className="snake-board-frame">
              <div
                className="snake-board"
                role="img"
                aria-label={boardDescription}
                style={{ '--snake-columns': BOARD_WIDTH, '--snake-rows': BOARD_HEIGHT }}
              >
                {Array.from({ length: BOARD_WIDTH * BOARD_HEIGHT }, (_, index) => {
                  const snakePart = snakeCells.get(index);
                  const isFood = index === foodIndex;
                  return (
                    <span
                      key={index}
                      className={[
                        'snake-cell',
                        snakePart ? `snake-cell--${snakePart}` : '',
                        isFood ? 'snake-cell--food' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      aria-hidden="true"
                    />
                  );
                })}
              </div>

              {screen !== 'playing' && (
                <div className="snake-screen">
                  {screen === 'menu' && (
                    <div className="snake-screen-card">
                      <Gamepad2 size={30} aria-hidden="true" />
                      <h2>Mulai bermain</h2>
                      <p>Makan makanan, tumbuh, dan pecahkan rekor skormu.</p>
                      <p className="snake-menu-record">Skor tertinggi: {highScore}</p>
                      {loading && <p role="status">Memuat mesin permainan…</p>}
                      {loadError && (
                        <div className="snake-error" role="alert">
                          <p>{loadError}</p>
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => setLoadAttempt((attempt) => attempt + 1)}
                          >
                            Coba muat lagi
                          </button>
                        </div>
                      )}
                      {operationError && (
                        <p className="snake-error" role="alert">
                          {operationError}
                        </p>
                      )}
                      <div className="snake-screen-actions">
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={startGame}
                          disabled={!engine || loading}
                        >
                          <Play size={16} aria-hidden="true" />
                          Main
                        </button>
                        <button type="button" className="btn btn-secondary" onClick={showInstructions}>
                          Petunjuk
                        </button>
                        <Link to="/" className="btn btn-ghost">
                          Keluar
                        </Link>
                      </div>
                    </div>
                  )}

                  {screen === 'instructions' && (
                    <div className="snake-screen-card snake-instructions-card">
                      <h2>Petunjuk</h2>
                      <ul>
                        <li>Gerakkan ular dengan tombol panah atau WASD.</li>
                        <li>Makanan menambah 10 poin dan memperpanjang ular.</li>
                        <li>Ular tidak dapat langsung berbalik arah.</li>
                        <li>Tabrakan dengan dinding atau tubuh sendiri mengakhiri permainan.</li>
                        <li>Tekan Spasi/P atau tombol Jeda untuk berhenti sementara.</li>
                      </ul>
                      <div className="snake-screen-actions">
                        <button type="button" className="btn btn-primary" onClick={startGame}>
                          <Play size={16} aria-hidden="true" />
                          Main
                        </button>
                        <button type="button" className="btn btn-secondary" onClick={showMenu}>
                          Kembali
                        </button>
                      </div>
                    </div>
                  )}

                  {screen === 'paused' && (
                    <div className="snake-screen-card">
                      <Pause size={28} aria-hidden="true" />
                      <h2>Jeda</h2>
                      <p>Permainan berhenti sementara.</p>
                      <div className="snake-screen-actions">
                        <button type="button" className="btn btn-primary" onClick={resumeGame}>
                          <Play size={16} aria-hidden="true" />
                          Lanjutkan
                        </button>
                        <button type="button" className="btn btn-secondary" onClick={showMenu}>
                          Menu Utama
                        </button>
                      </div>
                    </div>
                  )}

                  {(screen === 'gameover' || screen === 'won') && (
                    <div className="snake-screen-card">
                      <h2>{gameOverTitle(screen)}</h2>
                      <p>{snapshot?.reason === 'wall' ? 'Menabrak dinding.' : null}</p>
                      <p>{snapshot?.reason === 'self' ? 'Menabrak tubuh sendiri.' : null}</p>
                      <p>
                        {snapshot?.reason === 'board_filled' ? 'Seluruh arena telah terisi.' : null}
                      </p>
                      <p className="snake-final-score">Skor akhir: {snapshot?.score ?? 0}</p>
                      <p>
                        Skor tertinggi: {highScore}
                        {newRecord ? ' — Skor tertinggi baru!' : ''}
                      </p>
                      <div className="snake-screen-actions">
                        <button type="button" className="btn btn-primary" onClick={restartGame}>
                          <RotateCcw size={16} aria-hidden="true" />
                          Main Lagi
                        </button>
                        <button type="button" className="btn btn-secondary" onClick={showMenu}>
                          Menu Utama
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="snake-arena-footer">
              <p className="snake-feedback" role="status" aria-live="polite" aria-atomic="true">
                {feedback}
              </p>
              {screen === 'playing' && (
                <button type="button" className="btn btn-secondary" onClick={pauseGame}>
                  <Pause size={16} aria-hidden="true" />
                  Jeda
                </button>
              )}
              {operationError && screen !== 'menu' && (
                <p className="snake-error" role="alert">
                  {operationError}
                </p>
              )}
              {storageError && (
                <p className="snake-error" role="alert">
                  {storageError}
                </p>
              )}
            </div>
          </section>

          <aside className="snake-sidebar">
            <section className="snake-panel" aria-labelledby="snake-stage-title">
              <div className="snake-panel-heading">
                <Gamepad2 size={18} aria-hidden="true" />
                <h2 id="snake-stage-title">Seven Stages of Action</h2>
              </div>
              <ol className="snake-stage-list">
                {stages.map(([title, description], index) => {
                  const stageNumber = index + 1;
                  const active = stageNumber === activeStage;
                  return (
                    <li
                      key={title}
                      className={active ? 'snake-stage snake-stage--active' : 'snake-stage'}
                      aria-current={active ? 'step' : undefined}
                    >
                      <span className="snake-stage-number">{stageNumber}</span>
                      <span>
                        <strong>{title}</strong>
                        <small>{description}</small>
                      </span>
                    </li>
                  );
                })}
              </ol>
            </section>

            <section className="snake-panel" aria-labelledby="snake-controls-title">
              <div className="snake-panel-heading">
                <h2 id="snake-controls-title">Kontrol</h2>
              </div>
              <p className="snake-controls-copy">
                <kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd> atau <kbd>W</kbd> <kbd>A</kbd>{' '}
                <kbd>S</kbd> <kbd>D</kbd> untuk bergerak. <kbd>Spasi</kbd>/<kbd>P</kbd> untuk jeda.
              </p>
              <div className="snake-dpad" role="group" aria-label="Kontrol arah layar">
                {directionButtons.map(({ direction, label, Icon }) => (
                  <button
                    key={direction}
                    type="button"
                    className={`snake-dpad-button snake-dpad-button--${direction}`}
                    aria-label={`Gerak ${label}`}
                    onClick={() => turn(direction)}
                    disabled={screen !== 'playing'}
                  >
                    <Icon size={20} aria-hidden="true" />
                  </button>
                ))}
              </div>
            </section>

            <p className="snake-accessibility-note">
              Status: {statusLabel(screen)}. {describeBoard(snapshot)}
            </p>
          </aside>
        </div>
      </main>
    </div>
  );
}
