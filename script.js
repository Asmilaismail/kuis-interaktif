// ================== DATA SOAL ==================
const questions = [
  { question: "Ibu kota negara Indonesia adalah?", options: ["Bandung", "Jakarta", "Surabaya", "Medan"], correctIndex: 1 },
  { question: "Planet yang dikenal sebagai 'Planet Merah' adalah?", options: ["Venus", "Jupiter", "Mars", "Saturnus"], correctIndex: 2 },
  { question: "Hasil dari 8 x 7 adalah?", options: ["54", "56", "58", "64"], correctIndex: 1 },
  { question: "Siapa penemu bola lampu pijar?", options: ["Nikola Tesla", "Albert Einstein", "Thomas Edison", "Isaac Newton"], correctIndex: 2 },
  { question: "Bahasa pemrograman untuk membuat website interaktif di browser?", options: ["Python", "JavaScript", "C++", "Swift"], correctIndex: 1 },
  { question: "Benua terbesar di dunia adalah?", options: ["Afrika", "Eropa", "Asia", "Amerika Utara"], correctIndex: 2 },
  { question: "Berapa jumlah provinsi di Indonesia (sekitar)?", options: ["27", "34", "38", "45"], correctIndex: 2 },
  { question: "Organ tubuh manusia yang memompa darah adalah?", options: ["Paru-paru", "Hati", "Jantung", "Ginjal"], correctIndex: 2 },
  { question: "Simbol kimia untuk emas adalah?", options: ["Au", "Ag", "Fe", "Pb"], correctIndex: 0 },
  { question: "Candi Borobudur terletak di provinsi?", options: ["Yogyakarta", "Jawa Tengah", "Jawa Timur", "Jawa Barat"], correctIndex: 1 }
];

const TIME_PER_QUESTION = 15;

// ================== MASKOT REAKSI ==================
const mascotIdle = ["🦊", "🦊", "🦊"];
const mascotHappy = ["😼", "🤩", "🥳"];
const mascotSad = ["😿", "😵", "💦"];
const bubbleIdle = [
  "Ayo, tunjukkan kemampuanmu!",
  "Fokuskan chakra-mu...",
  "Aku percaya padamu, shinobi!"
];
const bubbleCorrect = ["Hebat! Jurusmu kena telak! 🎯", "Luar biasa, sensei bangga!", "Combo mantap!"];
const bubbleWrong = ["Waduh, kena jebakan musuh...", "Jangan menyerah, coba lagi!", "Chakra sedikit terkuras..."];

// ================== STATE ==================
let currentIndex = 0;
let score = 0;
let correctCount = 0;
let wrongCount = 0;
let timeLeft = TIME_PER_QUESTION;
let timerInterval = null;
let totalTimeUsed = 0;
let answered = false;
let combo = 0;

// ================== ELEMENTS ==================
const startScreen = document.getElementById('start-screen');
const quizScreen = document.getElementById('quiz-screen');
const resultScreen = document.getElementById('result-screen');

const startBtn = document.getElementById('start-btn');
const nextBtn = document.getElementById('next-btn');
const restartBtn = document.getElementById('restart-btn');

const questionNumberEl = document.getElementById('question-number');
const scoreLiveEl = document.getElementById('score-live');
const comboBadgeEl = document.getElementById('combo-badge');
const progressBarFill = document.getElementById('progress-bar-fill');
const questionTextEl = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const feedbackTextEl = document.getElementById('feedback-text');
const quizCard = document.getElementById('quiz-card');

const timerTextEl = document.getElementById('timer-text');
const chakraFill = document.getElementById('chakra-fill');

const mascotQuiz = document.getElementById('mascot-quiz');
const mascotBubble = document.getElementById('mascot-bubble');
const mascotStart = document.getElementById('mascot-start');
const resultMascot = document.getElementById('result-mascot');

const finalScoreEl = document.getElementById('final-score');
const statCorrectEl = document.getElementById('stat-correct');
const statWrongEl = document.getElementById('stat-wrong');
const statTimeEl = document.getElementById('stat-time');
const resultMessageEl = document.getElementById('result-message');
const rankTagEl = document.getElementById('rank-tag');

