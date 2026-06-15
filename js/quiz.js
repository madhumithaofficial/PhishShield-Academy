/**
 * PhishShield Academy - Quiz Module
 * Randomized questions, timer, category performance, localStorage results
 */

const QuizEngine = (function () {
  'use strict';

  let allQuestions = [];
  let questions = [];
  let currentIndex = 0;
  let answers = [];
  let timerInterval = null;
  let timeRemaining = 0;
  let initialTimeLimit = 1800;

  const elements = {};

  function cacheElements() {
    ['container', 'questionCard', 'questionNumber', 'questionText', 'optionsList',
      'progressBar', 'timer', 'timerDisplay', 'prevBtn', 'nextBtn', 'submitBtn',
      'startScreen', 'resultsScreen', 'quizArea'].forEach(key => {
      const idMap = {
        container: 'quiz-container', questionCard: 'question-card',
        questionNumber: 'question-number', questionText: 'question-text',
        optionsList: 'quiz-options', progressBar: 'quiz-progress-bar',
        timer: 'quiz-timer', timerDisplay: 'timer-display',
        prevBtn: 'quiz-prev', nextBtn: 'quiz-next', submitBtn: 'quiz-submit',
        startScreen: 'quiz-start', resultsScreen: 'quiz-results', quizArea: 'quiz-area'
      };
      elements[key] = document.getElementById(idMap[key]);
    });
  }

  function shuffleArray(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  async function loadQuestions() {
    try {
      const data = await DataLoader.loadQuestions();
      allQuestions = data.questions;
      initialTimeLimit = data.timeLimit || 1800;
      timeRemaining = initialTimeLimit;
      return data;
    } catch (error) {
      console.error('Failed to load questions:', error);
      PhishShield.showNotification('Error', 'Failed to load quiz questions', 'error');
      return null;
    }
  }

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      timeRemaining--;
      if (elements.timerDisplay) elements.timerDisplay.textContent = formatTime(timeRemaining);
      if (elements.timer) {
        elements.timer.classList.remove('warning', 'danger');
        if (timeRemaining <= 60) elements.timer.classList.add('danger');
        else if (timeRemaining <= 300) elements.timer.classList.add('warning');
      }
      if (timeRemaining <= 0) { clearInterval(timerInterval); submitQuiz(); }
    }, 1000);
  }

  function renderQuestion() {
    const q = questions[currentIndex];
    if (!q) return;

    if (elements.questionNumber) {
      elements.questionNumber.textContent = `Question ${currentIndex + 1} of ${questions.length}`;
    }
    if (elements.questionText) {
      elements.questionText.innerHTML = q.question +
        (q.category ? `<span class="quiz-category-badge">${q.category}</span>` : '');
    }

    const progress = ((currentIndex + 1) / questions.length) * 100;
    if (elements.progressBar) elements.progressBar.style.width = `${progress}%`;

    if (elements.optionsList) {
      const letters = ['A', 'B', 'C', 'D'];
      elements.optionsList.innerHTML = q.options.map((opt, i) => `
        <li class="quiz-option ${answers[currentIndex] === i ? 'selected' : ''}"
            data-index="${i}" role="radio" aria-checked="${answers[currentIndex] === i}"
            tabindex="0" aria-label="Option ${letters[i]}: ${opt}">
          <span class="option-letter">${letters[i]}</span>
          <span class="option-text">${opt}</span>
        </li>
      `).join('');

      elements.optionsList.querySelectorAll('.quiz-option').forEach(opt => {
        const handler = () => selectOption(parseInt(opt.dataset.index));
        opt.addEventListener('click', handler);
        opt.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handler(); }
        });
      });
    }

    if (elements.prevBtn) elements.prevBtn.disabled = currentIndex === 0;
    if (elements.nextBtn) elements.nextBtn.style.display = currentIndex < questions.length - 1 ? 'inline-block' : 'none';
    if (elements.submitBtn) elements.submitBtn.style.display = currentIndex === questions.length - 1 ? 'inline-block' : 'none';
  }

  function selectOption(index) {
    answers[currentIndex] = index;
    renderQuestion();
  }

  function nextQuestion() {
    if (currentIndex < questions.length - 1) { currentIndex++; renderQuestion(); }
  }

  function prevQuestion() {
    if (currentIndex > 0) { currentIndex--; renderQuestion(); }
  }

  function computeCategoryBreakdown() {
    const breakdown = {};
    questions.forEach((q, i) => {
      const cat = q.category || 'General';
      if (!breakdown[cat]) breakdown[cat] = { correct: 0, total: 0 };
      breakdown[cat].total++;
      if (answers[i] === q.correct) breakdown[cat].correct++;
    });
    return breakdown;
  }

  function submitQuiz() {
    if (timerInterval) clearInterval(timerInterval);

    let score = 0;
    questions.forEach((q, i) => { if (answers[i] === q.correct) score++; });

    const total = questions.length;
    const percentage = Math.round((score / total) * 100);
    const timeTaken = initialTimeLimit - timeRemaining;
    const categoryBreakdown = computeCategoryBreakdown();

    const result = PhishShield.saveQuizResult(score, total, timeTaken, categoryBreakdown);

    if (elements.quizArea) elements.quizArea.style.display = 'none';
    if (elements.resultsScreen) {
      elements.resultsScreen.style.display = 'block';
      renderResults(score, total, percentage, result.xpEarned, categoryBreakdown);
    }
    PhishShield.earnCertificate();
  }

  function renderResults(score, total, percentage, xpEarned, categoryBreakdown) {
    const resultsEl = elements.resultsScreen;
    if (!resultsEl) return;

    const passed = percentage >= 70;
    const grade = percentage >= 90 ? 'Excellent' : percentage >= 70 ? 'Good' : percentage >= 50 ? 'Fair' : 'Needs Improvement';

    let categoryHtml = '<div class="row g-2">';
    Object.entries(categoryBreakdown).forEach(([cat, stats]) => {
      const pct = Math.round((stats.correct / stats.total) * 100);
      categoryHtml += `<div class="col-md-6"><div class="glass-card p-2 small">
        <strong>${cat}</strong>: ${stats.correct}/${stats.total} (${pct}%)
        <div class="progress mt-1" style="height:4px"><div class="progress-bar" style="width:${pct}%"></div></div>
      </div></div>`;
    });
    categoryHtml += '</div>';

    resultsEl.innerHTML = `
      <div class="quiz-results animate-scale-in" role="region" aria-label="Quiz results">
        <div class="quiz-score-circle"><span class="score-value">${percentage}%</span><span class="score-label">Score</span></div>
        <h2>${passed ? '🎉 Congratulations!' : '📚 Keep Learning!'}</h2>
        <p class="text-secondary mb-3">You answered <strong class="text-neon">${score}</strong> of <strong>${total}</strong> correctly.</p>
        <p class="mb-2">Grade: <span class="level-badge">${grade}</span></p>
        <p class="mb-4">XP Earned: <strong class="text-neon">+${xpEarned} XP</strong></p>
        <div class="glass-card text-start mb-4"><h4 class="mb-3">Category Performance</h4>${categoryHtml}</div>
        <div class="glass-card text-start mb-4" id="review-section"><h4 class="mb-3">Answer Review</h4><div id="answer-review"></div></div>
        <div class="d-flex gap-2 justify-content-center flex-wrap">
          <button class="btn-neon" id="retake-quiz-btn" aria-label="Retake quiz">Retake Quiz</button>
          <a href="dashboard.html" class="btn-outline-neon">View Dashboard</a>
          ${passed ? '<a href="certificate.html" class="btn-outline-neon">Get Certificate</a>' : ''}
        </div>
      </div>
    `;

    document.getElementById('retake-quiz-btn')?.addEventListener('click', () => location.reload());

    const reviewEl = document.getElementById('answer-review');
    if (reviewEl) {
      const letters = ['A', 'B', 'C', 'D'];
      reviewEl.innerHTML = questions.map((q, i) => {
        const ok = answers[i] === q.correct;
        return `<div class="mb-3 pb-3 border-bottom border-secondary">
          <p class="mb-1"><strong>Q${i + 1}:</strong> ${q.question}</p>
          <p class="mb-1 ${ok ? 'text-neon' : 'text-danger-custom'}">
            Your answer: ${answers[i] !== undefined ? letters[answers[i]] + '. ' + q.options[answers[i]] : 'Not answered'} ${ok ? '✓' : '✗'}
          </p>
          ${!ok ? `<p class="mb-1 text-neon">Correct: ${letters[q.correct]}. ${q.options[q.correct]}</p>` : ''}
          <p class="text-muted small mb-0">${q.explanation}</p>
        </div>`;
      }).join('');
    }
  }

  async function startQuiz() {
    const data = await loadQuestions();
    if (!data || allQuestions.length === 0) return;

    questions = shuffleArray(allQuestions);
    answers = new Array(questions.length).fill(undefined);
    currentIndex = 0;

    if (elements.startScreen) elements.startScreen.style.display = 'none';
    if (elements.resultsScreen) elements.resultsScreen.style.display = 'none';
    if (elements.quizArea) elements.quizArea.style.display = 'block';

    timeRemaining = initialTimeLimit;
    renderQuestion();
    startTimer();
    PhishShield.recordActivity();
    PhishShield.showNotification('Quiz Started', `${questions.length} randomized questions — Good luck!`, 'success');
  }

  function init() {
    cacheElements();
    document.getElementById('start-quiz-btn')?.addEventListener('click', startQuiz);
    elements.prevBtn?.addEventListener('click', prevQuestion);
    elements.nextBtn?.addEventListener('click', nextQuestion);
    elements.submitBtn?.addEventListener('click', submitQuiz);

    loadQuestions().then(data => {
      if (data) {
        const countEl = document.getElementById('question-count');
        const timeEl = document.getElementById('time-limit');
        if (countEl) countEl.textContent = data.questions.length;
        if (timeEl) timeEl.textContent = formatTime(data.timeLimit);
      }
    });
  }

  return { init, startQuiz, submitQuiz };
})();

document.addEventListener('DOMContentLoaded', () => QuizEngine.init());
