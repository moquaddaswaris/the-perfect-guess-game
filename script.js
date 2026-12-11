const form = document.querySelector("#guess-form");
const inputValue = document.querySelector("#input-value");
const submitBtn = document.querySelector("#submit-btn");
const resetBtn = document.querySelector("#reset-btn");
const msgBox = document.querySelector("#msg-box");
const msgIcon = msgBox.querySelector(".msg-icon");
const msgText = msgBox.querySelector(".msg-text");

const attemptsCountEl = document.querySelector("#attempts-count");
const rangeDisplayEl = document.querySelector("#range-display");
const bestScoreEl = document.querySelector("#best-score");
const rangeFillEl = document.querySelector("#range-fill");
const rangeMinLabel = document.querySelector("#range-min-label");
const rangeMaxLabel = document.querySelector("#range-max-label");

const historyListEl = document.querySelector("#history-list");
const historyEmptyEl = document.querySelector("#history-empty");
const difficultyRadios = document.querySelectorAll('input[name="difficulty"]');

let maxNumber = 100;
let computerNumber = 0;
let guesses = 0;
let minPossible = 1;
let maxPossible = 100;
let previousGuesses = new Set();
let isGameOver = false;

function getBestScoreKey(limit) {
    return `perfect-guess-best-${limit}`;
}

function readBestScore(limit) {
    try {
        const stored = localStorage.getItem(getBestScoreKey(limit));
        const parsed = stored ? Number.parseInt(stored, 10) : NaN;
        return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
    } catch {
        return null;
    }
}

function saveBestScore(limit, score) {
    try {
        localStorage.setItem(getBestScoreKey(limit), String(score));
    } catch {
        // Ignore storage errors when site data is restricted
    }
}

const SVG_NS = "http://www.w3.org/2000/svg";

const ICONS = {
    target: [
        { tag: "circle", attrs: { cx: "12", cy: "12", r: "9" } },
        { tag: "circle", attrs: { cx: "12", cy: "12", r: "5" } },
        { tag: "circle", attrs: { cx: "12", cy: "12", r: "1.5", fill: "currentColor" } },
    ],
    low: [
        { tag: "path", attrs: { d: "M12 19V5" } },
        { tag: "path", attrs: { d: "M5 12l7-7 7 7" } },
    ],
    high: [
        { tag: "path", attrs: { d: "M12 5v14" } },
        { tag: "path", attrs: { d: "M19 12l-7 7-7-7" } },
    ],
    error: [
        { tag: "circle", attrs: { cx: "12", cy: "12", r: "9" } },
        { tag: "path", attrs: { d: "M12 8v4" } },
        { tag: "path", attrs: { d: "M12 16h.01" } },
    ],
    repeat: [
        { tag: "path", attrs: { d: "M17 2l4 4-4 4" } },
        { tag: "path", attrs: { d: "M3 11v-1a4 4 0 0 1 4-4h14" } },
        { tag: "path", attrs: { d: "M7 22l-4-4 4-4" } },
        { tag: "path", attrs: { d: "M21 13v1a4 4 0 0 1-4 4H3" } },
    ],
    win: [
        { tag: "circle", attrs: { cx: "12", cy: "12", r: "9" } },
        { tag: "path", attrs: { d: "M9 12l2.2 2.2L15.5 9.8" } },
    ],
};

function createIconSvg(iconName) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2.2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");

    for (const shape of ICONS[iconName] || ICONS.target) {
        const el = document.createElementNS(SVG_NS, shape.tag);
        for (const [key, val] of Object.entries(shape.attrs)) {
            el.setAttribute(key, val);
        }
        svg.append(el);
    }

    return svg;
}

function setMessage(state, iconName, text) {
    msgBox.dataset.state = state;
    msgIcon.replaceChildren(createIconSvg(iconName));
    msgText.textContent = text;

    msgBox.classList.remove("is-updated");
    // Force reflow so the subtle pop-in restarts cleanly
    void msgBox.offsetWidth;
    msgBox.classList.add("is-updated");
}

function updateStatsUI() {
    attemptsCountEl.textContent = String(guesses);
    rangeDisplayEl.textContent = `${minPossible} – ${maxPossible}`;

    const best = readBestScore(maxNumber);
    bestScoreEl.textContent = best !== null ? `${best}` : "—";

    const totalSpan = Math.max(1, maxNumber - 1);
    const startPercent = ((minPossible - 1) / totalSpan) * 100;
    const widthPercent = Math.max(4, ((maxPossible - minPossible) / totalSpan) * 100);

    rangeFillEl.style.insetInlineStart = `${Math.min(startPercent, 96)}%`;
    rangeFillEl.style.inlineSize = `${Math.min(widthPercent, 100 - Math.min(startPercent, 96))}%`;
}