// ================== CANVAS FX (confetti shuriken/leaf) ==================
const canvas = document.getElementById('fx-canvas');
const ctx = canvas.getContext('2d');
function resizeCanvas(){ canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

let particles = [];
function spawnBurst(x, y, count, colors){
  for(let i=0;i<count;i++){
    particles.push({
      x, y,
      vx:(Math.random()-0.5)*8,
      vy:(Math.random()-1.6)*8,
      size:Math.random()*6+4,
      color:colors[Math.floor(Math.random()*colors.length)],
      rot:Math.random()*360,
      vr:(Math.random()-0.5)*20,
      life:60+Math.random()*30,
      shape: Math.random() > 0.5 ? 'square' : 'circle'
    });
  }
}
function spawnConfettiRain(count, colors){
  for(let i=0;i<count;i++){
    particles.push({
      x:Math.random()*canvas.width,
      y:-20,
      vx:(Math.random()-0.5)*2,
      vy:2+Math.random()*3,
      size:Math.random()*6+5,
      color:colors[Math.floor(Math.random()*colors.length)],
      rot:Math.random()*360,
      vr:(Math.random()-0.5)*10,
      life:200,
      shape: Math.random() > 0.5 ? 'square' : 'circle'
    });
  }
}

function animateFX(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  particles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.15;
    p.rot += p.vr;
    p.life--;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot * Math.PI/180);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life/40));
    if(p.shape === 'square'){
      ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size);
    } else {
      ctx.beginPath();
      ctx.arc(0,0,p.size/2,0,Math.PI*2);
      ctx.fill();
    }
    ctx.restore();
  });
  particles = particles.filter(p => p.life > 0 && p.y < canvas.height + 40);
  requestAnimationFrame(animateFX);
}
animateFX();

const confettiColors = ['#ff7a1a', '#3ddcff', '#3ddc84', '#ffd23d', '#ff5252'];

// ================== NAVIGASI LAYAR ==================
function showScreen(screen){
  [startScreen, quizScreen, resultScreen].forEach(s => s.classList.remove('active'));
  screen.classList.add('active');
}

// ================== MULAI KUIS ==================
startBtn.addEventListener('click', startQuiz);
restartBtn.addEventListener('click', startQuiz);

function startQuiz(){
  currentIndex = 0;
  score = 0;
  correctCount = 0;
  wrongCount = 0;
  totalTimeUsed = 0;
  combo = 0;
  updateCombo(false);
  showScreen(quizScreen);
  loadQuestion();
}

// ================== LOAD SOAL ==================
function loadQuestion(){
  answered = false;
  const q = questions[currentIndex];

  questionNumberEl.textContent = `MISI ${currentIndex + 1} / ${questions.length}`;
  scoreLiveEl.textContent = `⭐ ${score}`;
  progressBarFill.style.width = `${(currentIndex / questions.length) * 100}%`;

  questionTextEl.textContent = q.question;
  feedbackTextEl.textContent = '';
  feedbackTextEl.className = 'feedback-text';
  nextBtn.disabled = true;

  mascotQuiz.textContent = mascotIdle[Math.floor(Math.random()*mascotIdle.length)];
  mascotQuiz.className = 'mascot small';
  mascotBubble.textContent = bubbleIdle[Math.floor(Math.random()*bubbleIdle.length)];

  optionsContainer.innerHTML = '';
  const letters = ['A','B','C','D'];

  q.options.forEach((optionText, idx) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.innerHTML = `<span class="letter"><span>${letters[idx]}</span></span><span>${optionText}</span>`;
    btn.addEventListener('click', () => selectAnswer(idx, btn));
    optionsContainer.appendChild(btn);
  });

  startTimer();
}

// ================== TIMER / CHAKRA ==================
function startTimer(){
  clearInterval(timerInterval);
  timeLeft = TIME_PER_QUESTION;
  updateTimerDisplay();

  timerInterval = setInterval(() => {
    timeLeft--;
    updateTimerDisplay();

    if (timeLeft <= 0){
      clearInterval(timerInterval);
      if (!answered){
        totalTimeUsed += TIME_PER_QUESTION;
        handleTimeUp();
      }
    }
  }, 1000);
}

function updateTimerDisplay(){
  timerTextEl.textContent = timeLeft;
  const ratio = Math.max(0, timeLeft / TIME_PER_QUESTION);
  chakraFill.style.width = `${ratio * 100}%`;
  if (timeLeft <= 5){
    chakraFill.classList.add('low');
  } else {
    chakraFill.classList.remove('low');
  }
}

function handleTimeUp(){
  answered = true;
  wrongCount++;
  updateCombo(false);
  const q = questions[currentIndex];
  revealAnswer(q.correctIndex, -1);
  feedbackTextEl.textContent = "⏰ Chakra habis!";
  feedbackTextEl.classList.add('wrong');
  reactMascot(false);
  triggerShake();
  nextBtn.disabled = false;
}

