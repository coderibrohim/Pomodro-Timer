const startEl = document.getElementById("start");
const stopEl = document.getElementById("stop");
const resetEl = document.getElementById("reset");
const timerEl = document.getElementById("timer");
const messageEl = document.getElementById("message");
const workEl = document.getElementById("work");
const breakEl = document.getElementById("break");
const ringEl = document.getElementById("ring");
const themeEl = document.getElementById("theme");
const workInput = document.getElementById("workInput");
const breakInput = document.getElementById("breakInput");

const CIRCUMFERENCE = 2 * Math.PI * 90; // doira uzunligi
ringEl.style.strokeDasharray = CIRCUMFERENCE;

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
  const progress = timeLeft / durations[mode]; // 1 dan 0 gacha
  ringEl.style.strokeDashoffset = CIRCUMFERENCE * (1 - progress);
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

// ----- Vaqtni sozlash -----
function applySettings(m, minutes) {
  if (!minutes || minutes < 1) return; // noto'g'ri qiymatni e'tiborsiz qoldir

  durations[m] = minutes * 60;
  remaining[m] = minutes * 60;

  // Agar hozir shu rejim ochiq bo'lsa, taymerni ham yangila
  if (m === mode) {
    clearInterval(interval);
    interval = null;
    timeLeft = durations[m];
    messageEl.textContent = "";
    updateTimer();
  }
}

workInput.addEventListener("change", () => {
  applySettings("work", Number(workInput.value));
  workEl.textContent = `Ish ${workInput.value}`;
});

breakInput.addEventListener("change", () => {
  applySettings("break", Number(breakInput.value));
  breakEl.textContent = `Tanaffus ${breakInput.value}`;
});

// ----- Tugmalar -----
startEl.addEventListener("click", startTimer);
stopEl.addEventListener("click", stopTimer);
resetEl.addEventListener("click", resetTimer);
workEl.addEventListener("click", () => switchMode("work"));
breakEl.addEventListener("click", () => switchMode("break"));

updateTimer(); // sahifa ochilganda 25:00 ko'rinsin

// ----- Tema -----
function applyTheme(theme) {
  document.body.classList.toggle("light", theme === "light");
  themeEl.textContent = theme === "light" ? "☀️" : "🌙";
}

themeEl.addEventListener("click", () => {
  const next = document.body.classList.contains("light") ? "dark" : "light";
  applyTheme(next);
  localStorage.setItem("theme", next); // keyingi safar eslab qolish uchun
});

applyTheme(localStorage.getItem("theme") || "dark");

// ----- Fon tovushlari -----
const sounds = [
  { id: "rain", name: "🌧️ Yomg'ir", file: "sounds/rain.mp3" },
  { id: "waves", name: "🌊 To'lqin", file: "sounds/sea.mp3" },
  { id: "fire", name: "🔥 Olov", file: "sounds/fire.mp3" },
  { id: "wind", name: "💨 Shamol", file: "sounds/wind.mp3" },
  { id: "birds", name: "🐦 Qushlar", file: "sounds/birds.mp3" },
  { id: "night", name: "🌙 Tungi o'rmon", file: "sounds/night.mp3" },
  { id: "library", name: "📚 Kutubxona", file: "sounds/library.mp3" },
  { id: "cafe", name: "☕ Coffee", file: "sounds/coffee.mp3" },
];

const ambientListEl = document.getElementById("ambientList");
const savedVolumes = JSON.parse(localStorage.getItem("volumes") || "{}");

function saveVolumes() {
  const data = {};
  sounds.forEach((s) => (data[s.id] = Number(s.slider.value)));
  localStorage.setItem("volumes", JSON.stringify(data));
}

sounds.forEach((s) => {
  s.audio = new Audio(s.file);
  s.audio.loop = true;

  const row = document.createElement("div");
  row.className = "sound-row";

  const label = document.createElement("span");
  label.className = "sound-name";
  label.textContent = s.name;

  const slider = document.createElement("input");
  slider.type = "range";
  slider.min = 0;
  slider.max = 100;
  slider.value = 0;
  s.slider = slider;

  slider.addEventListener("input", () => {
    const volume = slider.value / 100;
    s.audio.volume = volume;
    row.classList.toggle("on", volume > 0);

    if (volume > 0 && s.audio.paused) {
      s.audio.play().catch(() => {});
    } else if (volume === 0) {
      s.audio.pause();
    }
    saveVolumes();
  });

  row.append(label, slider);
  ambientListEl.appendChild(row);
});
