const $ = (id) => document.getElementById(id);
const setupPanel = $('setupPanel'), examPanel = $('examPanel'), resultsPanel = $('resultsPanel');
let count = 30, durationSeconds = 3600, remaining = 3600, timerId = null;
let answerKey = [], answers = [], current = 0;

const toFa = (n) => String(n).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const optionNames = ['۱', '۲', '۳', '۴'];
const keyOptions = [
  {value:'', label:'بدون پاسخ صحیح'},
  {value:'0', label:'گزینه ۱'}, {value:'1', label:'گزینه ۲'},
  {value:'2', label:'گزینه ۳'}, {value:'3', label:'گزینه ۴'}
];

function renderKeyEditor() {
  const raw = Math.max(1, Math.min(300, Number($('questionCount').value) || 1));
  $('questionCount').value = raw;
  $('keyEditor').innerHTML = Array.from({length: raw}, (_, i) => `
    <label class="key-item"><span>${toFa(i+1)}.</span>
      <select aria-label="کلید سؤال ${i+1}" data-key="${i}">
        ${keyOptions.map(o => `<option value="${o.value}">${o.label}</option>`).join('')}
      </select>
    </label>`).join('');
}
$('questionCount').addEventListener('change', renderKeyEditor);
renderKeyEditor();

function formatTime(seconds) {
  const m = Math.floor(seconds / 60), s = seconds % 60;
  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}
function startExam() {
  count = Math.max(1, Math.min(300, Number($('questionCount').value) || 1));
  const minutes = Math.max(1, Math.min(600, Number($('duration').value) || 1));
  durationSeconds = minutes * 60; remaining = durationSeconds;
  answerKey = Array.from($('keyEditor').querySelectorAll('select')).map(s => s.value === '' ? null : Number(s.value));
  answers = Array(count).fill(null); current = 0;
  setupPanel.classList.add('hidden'); resultsPanel.classList.add('hidden'); examPanel.classList.remove('hidden');
  renderQuestion(); renderGrid(); updateTimer();
  clearInterval(timerId);
  timerId = setInterval(() => {
    remaining--; updateTimer();
    if (remaining <= 0) finishExam();
  }, 1000);
}
function updateTimer() {
  $('timer').textContent = formatTime(Math.max(0, remaining));
  $('progress').textContent = `${toFa(current+1)} / ${toFa(count)}`;
}
function renderQuestion() {
  $('questionNumber').textContent = `سؤال ${toFa(current+1)}`;
  $('options').innerHTML = optionNames.map((name, i) =>
    `<button class="option ${answers[current] === i ? 'selected' : ''}" data-option="${i}">گزینه ${name}</button>`
  ).join('');
  $('options').querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => {
    answers[current] = Number(btn.dataset.option);
    renderQuestion(); renderGrid();
  }));
  updateTimer();
  $('prevBtn').disabled = current === 0;
  $('nextBtn').textContent = current === count-1 ? 'رفتن به سؤال اول' : 'بعدی';
}
function renderGrid() {
  $('questionGrid').innerHTML = answers.map((a, i) =>
    `<button class="q-cell ${i === current ? 'current' : ''} ${a !== null ? 'answered' : ''}" data-index="${i}">${toFa(i+1)}</button>`
  ).join('');
  $('questionGrid').querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => {
    current = Number(btn.dataset.index); renderQuestion(); renderGrid();
  }));
}
function finishExam() {
  clearInterval(timerId);
  examPanel.classList.add('hidden'); resultsPanel.classList.remove('hidden');
  let correct = 0, wrong = 0, blank = 0;
  const cells = answers.map((a, i) => {
    const key = answerKey[i];
    let cls = 'blank', label = '—';
    if (a !== null) {
      label = `س${toFa(i+1)}<br>${optionNames[a]}`;
      if (key === null || key === undefined) cls = 'blank';
      else if (a === key) { cls = 'correct'; correct++; }
      else { cls = 'wrong'; wrong++; }
    } else blank++;
    return `<div class="result-cell ${cls}" title="سؤال ${i+1}">${label}</div>`;
  }).join('');
  const scored = answerKey.filter(k => k !== null && k !== undefined).length;
  const percent = scored ? Math.round(correct / scored * 100) : 0;
  $('stats').innerHTML = `
    <div class="stat"><strong>${toFa(correct)}</strong><span>درست</span></div>
    <div class="stat"><strong>${toFa(wrong)}</strong><span>نادرست</span></div>
    <div class="stat"><strong>${toFa(blank)}</strong><span>بی‌پاسخ</span></div>
    <div class="stat"><strong>${toFa(percent)}٪</strong><span>درصد از سؤالات کلیددار</span></div>`;
  $('resultGrid').innerHTML = cells;
}
$('startBtn').addEventListener('click', startExam);
$('clearBtn').addEventListener('click', () => { answers[current] = null; renderQuestion(); renderGrid(); });
$('prevBtn').addEventListener('click', () => { if (current > 0) { current--; renderQuestion(); renderGrid(); } });
$('nextBtn').addEventListener('click', () => { current = current === count-1 ? 0 : current+1; renderQuestion(); renderGrid(); });
$('finishBtn').addEventListener('click', () => {
  if (confirm('آزمون تمام شود و پاسخ‌ها تصحیح شوند؟')) finishExam();
});
$('restartBtn').addEventListener('click', () => {
  clearInterval(timerId); resultsPanel.classList.add('hidden'); setupPanel.classList.remove('hidden');
});
