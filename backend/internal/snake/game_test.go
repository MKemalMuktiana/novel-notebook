package snake

import (
	"math/rand"
	"testing"
)

func newTestGame(t *testing.T, width, height int) *Game {
	t.Helper()
	game, err := NewGameWithRandom(width, height, rand.New(rand.NewSource(1)))
	if err != nil {
		t.Fatal(err)
	}
	return game
}

func TestNewGamePlacesFoodOutsideSnake(t *testing.T) {
	game := newTestGame(t, 12, 8)
	for _, segment := range game.Snapshot().Snake {
		if game.food == segment {
			t.Fatalf("food spawned on snake segment %+v", segment)
		}
	}
}

func TestNewGameRejectsSmallBoard(t *testing.T) {
	if _, err := NewGameWithRandom(3, 8, rand.New(rand.NewSource(1))); err == nil {
		t.Fatal("expected small board to be rejected")
	}
}

func TestSetDirectionPreventsReverseAndQueuesOneTurnPerTick(t *testing.T) {
	game := newTestGame(t, 12, 8)
	if game.SetDirection(Left) {
		t.Fatal("expected direct reverse to be rejected")
	}
	if !game.SetDirection(Up) {
		t.Fatal("expected perpendicular turn to be accepted")
	}
	if game.SetDirection(Left) {
		t.Fatal("expected second turn before the next tick to be rejected")
	}

	game.Tick()
	if game.direction != Up {
		t.Fatalf("direction = %q, want %q", game.direction, Up)
	}
}

func TestEatingFoodAddsScoreAndLength(t *testing.T) {
	game := newTestGame(t, 12, 8)
	before := len(game.snake)
	game.food = Point{X: game.snake[0].X + 1, Y: game.snake[0].Y}

	event := game.Tick()

	if event == nil || event.Type != "ate" {
		t.Fatalf("event = %#v, want ate", event)
	}
	if game.score != 10 {
		t.Fatalf("score = %d, want 10", game.score)
	}
	if len(game.snake) != before+1 {
		t.Fatalf("snake length = %d, want %d", len(game.snake), before+1)
	}
	if game.food == game.snake[0] {
		t.Fatal("new food spawned on snake head")
	}
}

func TestWallCollisionEndsGame(t *testing.T) {
	game := newTestGame(t, 4, 4)
	game.snake = []Point{{X: 3, Y: 1}, {X: 2, Y: 1}, {X: 1, Y: 1}}
	game.direction = Right

	event := game.Tick()

	if event == nil || event.Type != string(GameOver) {
		t.Fatalf("event = %#v, want game over", event)
	}
	if game.reason != "wall" || game.status != GameOver {
		t.Fatalf("reason/status = %q/%q, want wall/gameover", game.reason, game.status)
	}
}

func TestSelfCollisionEndsGame(t *testing.T) {
	game := newTestGame(t, 6, 6)
	game.snake = []Point{
		{X: 2, Y: 2},
		{X: 2, Y: 3},
		{X: 1, Y: 3},
		{X: 1, Y: 2},
		{X: 2, Y: 1},
	}
	game.direction = Left

	event := game.Tick()

	if event == nil || event.Type != string(GameOver) || game.reason != "self" {
		t.Fatalf("event/state = %#v/%q, want self collision", event, game.reason)
	}
}

func TestMovingIntoVacatingTailIsAllowed(t *testing.T) {
	game := newTestGame(t, 4, 4)
	game.snake = []Point{
		{X: 1, Y: 1},
		{X: 1, Y: 2},
		{X: 0, Y: 2},
		{X: 0, Y: 1},
	}
	game.direction = Left
	game.food = Point{X: 3, Y: 3}

	event := game.Tick()

	if event != nil || game.status != Playing {
		t.Fatalf("event/status = %#v/%q, expected a valid move", event, game.status)
	}
	if game.snake[0] != (Point{X: 0, Y: 1}) {
		t.Fatalf("head = %+v, want vacated tail cell", game.snake[0])
	}
}

func TestPauseAndResumeControlTicks(t *testing.T) {
	game := newTestGame(t, 12, 8)
	before := game.Snapshot()
	if !game.Pause() {
		t.Fatal("expected pause to succeed")
	}
	game.Tick()
	if got := game.Snapshot(); got.Snake[0] != before.Snake[0] {
		t.Fatal("snake moved while paused")
	}
	if !game.Resume() {
		t.Fatal("expected resume to succeed")
	}
	game.Tick()
	if got := game.Snapshot(); got.Snake[0] == before.Snake[0] {
		t.Fatal("snake did not move after resuming")
	}
}

func TestFillingBoardWins(t *testing.T) {
	game := newTestGame(t, 4, 4)
	game.snake = []Point{
		{X: 2, Y: 3}, {X: 1, Y: 3}, {X: 0, Y: 3}, {X: 0, Y: 2},
		{X: 1, Y: 2}, {X: 2, Y: 2}, {X: 3, Y: 2}, {X: 3, Y: 1},
		{X: 2, Y: 1}, {X: 1, Y: 1}, {X: 0, Y: 1}, {X: 0, Y: 0},
		{X: 1, Y: 0}, {X: 2, Y: 0}, {X: 3, Y: 0},
	}
	game.direction = Right
	game.food = Point{X: 3, Y: 3}

	event := game.Tick()

	if event == nil || event.Type != string(Won) || game.status != Won {
		t.Fatalf("event/status = %#v/%q, want win", event, game.status)
	}
	if game.score != 10 {
		t.Fatalf("score = %d, want 10", game.score)
	}
}
