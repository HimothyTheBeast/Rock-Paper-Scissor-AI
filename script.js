const choices = {
  rock: { emoji: "✊", name: "ROCK" },
  paper: { emoji: "✋", name: "PAPER" },
  scissors: { emoji: "✌️", name: "SCISSORS" }
};

const beats = {
  rock: "scissors",
  paper: "rock",
  scissors: "paper"
};

let playerScore = 0;
let cpuScore = 0;
let round = 1;
let muted = false;
let locked = false;

const playerScoreEl = document.querySelector("#playerScore");
const cpuScoreEl = document.querySelector("#cpuScore");
const roundLabelEl = document.querySelector("#roundLabel");
const playerDisplay = document.querySelector("#playerDisplay");
const cpuDisplay = document.querySelector("#cpuDisplay");
const resultEl = document.querySelector("#result");
const moveButtons = [...document.querySelectorAll(".move-button")];
const soundButton = document.querySelector("#soundButton");
const resetButton = document.querySelector("#resetButton");

function playTone(frequency, duration = 0.08) {
  if (muted) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const context = new AudioContext();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.035, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + duration);
  } catch (_) {
    // Audio is optional; the game remains fully playable without it.
  }
}

function setDisplay(display, choice) {
  display.querySelector(".choice-emoji").textContent = choices[choice].emoji;
  display.querySelector(".choice-name").textContent = choices[choice].name;
  display.classList.remove("reveal");
  void display.offsetWidth;
  display.classList.add("reveal");
}

function playRound(playerChoice) {
  if (locked) return;
  locked = true;
  moveButtons.forEach(button => button.disabled = true);

  const cpuChoice = Object.keys(choices)[Math.floor(Math.random() * 3)];
  setDisplay(playerDisplay, playerChoice);
  setDisplay(cpuDisplay, cpuChoice);
  playerDisplay.className = "choice-display player-display";
  cpuDisplay.className = "choice-display cpu-display";

  let outcome;
  if (playerChoice === cpuChoice) {
    outcome = "DRAW";
    playerDisplay.classList.add("draw");
    cpuDisplay.classList.add("draw");
    playTone(220);
  } else if (beats[playerChoice] === cpuChoice) {
    playerScore += 1;
    outcome = "YOU WIN!";
    playerDisplay.classList.add("win");
    playTone(480);
  } else {
    cpuScore += 1;
    outcome = "CPU WINS";
    cpuDisplay.classList.add("win");
    playTone(150);
  }

  playerScoreEl.textContent = playerScore;
  cpuScoreEl.textContent = cpuScore;
  resultEl.textContent = outcome;

  round += 1;
  setTimeout(() => {
    roundLabelEl.textContent = `ROUND ${round}`;
    moveButtons.forEach(button => button.disabled = false);
    locked = false;
  }, 450);
}

function resetGame() {
  playerScore = 0;
  cpuScore = 0;
  round = 1;
  playerScoreEl.textContent = "0";
  cpuScoreEl.textContent = "0";
  roundLabelEl.textContent = "ROUND 1";
  resultEl.textContent = "Choose your move";
  playerDisplay.querySelector(".choice-emoji").textContent = "✊";
  playerDisplay.querySelector(".choice-name").textContent = "YOU";
  cpuDisplay.querySelector(".choice-emoji").textContent = "✊";
  cpuDisplay.querySelector(".choice-name").textContent = "CPU";
  playerDisplay.className = "choice-display player-display";
  cpuDisplay.className = "choice-display cpu-display";
  playTone(300);
}

moveButtons.forEach(button => {
  button.addEventListener("click", () => playRound(button.dataset.choice));
});

soundButton.addEventListener("click", () => {
  muted = !muted;
  soundButton.classList.toggle("muted", muted);
  soundButton.setAttribute("aria-label", muted ? "Unmute sound" : "Mute sound");
  soundButton.setAttribute("title", muted ? "Unmute sound" : "Mute sound");
});

resetButton.addEventListener("click", resetGame);
