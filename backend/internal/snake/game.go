package snake

import (
	"errors"
	"math/rand"
	"time"
)

type Point struct {
	X int `json:"x"`
	Y int `json:"y"`
}

type Direction string

const (
	Up    Direction = "up"
	Down  Direction = "down"
	Left  Direction = "left"
	Right Direction = "right"
)

type Status string

const (
	Playing  Status = "playing"
	Paused   Status = "paused"
	GameOver Status = "gameover"
	Won      Status = "won"
)

type Snapshot struct {
	Width     int       `json:"width"`
	Height    int       `json:"height"`
	Snake     []Point   `json:"snake"`
	Food      Point     `json:"food"`
	Direction Direction `json:"direction"`
	Score     int       `json:"score"`
	Status    Status    `json:"status"`
	Reason    string    `json:"reason,omitempty"`
}

type Event struct {
	Type    string `json:"type"`
	Message string `json:"message"`
}

type Game struct {
	width            int
	height           int
	snake            []Point
	food             Point
	direction        Direction
	pendingDirection Direction
	hasPending       bool
	score            int
	status           Status
	reason           string
	random           *rand.Rand
}

func NewGame(width, height int) (*Game, error) {
	return NewGameWithRandom(width, height, rand.New(rand.NewSource(time.Now().UnixNano())))
}

func NewGameWithRandom(width, height int, random *rand.Rand) (*Game, error) {
	if width < 4 || height < 4 {
		return nil, errors.New("board dimensions must be at least 4 by 4")
	}
	if random == nil {
		return nil, errors.New("random source is required")
	}

	head := Point{X: width / 2, Y: height / 2}
	game := &Game{
		width:     width,
		height:    height,
		snake:     []Point{head, {X: head.X - 1, Y: head.Y}, {X: head.X - 2, Y: head.Y}},
		direction: Right,
		status:    Playing,
		random:    random,
	}
	if !game.placeFood() {
		return nil, errors.New("could not place food on the board")
	}
	return game, nil
}

func (g *Game) Snapshot() Snapshot {
	snake := append([]Point(nil), g.snake...)
	return Snapshot{
		Width:     g.width,
		Height:    g.height,
		Snake:     snake,
		Food:      g.food,
		Direction: g.direction,
		Score:     g.score,
		Status:    g.status,
		Reason:    g.reason,
	}
}

func (g *Game) SetDirection(direction Direction) bool {
	if g.status != Playing || !validDirection(direction) || g.hasPending {
		return false
	}
	if direction == g.direction || opposite(direction, g.direction) {
		return false
	}
	g.pendingDirection = direction
	g.hasPending = true
	return true
}

func (g *Game) Tick() *Event {
	if g.status != Playing {
		return nil
	}
	if g.hasPending {
		g.direction = g.pendingDirection
		g.hasPending = false
	}

	head := g.snake[0]
	next := head
	switch g.direction {
	case Up:
		next.Y--
	case Down:
		next.Y++
	case Left:
		next.X--
	case Right:
		next.X++
	}

	if next.X < 0 || next.X >= g.width || next.Y < 0 || next.Y >= g.height {
		return g.endGame(GameOver, "wall", "Game Over — menabrak dinding.")
	}

	eating := next == g.food
	bodyLength := len(g.snake)
	if !eating {
		bodyLength--
	}
	for i := 0; i < bodyLength; i++ {
		if next == g.snake[i] {
			return g.endGame(GameOver, "self", "Game Over — menabrak tubuh sendiri.")
		}
	}

	if eating {
		g.snake = append([]Point{next}, g.snake...)
		g.score += 10
		if !g.placeFood() {
			return g.endGame(Won, "board_filled", "Papan penuh — kamu menang!")
		}
		return &Event{Type: "ate", Message: "Makanan dimakan! +10"}
	}

	g.snake = append([]Point{next}, g.snake[:len(g.snake)-1]...)
	return nil
}

func (g *Game) Pause() bool {
	if g.status != Playing {
		return false
	}
	g.status = Paused
	return true
}

func (g *Game) Resume() bool {
	if g.status != Paused {
		return false
	}
	g.status = Playing
	return true
}

func (g *Game) endGame(status Status, reason, message string) *Event {
	g.status = status
	g.reason = reason
	return &Event{Type: string(status), Message: message}
}

func (g *Game) placeFood() bool {
	available := make([]Point, 0, g.width*g.height-len(g.snake))
	for y := 0; y < g.height; y++ {
		for x := 0; x < g.width; x++ {
			candidate := Point{X: x, Y: y}
			occupied := false
			for _, segment := range g.snake {
				if candidate == segment {
					occupied = true
					break
				}
			}
			if !occupied {
				available = append(available, candidate)
			}
		}
	}
	if len(available) == 0 {
		return false
	}
	g.food = available[g.random.Intn(len(available))]
	return true
}

func validDirection(direction Direction) bool {
	switch direction {
	case Up, Down, Left, Right:
		return true
	default:
		return false
	}
}

func opposite(first, second Direction) bool {
	return first == Up && second == Down ||
		first == Down && second == Up ||
		first == Left && second == Right ||
		first == Right && second == Left
}
