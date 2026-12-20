const TIME_LIMIT = 15;
const TOTAL = 10;

const screens = {
  start: document.getElementById("start"),
  game: document.getElementById("game"),
  result: document.getElementById("result")
};
const topicEl = document.getElementById("topic");
const progressEl = document.getElementById("progress");
const timerEl = document.getElementById("timer");
const fillEl = document.getElementById("fill");
const questionEl = document.getElementById("question");
const optionsEl = document.getElementById("options");
const nextBtn = document.getElementById("next");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");

let pool = [];
let index = 0;
let score = 0;
let timeLeft = TIME_LIMIT;
let timerId = null;
let locked = false;

function show(name) {
  Object.values(screens).forEach(s => s.classList.remove("active"));
  screens[name].classList.add("active");
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function startQuiz() {
  const topic = topicEl.value;
  const filtered = topic === "all" ? questions : questions.filter(q => q.topic === topic);
  pool = shuffle(filtered).slice(0, TOTAL);
  index = 0;
  score = 0;
  show("game");
  loadQuestion();
}

function loadQuestion() {
  locked = false;
  nextBtn.disabled = true;
  const current = pool[index];
  progressEl.textContent = `Question ${index + 1} of ${pool.length}`;
  fillEl.style.width = `${(index / pool.length) * 100}%`;
  questionEl.textContent = current.q;
  optionsEl.innerHTML = "";
  current.options.forEach((text, i) => {
    const btn = document.createElement("button");
    btn.className = "option";
    btn.textContent = text;
    btn.addEventListener("click", () => choose(i));
    optionsEl.appendChild(btn);
  });
  startTimer();
}

function startTimer() {
  clearInterval(timerId);
  timeLeft = TIME_LIMIT;
  updateTimer();
  timerId = setInterval(() => {
    timeLeft--;
    updateTimer();
    if (timeLeft <= 0) choose(-1);
  }, 1000);
}

function updateTimer() {
  timerEl.textContent = `${timeLeft}s`;
  timerEl.classList.toggle("low", timeLeft <= 5);
}

function choose(selected) {
  if (locked) return;
  locked = true;
  clearInterval(timerId);
  const correct = pool[index].answer;
  const buttons = optionsEl.querySelectorAll(".option");
  buttons.forEach((btn, i) => {
    btn.disabled = true;
    if (i === correct) btn.classList.add("correct");
    if (i === selected && i !== correct) btn.classList.add("wrong");
  });
  if (selected === correct) score++;
  nextBtn.textContent = index === pool.length - 1 ? "Finish" : "Next";
  nextBtn.disabled = false;
}

function finish() {
  show("result");
  scoreEl.textContent = `You scored ${score} out of ${pool.length}`;
  let best = 0;
  try {
    best = Number(localStorage.getItem("bestScore")) || 0;
    if (score > best) {
      best = score;
      localStorage.setItem("bestScore", best);
    }
  } catch (e) {
    best = score;
  }
  bestEl.textContent = `Best score: ${best}`;
}

nextBtn.addEventListener("click", () => {
  index++;
  if (index >= pool.length) finish();
  else loadQuestion();
});

document.getElementById("startBtn").addEventListener("click", startQuiz);
document.getElementById("restart").addEventListener("click", () => show("start"));
