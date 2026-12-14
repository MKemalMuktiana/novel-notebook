package main

import (
	"encoding/json"
	"errors"
	"syscall/js"

	"novel-notebook/internal/snake"
)

type wasmAPI struct {
	game   *snake.Game
	width  int
	height int
}

type response struct {
	State    *snake.Snapshot `json:"state,omitempty"`
	Event    *snake.Event    `json:"event,omitempty"`
	Accepted *bool           `json:"accepted,omitempty"`
	Error    string          `json:"error,omitempty"`
}

var retainedFunctions []js.Func

func main() {
	api := &wasmAPI{}
	object := js.Global().Get("Object").New()
	api.bind(object, "newGame", api.newGame)
	api.bind(object, "setDirection", api.setDirection)
	api.bind(object, "tick", api.tick)
	api.bind(object, "pause", api.pause)
	api.bind(object, "resume", api.resume)
	api.bind(object, "restart", api.restart)
	api.bind(object, "snapshot", api.snapshot)
	js.Global().Set("snakeWasm", object)
	select {}
}

func (a *wasmAPI) bind(object js.Value, name string, call func([]js.Value) response) {
	function := js.FuncOf(func(_ js.Value, args []js.Value) any {
		result, err := json.Marshal(call(args))
		if err != nil {
			return `{"error":"could not encode game state"}`
		}
		return string(result)
	})
	retainedFunctions = append(retainedFunctions, function)
	object.Set(name, function)
}

func (a *wasmAPI) newGame(args []js.Value) response {
	if len(args) != 2 || args[0].Type() != js.TypeNumber || args[1].Type() != js.TypeNumber {
		return response{Error: "board width and height are required"}
	}
	game, err := snake.NewGame(args[0].Int(), args[1].Int())
	if err != nil {
		return response{Error: err.Error()}
	}
	a.game = game
	a.width = args[0].Int()
	a.height = args[1].Int()
	return a.result(nil, nil)
}

func (a *wasmAPI) setDirection(args []js.Value) response {
	if a.game == nil {
		return response{Error: "game has not started"}
	}
	if len(args) != 1 || args[0].Type() != js.TypeString {
		return response{Error: "direction is required"}
	}
	direction := snake.Direction(args[0].String())
	accepted := a.game.SetDirection(direction)
	return a.result(nil, &accepted)
}

func (a *wasmAPI) tick(_ []js.Value) response {
	if a.game == nil {
		return response{Error: "game has not started"}
	}
	return a.result(a.game.Tick(), nil)
}

func (a *wasmAPI) pause(_ []js.Value) response {
	if a.game == nil {
		return response{Error: "game has not started"}
	}
	accepted := a.game.Pause()
	return a.result(nil, &accepted)
}

func (a *wasmAPI) resume(_ []js.Value) response {
	if a.game == nil {
		return response{Error: "game has not started"}
	}
	accepted := a.game.Resume()
	return a.result(nil, &accepted)
}

func (a *wasmAPI) restart(_ []js.Value) response {
	return a.newGame([]js.Value{
		js.ValueOf(a.width),
		js.ValueOf(a.height),
	})
}

func (a *wasmAPI) snapshot(_ []js.Value) response {
	if a.game == nil {
		return response{Error: "game has not started"}
	}
	return a.result(nil, nil)
}

func (a *wasmAPI) result(event *snake.Event, accepted *bool) response {
	if a.game == nil {
		return response{Error: errors.New("game has not started").Error()}
	}
	state := a.game.Snapshot()
	return response{State: &state, Event: event, Accepted: accepted}
}
