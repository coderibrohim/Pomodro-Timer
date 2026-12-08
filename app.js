const startEl = document.getElementById("start");
const stopEl = document.getElementById("stop");
const resetEl = document.getElementById("reset");
const timerEl = document.getElementById("timer");
const messageEl = document.getElementById("message");
const workEl = document.getElementById("work");
const breakEl = document.getElementById("break");

let interval = null;
let mode = "work";
const durations = { work: 1500, break: 300 };
const remaining = { work: 1500, break: 300 };
let timeLeft = remaining.work;

function updateTimer() {
  let minutes = Math.floor(timeLeft / 60);
  let seconds = timeLeft % 60;
  let formattedTime = `${minutes.toString().padStart(2, "0")}:${seconds
    .toString()
    .padStart(2, "0")}`;

  timerEl.textContent = formattedTime;
}

function startTimer() {
  if (interval) return;
  messageEl.textContent = "";
  interval = setInterval(() => {
    timeLeft--;
    updateTimer();
    if (timeLeft === 0) {
      clearInterval(interval);
      interval = null;
      messageEl.textContent = "Time's up!";
      new Audio("sound.mp3").play();
      timeLeft = durations[mode];
      updateTimer();
    }
  }, 1000);
}

function stopTimer() {
  clearInterval(interval);
  interval = null;
}

function resetTimer() {
  clearInterval(interval);
  interval = null;
  messageEl.textContent = "";
  timeLeft = durations[mode];
  updateTimer();
}

function switchMode(newMode) {
  if (newMode === mode) return; // o'sha rejim bosilsa, hech narsa qilma

  clearInterval(interval);
  interval = null;
  messageEl.textContent = "";

  remaining[mode] = timeLeft; // hozirgi rejimning qolgan vaqtini saqla
  mode = newMode;
  timeLeft = remaining[mode]; // yangi rejimning saqlangan vaqtini ol
   workEl.classList.toggle("active", mode === "work");
   breakEl.classList.toggle("active", mode === "break");
  updateTimer();
}

startEl.addEventListener("click", startTimer);
stopEl.addEventListener("click", stopTimer);
resetEl.addEventListener("click", resetTimer);
workEl.addEventListener("click", () => switchMode("work"));
breakEl.addEventListener("click", () => switchMode("break"));

updateTimer(); // sahifa ochilganda 25:00 ko'rinsin
