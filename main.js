import paragraphs from './paragraphs.js';

const textDisplay = document.getElementById('textDisplay');
const textInput = document.getElementById('textInput');
const timer = document.getElementById('timer');
const wpmDisplay = document.getElementById('wpm');
const accuracyDisplay = document.getElementById('accuracy');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const timerLimit = document.getElementById('timerLimit');

let duration = 60, startedAt = null, timerInterval = null, currentText = '';
const chooseParagraph = () => paragraphs[Math.floor(Math.random() * paragraphs.length)].trim();
function updateText() {
    currentText = chooseParagraph();
    textDisplay.textContent = currentText;
}
function stopTimer() {
    if (timerInterval !== null) clearInterval(timerInterval);
    timerInterval = null;
    startedAt = null;
}
function updateScore(elapsed) {
    const typed = Array.from(textInput.value);
    const target = Array.from(currentText);
    const correct = typed.reduce((count, char, index) => count + Number(char === target[index]), 0);
    const seconds = Math.max(0, Math.min(duration, elapsed));
    wpmDisplay.textContent = String(seconds > 0 ? Math.round(typed.length / 5 / (seconds / 60)) : 0);
    accuracyDisplay.textContent = String(typed.length ? Math.round(correct / typed.length * 100) : 0);
}
function finishTest() {
    updateScore(duration);
    stopTimer();
    timer.textContent = '0';
    textInput.disabled = true;
    timerLimit.disabled = false;
    startBtn.style.display = 'inline';
}
function updateTimer() {
    if (startedAt === null) return;
    const elapsed = (performance.now() - startedAt) / 1000;
    if (elapsed >= duration) {finishTest();return;}
    timer.textContent = String(Math.ceil(duration - elapsed));
    updateScore(elapsed);
}
function startTimer() {
    if (startedAt !== null) return;
    duration = Number(timerLimit.value);
    if (![60,300,600].includes(duration)) duration = 60;
    timer.textContent = String(duration);
    wpmDisplay.textContent = accuracyDisplay.textContent = '0';
    textInput.value = '';
    updateText();
    textInput.disabled = false;
    timerLimit.disabled = true;
    startBtn.style.display = 'none';
    resetBtn.style.display = 'inline';
    startedAt = performance.now();
    timerInterval = setInterval(updateTimer, 100);
    textInput.focus();
}
function resetTest() {
    stopTimer();
    duration = Number(timerLimit.value);
    timer.textContent = String(duration);
    wpmDisplay.textContent = accuracyDisplay.textContent = '0';
    textInput.value = '';
    textInput.disabled = true;
    timerLimit.disabled = false;
    startBtn.style.display = 'inline';
    resetBtn.style.display = 'none';
    updateText();
}
textInput.addEventListener('input', () => {
    if (startedAt === null) return;
    // Append more target text when the typist reaches the end of the passage.
    while (textInput.value.length >= currentText.length) {
        const next = chooseParagraph();
        if (!next) break;
        currentText += ' ' + next;
    }
    textDisplay.textContent = currentText;
    updateTimer();
});
startBtn.addEventListener('click', startTimer);
resetBtn.addEventListener('click', resetTest);
timerLimit.addEventListener('change', resetTest);
resetTest();
