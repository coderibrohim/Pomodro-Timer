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
const ambientListEl = document.getElementById("ambientList");

const CIRCUMFERENCE = 2 * Math.PI * 90;
ringEl.style.strokeDasharray = CIRCUMFERENCE;

let interval = null;
let mode = "work";
const durations = { work: 1500, break: 300 };
const remaining = { work: 1500, break: 300 };
let timeLeft = remaining.work;

function updateTimer() {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  timerEl.textContent = `${String(minutes).padStart(2, "0")}:${String(
    seconds
  ).padStart(2, "0")}`;
  const progress = timeLeft / durations[mode];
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
  if (newMode === mode) return;
  clearInterval(interval);
  interval = null;
  messageEl.textContent = "";

  remaining[mode] = timeLeft;
  mode = newMode;
  timeLeft = remaining[mode];
  workEl.classList.toggle("active", mode === "work");
  breakEl.classList.toggle("active", mode === "break");
  updateTimer();
}

// ----- Vaqtni sozlash -----
function applySettings(m, minutes) {
  if (!minutes || minutes < 1) return;
  durations[m] = minutes * 60;
  remaining[m] = minutes * 60;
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

updateTimer();

// ----- Tema -----
function applyTheme(theme) {
  document.body.classList.toggle("light", theme === "light");
  const iconName = theme === "light" ? "sun" : "moon";
  themeEl.innerHTML = `<i data-lucide="${iconName}"></i>`;
  lucide.createIcons();
}

themeEl.addEventListener("click", () => {
  const next = document.body.classList.contains("light") ? "dark" : "light";
  applyTheme(next);
  localStorage.setItem("theme", next);
});

// ----- Fon tovushlari -----
const sounds = [
  { id: "rain", name: "Yomg'ir", icon: "cloud-rain", file: "sounds/rain.mp3" },
  { id: "waves", name: "To'lqin", icon: "waves", file: "sounds/sea.mp3" },
  { id: "fire", name: "Olov", icon: "flame", file: "sounds/fire.mp3" },
  { id: "wind", name: "Shamol", icon: "wind", file: "sounds/wind.mp3" },
  { id: "birds", name: "Qushlar", icon: "bird", file: "sounds/birds.mp3" },
  { id: "night", name: "Tungi o'rmon", icon: "moon", file: "sounds/night.mp3" },
  {
    id: "library",
    name: "Kutubxona",
    icon: "book-open",
    file: "sounds/library.mp3",
  },
  { id: "cafe", name: "Kafe", icon: "coffee", file: "sounds/coffee.mp3" },
];

sounds.forEach((s) => {
  const audio = new Audio(s.file);
  audio.loop = true;
  audio.preload = "none";

  const item = document.createElement("div");
  item.className = "sound-item";

  const iconBtn = document.createElement("button");
  iconBtn.className = "sound-icon";
  iconBtn.setAttribute("aria-label", s.name);
  iconBtn.innerHTML = `<i data-lucide="${s.icon}"></i>`;

  const label = document.createElement("span");
  label.className = "sound-label";
  label.textContent = s.name;

  const slider = document.createElement("input");
  slider.type = "range";
  slider.min = 0;
  slider.max = 100;
  slider.value = 0;

  function setVolume(value) {
    slider.value = value;
    audio.volume = value / 100;
    item.classList.toggle("on", value > 0);
    if (value > 0 && audio.paused) {
      audio.play().catch(() => {});
    } else if (value === 0) {
      audio.pause();
    }
  }

  // Ikonni bosish: yoqish (50%) yoki o'chirish
  iconBtn.addEventListener("click", () => {
    setVolume(Number(slider.value) > 0 ? 0 : 50);
  });

  slider.addEventListener("input", () => setVolume(Number(slider.value)));

  item.append(iconBtn, label, slider);
  ambientListEl.appendChild(item);
});

// Ikonlarni chizish va temani qo'llash (eng oxirida)
applyTheme(localStorage.getItem("theme") || "dark");
lucide.createIcons();
