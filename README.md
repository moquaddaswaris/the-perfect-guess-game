# The Perfect Guess Game

A clean, interactive **Number Guessing Game** available both as a responsive **web app** and a **Python CLI** version. Try to uncover the secret number in as few attempts as possible!

## Features

### Web Version (`index.html`, `style.css`, `script.js`)
- **Adaptive Light & Dark Theme**: Automatically matches your system color scheme with high-contrast colors, plus High Contrast / Forced Colors Mode support.
- **Difficulty Presets**: Switch between **Easy (1–50)**, **Classic (1–100)**, and **Hard (1–500)**.
- **Live Range Narrowing**: Displays your remaining valid range (`1 – 100`) and updates a visual range meter after every guess.
- **Smart Feedback & Proximity Hints**: Tells you whether to aim higher or lower, highlights when you are getting warm or scorching close, and guards against invalid or duplicate guesses.
- **Guess History & Best Score**: Keeps a list of your previous guesses with direction badges and saves your personal best score per difficulty in `localStorage`.
- **Accessible & Keyboard-Friendly**: Built with semantic HTML, labeled controls, live status announcements, and reduced-motion support.

### Python CLI Version (`main.py`)
- Interactive terminal gameplay for guessing a random number between `1` and `100`.
- Input validation for non-numeric or out-of-range entries.
- Replay prompt so you can start a new round without restarting the script.

## How to Play

### Play in Your Browser
1. Clone or download this repository.
2. Open [`index.html`](index.html) directly in any modern web browser (or serve the folder with a local server such as VS Code Live Server or `python -m http.server`).
3. Choose a difficulty range, enter a whole number, and press **Enter** or click **Guess**.

### Play in the Terminal (Python)
Requires Python 3.8 or newer:

```bash
python main.py
```

## Project Structure

```text
The perfect guess game/
├── index.html   # Semantic markup for the web game UI
├── style.css    # Responsive light/dark styling and accessibility rules
├── script.js    # Game state, range narrowing, history, and best-score logic
├── main.py      # Terminal-based Python version of the game
└── README.md    # Project documentation
```

## Built With

- **HTML5**, **CSS3**, and **Vanilla JavaScript** (no external frameworks or build tools required)
- **Python 3** (`random` standard library module)
