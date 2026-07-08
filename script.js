const display = document.getElementById('display');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const presetButtons = document.querySelectorAll('.preset-btn');

const DEFAULT_TITLE = document.title;

let selectedSeconds = 0;
let remainingSeconds = 0;
let intervalId = null;

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function updateDisplay() {
  const time = formatTime(remainingSeconds);
  display.textContent = time;
  document.title = intervalId ? `${time} - ${DEFAULT_TITLE}` : DEFAULT_TITLE;
}

function selectPreset(minutes, button) {
  if (intervalId) return;
  selectedSeconds = minutes * 60;
  remainingSeconds = selectedSeconds;
  updateDisplay();
  presetButtons.forEach((btn) => btn.classList.remove('selected'));
  button.classList.add('selected');
  startBtn.disabled = false;
  resetBtn.disabled = false;
}

function playAlarm() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  const ctx = new AudioContextClass();
  const beepTimes = [0, 0.3, 0.6];

  beepTimes.forEach((offset) => {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = 880;
    gain.gain.setValueAtTime(0.3, ctx.currentTime + offset);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.25);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(ctx.currentTime + offset);
    oscillator.stop(ctx.currentTime + offset + 0.25);
  });
}

function setControlsDisabled(disabled) {
  startBtn.disabled = disabled;
  presetButtons.forEach((btn) => {
    btn.disabled = disabled;
  });
}

function startTimer() {
  if (intervalId || remainingSeconds <= 0) return;
  setControlsDisabled(true);
  updateDisplay();

  intervalId = setInterval(() => {
    remainingSeconds -= 1;
    updateDisplay();

    if (remainingSeconds <= 0) {
      clearInterval(intervalId);
      intervalId = null;
      playAlarm();
      updateDisplay();
      setControlsDisabled(false);
      startBtn.disabled = true;
      resetBtn.disabled = true;
      presetButtons.forEach((btn) => btn.classList.remove('selected'));
    }
  }, 1000);
}

function resetTimer() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
  remainingSeconds = selectedSeconds;
  updateDisplay();
  setControlsDisabled(false);
  startBtn.disabled = selectedSeconds <= 0;
  resetBtn.disabled = selectedSeconds <= 0;
}

presetButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    selectPreset(Number(btn.dataset.minutes), btn);
  });
});

startBtn.addEventListener('click', startTimer);
resetBtn.addEventListener('click', resetTimer);

updateDisplay();
