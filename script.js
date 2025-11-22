const stateLabel = document.getElementById('state-label');
const cycleLabel = document.getElementById('cycle-label');
const minutesEl = document.getElementById('timer-minutes');
const secondsEl = document.getElementById('timer-seconds');
const startPauseBtn = document.getElementById('start-pause');
const resetBtn = document.getElementById('reset');
const skipBtn = document.getElementById('skip');
const completedCount = document.getElementById('completed-count');
const longBreakHint = document.getElementById('long-break-hint');
const upNext = document.getElementById('up-next');
const progressRing = document.getElementById('progress-ring');
const autoStartToggle = document.getElementById('auto-start');
const soundToggle = document.getElementById('sound');
const streakInfo = document.getElementById('streak-info');
const modeButtons = document.querySelectorAll('.mode-switcher__btn');

const workInput = document.getElementById('work-duration');
const shortBreakInput = document.getElementById('short-break-duration');
const longBreakInput = document.getElementById('long-break-duration');
const longBreakIntervalInput = document.getElementById('long-break-interval');
const settingsForm = document.getElementById('settings-form');

const states = {
  work: {
    label: 'Arbeitsphase',
    color: '#7c3aed',
  },
  shortBreak: {
    label: 'Kurze Pause',
    color: '#10b981',
  },
  longBreak: {
    label: 'Lange Pause',
    color: '#22d3ee',
  },
};

const settings = {
  work: parseInt(workInput.value, 10),
  shortBreak: parseInt(shortBreakInput.value, 10),
  longBreak: parseInt(longBreakInput.value, 10),
  longBreakInterval: parseInt(longBreakIntervalInput.value, 10),
};

let activeState = 'work';
let timerId = null;
let remainingSeconds = settings.work * 60;
let completedPomodoros = 0;
let isRunning = false;
let dailyStreak = 0;

function format(value) {
  return String(value).padStart(2, '0');
}

function getVisibleCycle() {
  return activeState === 'work' ? completedPomodoros + 1 : completedPomodoros;
}

function nextLongBreakHint() {
  const remainder = completedPomodoros % settings.longBreakInterval;
  const roundsUntilLongBreak = remainder === 0 ? settings.longBreakInterval : settings.longBreakInterval - remainder;
  return `Nächste lange Pause nach Runde ${completedPomodoros + roundsUntilLongBreak}`;
}

function getNextState() {
  if (activeState === 'work') {
    const shouldLongBreak = completedPomodoros % settings.longBreakInterval === settings.longBreakInterval - 1;
    return shouldLongBreak ? 'longBreak' : 'shortBreak';
  }
  return 'work';
}

function renderProgress() {
  const duration = settings[activeState] * 60;
  const elapsed = duration - remainingSeconds;
  const progress = Math.min(Math.max((elapsed / duration) * 100, 0), 100);
  progressRing.style.setProperty('--progress', `${progress}%`);
}

function render() {
  const mins = Math.floor(remainingSeconds / 60);
  const secs = remainingSeconds % 60;
  minutesEl.textContent = format(mins);
  secondsEl.textContent = format(secs);

  const { label, color } = states[activeState];
  stateLabel.textContent = label;
  stateLabel.style.color = color;
  stateLabel.style.backgroundColor = `${color}22`;

  cycleLabel.textContent = `Runde ${getVisibleCycle()}`;
  completedCount.textContent = completedPomodoros;
  streakInfo.textContent = `Tagesfokus: ${dailyStreak}`;

  startPauseBtn.textContent = isRunning ? 'Pause' : 'Start';

  const nextState = getNextState();
  upNext.textContent = `Nächste Phase: ${states[nextState].label}`;
  longBreakHint.textContent = nextLongBreakHint();

  modeButtons.forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.state === activeState);
  });

  renderProgress();
}

function switchState(nextState) {
  activeState = nextState;
  remainingSeconds = settings[nextState] * 60;
  render();
}

function computeNextState() {
  if (activeState === 'work') {
    completedPomodoros += 1;
    dailyStreak += 1;
    const shouldLongBreak = completedPomodoros % settings.longBreakInterval === 0;
    const nextState = shouldLongBreak ? 'longBreak' : 'shortBreak';
    return nextState;
  }

  return 'work';
}

function playBeep() {
  if (!soundToggle.checked) return;

  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();

  oscillator.type = 'sine';
  oscillator.frequency.value = 880;
  gain.gain.setValueAtTime(0.2, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4);

  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start();
  oscillator.stop(ctx.currentTime + 0.45);
}

function tick() {
  if (remainingSeconds <= 0) {
    pauseTimer();
    const nextState = computeNextState();
    switchState(nextState);
    playBeep();
    if (autoStartToggle.checked) {
      startTimer();
    }
    return;
  }

  remainingSeconds -= 1;
  render();
}

function startTimer() {
  if (isRunning) return;
  isRunning = true;
  render();
  timerId = setInterval(tick, 1000);
}

function pauseTimer() {
  if (!isRunning) return;
  isRunning = false;
  clearInterval(timerId);
  timerId = null;
  render();
}

function resetTimer() {
  pauseTimer();
  remainingSeconds = settings[activeState] * 60;
  render();
}

function skipTimer() {
  pauseTimer();
  const nextState = computeNextState();
  switchState(nextState);
}

function applySettings(event) {
  event.preventDefault();
  settings.work = Math.min(Math.max(parseInt(workInput.value, 10), 5), 60);
  settings.shortBreak = Math.min(Math.max(parseInt(shortBreakInput.value, 10), 1), 30);
  settings.longBreak = Math.min(Math.max(parseInt(longBreakInput.value, 10), 5), 60);
  settings.longBreakInterval = Math.min(
    Math.max(parseInt(longBreakIntervalInput.value, 10), 2),
    8,
  );

  workInput.value = settings.work;
  shortBreakInput.value = settings.shortBreak;
  longBreakInput.value = settings.longBreak;
  longBreakIntervalInput.value = settings.longBreakInterval;

  if (!isRunning) {
    remainingSeconds = settings[activeState] * 60;
    render();
  }
}

function setModeFromButton(btn) {
  const nextState = btn.dataset.state;
  pauseTimer();
  switchState(nextState);
}

startPauseBtn.addEventListener('click', () => {
  if (isRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
});

resetBtn.addEventListener('click', resetTimer);
skipBtn.addEventListener('click', skipTimer);
settingsForm.addEventListener('submit', applySettings);
modeButtons.forEach((btn) => btn.addEventListener('click', () => setModeFromButton(btn)));

render();