// ================== PILIH JAWABAN ==================
function selectAnswer(selectedIndex, btnEl){
  if (answered) return;
  answered = true;
  clearInterval(timerInterval);

  const timeUsed = TIME_PER_QUESTION - timeLeft;
  totalTimeUsed += timeUsed;

  const q = questions[currentIndex];
  const isCorrect = selectedIndex === q.correctIndex;

  if (isCorrect){
    correctCount++;
    updateCombo(true);
    const bonus = Math.max(0, timeLeft) * 5 + (combo * 10);
    score += 100 + bonus;
    feedbackTextEl.textContent = "✅ Jurus berhasil!";
    feedbackTextEl.classList.add('correct');
    reactMascot(true);

    const rect = btnEl.getBoundingClientRect();
    spawnBurst(rect.left + rect.width/2, rect.top + rect.height/2, 26, confettiColors);
  } else {
    wrongCount++;
    updateCombo(false);
    feedbackTextEl.textContent = "❌ Jurus meleset!";
    feedbackTextEl.classList.add('wrong');
    reactMascot(false);
    triggerShake();
  }

  revealAnswer(q.correctIndex, selectedIndex);
  scoreLiveEl.textContent = `⭐ ${score}`;
  nextBtn.disabled = false;
}

function revealAnswer(correctIndex, selectedIndex){
  const optionButtons = optionsContainer.querySelectorAll('.option-btn');
  optionButtons.forEach((btn, idx) => {
    btn.disabled = true;
    if (idx === correctIndex){
      btn.classList.add('correct');
    } else if (idx === selectedIndex){
      btn.classList.add('wrong');
    }
  });
}

function reactMascot(isCorrect){
  const emojis = isCorrect ? mascotHappy : mascotSad;
  const bubbles = isCorrect ? bubbleCorrect : bubbleWrong;
  mascotQuiz.textContent = emojis[Math.floor(Math.random()*emojis.length)];
  mascotQuiz.classList.remove('bounce','shake');
  void mascotQuiz.offsetWidth; // restart animation
  mascotQuiz.classList.add(isCorrect ? 'bounce' : 'shake');
  mascotBubble.textContent = bubbles[Math.floor(Math.random()*bubbles.length)];
}

function triggerShake(){
  quizCard.classList.remove('shake-card');
  void quizCard.offsetWidth;
  quizCard.classList.add('shake-card');
}

function updateCombo(isCorrect){
  if (isCorrect){
    combo++;
  } else {
    combo = 0;
  }
  comboBadgeEl.textContent = `🔥 Combo x${combo}`;
  comboBadgeEl.classList.remove('pop');
  void comboBadgeEl.offsetWidth;
  comboBadgeEl.classList.add('pop');
}

// ================== SOAL BERIKUTNYA ==================
nextBtn.addEventListener('click', () => {
  currentIndex++;
  if (currentIndex < questions.length){
    loadQuestion();
  } else {
    finishQuiz();
  }
});

// ================== HASIL AKHIR ==================
function getRank(percentage){
  if (percentage === 100) return { title: "MASTER BAYANGAN", emoji: "🐉", msg: "Sempurna! Namamu akan diukir dalam legenda para shinobi!" };
  if (percentage >= 70) return { title: "JONIN", emoji: "🦊", msg: "Hebat! Kemampuanmu sekelas ninja elit." };
  if (percentage >= 40) return { title: "CHUNIN", emoji: "🦝", msg: "Lumayan! Terus berlatih untuk naik pangkat." };
  return { title: "GENIN", emoji: "🐣", msg: "Baru mulai, tapi setiap master pernah jadi pemula!" };
}

function finishQuiz(){
  clearInterval(timerInterval);
  progressBarFill.style.width = '100%';
  showScreen(resultScreen);

  finalScoreEl.textContent = correctCount;
  statCorrectEl.textContent = correctCount;
  statWrongEl.textContent = wrongCount;

  const avgTime = (totalTimeUsed / questions.length).toFixed(1);
  statTimeEl.textContent = `${avgTime}s`;

  const percentage = (correctCount / questions.length) * 100;
  const rank = getRank(percentage);
  rankTagEl.textContent = `PANGKAT: ${rank.title}`;
  resultMascot.textContent = rank.emoji;
  resultMessageEl.textContent = rank.msg;

  // confetti rain merayakan kelulusan misi
  spawnConfettiRain(90, confettiColors);
  setTimeout(() => spawnConfettiRain(60, confettiColors), 400);
}