function addHistoryChip(guess, direction, symbol) {
    historyEmptyEl.hidden = true;
    historyListEl.hidden = false;

    const item = document.createElement("li");
    item.className = "history-chip";
    item.dataset.dir = direction;

    const numSpan = document.createElement("span");
    numSpan.textContent = String(guess);

    const dirSpan = document.createElement("span");
    dirSpan.setAttribute("aria-hidden", "true");
    dirSpan.textContent = symbol;

    const srLabel = document.createElement("span");
    srLabel.className = "visually-hidden";
    if (direction === "low") {
        srLabel.textContent = " (too low)";
    } else if (direction === "high") {
        srLabel.textContent = " (too high)";
    } else {
        srLabel.textContent = " (correct)";
    }

    item.append(numSpan, dirSpan, srLabel);
    historyListEl.prepend(item);
}

function getProximityHint(distance) {
    if (distance <= 3) {
        return " Scorching close!";
    }
    if (distance <= 10) {
        return " Getting warm!";
    }
    return "";
}

function startNewGame(newMax = maxNumber, shouldFocus = true) {
    maxNumber = newMax;
    computerNumber = Math.floor(Math.random() * maxNumber) + 1;
    guesses = 0;
    minPossible = 1;
    maxPossible = maxNumber;
    previousGuesses.clear();
    isGameOver = false;

    inputValue.disabled = false;
    submitBtn.disabled = false;
    inputValue.value = "";
    inputValue.min = "1";
    inputValue.max = String(maxNumber);
    inputValue.removeAttribute("aria-invalid");

    rangeMinLabel.textContent = "1";
    rangeMaxLabel.textContent = String(maxNumber);

    historyListEl.replaceChildren();
    historyListEl.hidden = true;
    historyEmptyEl.hidden = false;

    setMessage("neutral", "target", `Let's start! Pick a number between 1 and ${maxNumber}.`);
    updateStatsUI();
    if (shouldFocus) {
        inputValue.focus();
    }
}

inputValue.addEventListener("input", () => {
    if (inputValue.getAttribute("aria-invalid") === "true") {
        inputValue.removeAttribute("aria-invalid");
    }
});

form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (isGameOver) {
        return;
    }

    const raw = inputValue.value.trim();
    const userGuess = Number(raw);

    if (raw === "" || !Number.isInteger(userGuess) || userGuess < 1 || userGuess > maxNumber) {
        inputValue.setAttribute("aria-invalid", "true");
        setMessage("error", "error", `Please enter a whole number between 1 and ${maxNumber}.`);
        inputValue.focus();
        return;
    }

    if (previousGuesses.has(userGuess)) {
        inputValue.setAttribute("aria-invalid", "true");
        setMessage("error", "repeat", `You already tried ${userGuess}. Pick a different number!`);
        inputValue.select();
        return;
    }

    inputValue.removeAttribute("aria-invalid");
    previousGuesses.add(userGuess);
    guesses += 1;

    const distance = Math.abs(userGuess - computerNumber);

    if (userGuess > computerNumber) {
        maxPossible = Math.min(maxPossible, userGuess - 1);
        setMessage("high", "high", `Too high! Aim lower than ${userGuess}.${getProximityHint(distance)}`);
        addHistoryChip(userGuess, "high", "↓");
    } else if (userGuess < computerNumber) {
        minPossible = Math.max(minPossible, userGuess + 1);
        setMessage("low", "low", `Too low! Aim higher than ${userGuess}.${getProximityHint(distance)}`);
        addHistoryChip(userGuess, "low", "↑");
    } else {
        isGameOver = true;
        minPossible = computerNumber;
        maxPossible = computerNumber;
        inputValue.disabled = true;
        submitBtn.disabled = true;

        const previousBest = readBestScore(maxNumber);
        const isNewBest = previousBest === null || guesses < previousBest;
        if (isNewBest) {
            saveBestScore(maxNumber, guesses);
        }

        const attemptWord = guesses === 1 ? "attempt" : "attempts";
        const bestText = isNewBest ? " New personal best!" : "";
        setMessage(
            "win",
            "win",
            `Spot on! You found ${computerNumber} in ${guesses} ${attemptWord}.${bestText}`
        );
        addHistoryChip(userGuess, "win", "✓");
        resetBtn.focus();
    }

    updateStatsUI();
    if (!isGameOver) {
        inputValue.value = "";
        inputValue.focus();
    }
});

resetBtn.addEventListener("click", () => {
    startNewGame(maxNumber);
});

for (const radio of difficultyRadios) {
    radio.addEventListener("change", (event) => {
        const selectedMax = Number.parseInt(event.target.value, 10);
        if (Number.isInteger(selectedMax) && selectedMax > 1) {
            startNewGame(selectedMax);
        }
    });
}

const initialChecked = document.querySelector('input[name="difficulty"]:checked');
const initialMax = initialChecked ? Number.parseInt(initialChecked.value, 10) : 100;
startNewGame(Number.isInteger(initialMax) ? initialMax : 100, false);
