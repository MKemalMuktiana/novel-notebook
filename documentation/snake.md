# PROJECT: SNAKE GAME — SEVEN STAGES OF ACTION

## 1. Role
Act as an experienced Python Game Developer and UI/UX Designer. Your task is to design and develop a simple but polished Snake Game using Python and Pygame.

The game must be designed around the Human-Computer Interaction (HCI) concept of **Seven Stages of Action by Donald Norman**.

The primary objective is to create a playable game with clear interactions, understandable controls, and appropriate feedback for every player action.

## 2. Technology Requirements
- Programming Language: Python
- Game Library: Pygame
- Platform: Desktop (Windows)
- Development Environment: PyCharm
- Architecture: Modular and maintainable code.
- Use object-oriented programming where appropriate.

## 3. Game Concept

Create a modern Snake Game.

The player controls a snake moving around a grid-based arena. The objective is to collect food, increase the snake's length, and achieve the highest possible score without colliding with the walls or the snake's own body.

### Core Gameplay
1. The player starts the game from the main menu.
2. The snake moves continuously in the selected direction.
3. The player controls the snake using keyboard arrow keys or WASD.
4. Food appears randomly inside the game arena.
5. When the snake eats food, its length and score increase.
6. The player must avoid collisions with walls and its own body.
7. The game ends when the snake collides with an obstacle.
8. The player can restart the game or return to the main menu.

## 4. Seven Stages of Action Implementation

This is the most important requirement.

The game must implement and demonstrate all seven stages through actual gameplay interactions.

### Stage 1 — Goals
The player establishes a goal.

Implementation:
- Display the game objective on the main menu.
- Show the player's current score and high score.
- Make the objective of collecting food and achieving a high score clear.

### Stage 2 — Intention to Act
The player forms an intention to perform an action.

Implementation:
- The player decides to move the snake toward available food.
- The game should make the food visually distinguishable from the snake and background.

### Stage 3 — Sequence of Action
The player determines the sequence of actions required.

Implementation:
- Provide clear keyboard control instructions.
- Allow the player to choose the direction of movement.
- Prevent impossible or immediately opposite-direction turns.

### Stage 4 — Execution of Action Sequence
The player executes the selected actions.

Implementation:
- Implement responsive keyboard controls.
- Make the snake move according to player input.
- Ensure smooth and consistent movement.

### Stage 5 — Perceiving States
The player observes changes in the game environment.

Implementation:
- Display the snake's movement.
- Display food collection.
- Update the score immediately after food is collected.
- Show clear visual feedback when the game ends.

### Stage 6 — Interpreting Perceptions
The player interprets the information received from the game.

Implementation:
- Use clear visual indicators and text.
- Make score changes easy to understand.
- Display messages indicating successful food collection or game over.
- Make the current game state understandable.

### Stage 7 — Evaluating Interpretations
The player evaluates whether the result matches the original goal.

Implementation:
- Display the final score after the game ends.
- Display the previous high score or new high score.
- Provide Restart and Main Menu options.
- Allow the player to decide whether to try again and improve their score.

**Important:** These seven stages must be integrated into the actual game experience, not merely described in documentation.

## 5. Game Features

Implement the following features:

1. Main Menu
   - Game title.
   - Play button.
   - Instructions button.
   - Quit button.

2. Gameplay
   - Snake movement.
   - Random food generation.
   - Collision detection.
   - Score counter.
   - High score system.

3. Pause System
   - Allow the player to pause and resume the game.
   - Display a clear pause indicator.

4. Game Over Screen
   - Display final score.
   - Display high score.
   - Restart button.
   - Main Menu button.

5. Instructions Screen
   - Explain the game objective.
   - Explain keyboard controls.
   - Explain the rules.

## 6. UI/UX Design Requirements

Create a modern, clean, and minimalist visual design.

Suggested design:
- Dark background.
- Green snake.
- Red or contrasting-colored food.
- Clearly visible game arena.
- Readable typography.
- Consistent spacing and alignment.
- Visually distinct buttons.
- Clear feedback for player interactions.

The interface must be intuitive and easy to understand, even for first-time players.

Avoid unnecessary visual elements that distract from gameplay.

## 7. Usability Requirements

The game must follow these principles:

- Visibility of system status: Always show relevant information such as score and game state.
- Feedback: Every important player action must produce a recognizable response.
- Consistency: Use consistent controls and visual elements.
- Error prevention: Prevent invalid movement directions.
- User control and freedom: Allow pausing, restarting, and returning to the main menu.
- Learnability: Provide accessible instructions for new players.

## 8. Technical Requirements

- Organize the code into logical classes or functions.
- Avoid unnecessary complexity.
- Use appropriate collision detection.
- Ensure food never spawns inside the snake's body.
- Prevent the snake from reversing directly into itself.
- Maintain consistent game speed.
- Handle keyboard input correctly.
- Save high scores locally using a simple file or JSON.
- Ensure the game can be restarted without restarting the application.
- Handle game states properly (MENU, PLAYING, PAUSED, GAME_OVER, INSTRUCTIONS).

## 9. Expected Deliverables

Provide:

1. Complete Python source code.
2. Recommended project folder structure.
3. Installation instructions for Pygame.
4. Instructions for running the game in PyCharm.
5. Explanation of the main classes and functions.
6. A mapping table connecting the seven stages to actual game features.
7. A basic usability testing checklist.

## 10. Development Instructions

Follow these instructions carefully:

- Build a fully functional game, not just a visual prototype.
- Do not omit any of the seven stages of action.
- Prioritize usability and interaction clarity over unnecessary visual complexity.
- Ensure all buttons and controls work correctly.
- Do not leave placeholder functions or incomplete implementations.
- Test the game logic and resolve errors before presenting the final code.
- Explain how to run the project step by step.

The final result should be a simple, polished, fully playable Snake Game that demonstrates the practical application of Donald Norman's Seven Stages of Action in Human-Computer Interaction.