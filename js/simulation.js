/**
 * PhishShield Academy - Simulation Module
 * 15 email examples, 15 URL pairs, 10 scenarios — loaded from JSON
 */

const Simulation = (function () {
  'use strict';

  let EMAIL_SAMPLES = [];
  let URL_PAIRS = [];
  let SCENARIOS = [];

  let currentEmailIndex = 0;
  let selectedElements = new Set();
  let emailScores = [];
  let currentUrlIndex = 0;
  let urlScores = [];
  let currentScenarioIndex = 0;
  let scenarioScores = [];

  async function init() {
    if (!document.getElementById('sim-email-container')) return;

    try {
      EMAIL_SAMPLES = await DataLoader.loadEmails();
      URL_PAIRS = await DataLoader.loadWebsites();
      SCENARIOS = await DataLoader.loadScenarios();
    } catch (e) {
      PhishShield.showNotification('Error', 'Failed to load simulation data', 'error');
      return;
    }

    updateCounters();
    renderEmail(0);
    renderUrlComparison(0);
    renderScenario(0);
    bindEvents();
    updateSimulationProgress();
  }

  function updateCounters() {
    setText('email-counter', `Email ${currentEmailIndex + 1} of ${EMAIL_SAMPLES.length}`);
    setText('url-counter', `Website ${currentUrlIndex + 1} of ${URL_PAIRS.length}`);
    setText('scenario-counter', `Scenario ${currentScenarioIndex + 1} of ${SCENARIOS.length}`);
  }

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function bindEvents() {
    document.getElementById('check-email-btn')?.addEventListener('click', checkEmailAnswers);
    document.getElementById('next-email-btn')?.addEventListener('click', nextEmail);
    document.getElementById('analyze-url-btn')?.addEventListener('click', showUrlAnalysis);
    document.getElementById('next-url-btn')?.addEventListener('click', nextUrl);
    document.getElementById('scenario-options')?.addEventListener('click', handleScenarioChoice);
    document.getElementById('next-scenario-btn')?.addEventListener('click', nextScenario);
    document.getElementById('url-guess-a')?.addEventListener('click', () => submitUrlGuess('A'));
    document.getElementById('url-guess-b')?.addEventListener('click', () => submitUrlGuess('B'));
  }

  /* ---- Email Simulation ---- */
  function renderEmail(index) {
    const email = EMAIL_SAMPLES[index];
    if (!email) return;

    currentEmailIndex = index;
    selectedElements.clear();
    updateCounters();

    const container = document.getElementById('sim-email-container');
    if (!container) return;

    container.innerHTML = `
      <div class="email-preview animate-fade-in" role="article" aria-label="Sample email ${index + 1}">
        <div class="email-header">
          <div class="email-field"><strong>From:</strong> ${email.from}</div>
          <div class="email-field"><strong>To:</strong> ${email.to}</div>
          <div class="email-field"><strong>Subject:</strong> ${email.subject}</div>
          <div class="email-field"><strong>Date:</strong> ${email.date}</div>
        </div>
        <div class="email-body">${email.body}</div>
      </div>
      <p class="text-secondary mt-3 mb-2" id="email-instructions">
        🔍 Click suspicious elements in the email above, then submit your analysis.
      </p>
      <div id="email-feedback" class="mt-3" aria-live="polite"></div>
    `;

    container.querySelectorAll('.suspicious-element').forEach(el => {
      el.addEventListener('click', () => toggleElement(el));
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleElement(el); }
      });
    });

    document.getElementById('email-feedback').innerHTML = '';
    const nextBtn = document.getElementById('next-email-btn');
    if (nextBtn) { nextBtn.style.display = 'none'; nextBtn.disabled = false; nextBtn.textContent = 'Next Email →'; }
    document.getElementById('email-accuracy')?.classList.add('d-none');
  }

  function toggleElement(el) {
    const id = el.dataset.id;
    if (selectedElements.has(id)) {
      selectedElements.delete(id);
      el.classList.remove('selected-correct', 'selected-wrong');
    } else {
      selectedElements.add(id);
      el.classList.add('selected-correct');
    }
  }

  function checkEmailAnswers() {
    const email = EMAIL_SAMPLES[currentEmailIndex];
    const feedback = document.getElementById('email-feedback');
    if (!feedback || !email) return;

    let truePositives = 0;
    let falsePositives = 0;

    email.suspicious.forEach(id => {
      if (selectedElements.has(id)) truePositives++;
    });

    selectedElements.forEach(id => {
      if (!email.suspicious.includes(id)) falsePositives++;
    });

    const missed = email.suspicious.length - truePositives;
    const totalFlags = email.suspicious.length;
    const accuracy = Math.round((truePositives / totalFlags) * 100);

    emailScores[currentEmailIndex] = accuracy;

    let html = `<div class="glass-card"><h5 class="text-neon mb-3">📊 Analysis Results</h5>`;
    html += `<p class="mb-3"><strong>Accuracy Score: <span class="text-neon">${accuracy}%</span></strong> 
      (${truePositives}/${totalFlags} red flags found${falsePositives ? `, ${falsePositives} incorrect selections` : ''})</p>`;

    email.suspicious.forEach(id => {
      const found = selectedElements.has(id);
      html += `<div class="mb-2 ${found ? 'text-neon' : 'text-danger-custom'}">
        ${found ? '✓' : '✗'} <strong>${id}:</strong> ${email.explanations[id] || ''}
      </div>`;
    });

    if (email.redFlags?.length) {
      html += `<div class="mt-3 p-2 border-top border-secondary"><strong>Summary Red Flags:</strong><ul class="mb-0 mt-1">`;
      email.redFlags.forEach(f => { html += `<li>${f}</li>`; });
      html += `</ul></div>`;
    }

    html += `</div>`;
    feedback.innerHTML = html;

    document.querySelectorAll('.suspicious-element').forEach(el => {
      const id = el.dataset.id;
      if (email.suspicious.includes(id) && !selectedElements.has(id)) {
        el.classList.add('selected-wrong');
      } else if (!email.suspicious.includes(id) && selectedElements.has(id)) {
        el.classList.remove('selected-correct');
        el.classList.add('selected-wrong');
      }
    });

    updateEmailAccuracy();
    PhishShield.recordActivity();

    const nextBtn = document.getElementById('next-email-btn');
    if (nextBtn) {
      nextBtn.style.display = 'inline-block';
      if (currentEmailIndex >= EMAIL_SAMPLES.length - 1) {
        PhishShield.completeSimulation('email');
        nextBtn.textContent = `All ${EMAIL_SAMPLES.length} Emails Done ✓`;
      }
    }
    updateSimulationProgress();
  }

  function updateEmailAccuracy() {
    const el = document.getElementById('email-accuracy');
    if (!el || emailScores.length === 0) return;
    const avg = Math.round(emailScores.reduce((a, b) => a + b, 0) / emailScores.length);
    el.textContent = `Overall Email Accuracy: ${avg}% (${emailScores.length}/${EMAIL_SAMPLES.length} analyzed)`;
    el.classList.remove('d-none');
  }

  function nextEmail() {
    if (currentEmailIndex < EMAIL_SAMPLES.length - 1) renderEmail(currentEmailIndex + 1);
  }

  /* ---- Website Simulation ---- */
  function renderUrlComparison(index) {
    const pair = URL_PAIRS[index];
    if (!pair) return;

    currentUrlIndex = index;
    updateCounters();

    const legitEl = document.getElementById('url-legitimate');
    const fakeEl = document.getElementById('url-fake');
    const analysisEl = document.getElementById('url-analysis');
    const guessEl = document.getElementById('url-guess-section');

    const legit = pair.legitimate;
    const fake = pair.fake;

    if (legitEl) {
      legitEl.innerHTML = `
        <div class="url-label">Option A</div>
        <div class="url-text">${legit.url}</div>
        <div class="url-meta small mt-2">HTTPS: ${legit.https ? '✅ Yes' : '❌ No'}</div>
      `;
      legitEl.dataset.option = 'A';
    }
    if (fakeEl) {
      fakeEl.innerHTML = `
        <div class="url-label">Option B</div>
        <div class="url-text">${fake.url}</div>
        <div class="url-meta small mt-2">HTTPS: ${fake.https ? '✅ Yes' : '❌ No'}</div>
      `;
      fakeEl.dataset.option = 'B';
    }

    // Randomize display order
    if (Math.random() > 0.5) {
      pair._fakeIsA = false;
    } else {
      if (legitEl && fakeEl) {
        const aContent = legitEl.innerHTML;
        legitEl.innerHTML = fakeEl.innerHTML;
        fakeEl.innerHTML = aContent;
        pair._fakeIsA = true;
      }
    }

    if (analysisEl) analysisEl.innerHTML = '';
    if (guessEl) guessEl.style.display = 'block';

    document.getElementById('next-url-btn')?.style.setProperty('display', 'none');
  }

  function submitUrlGuess(option) {
    const pair = URL_PAIRS[currentUrlIndex];
    const analysisEl = document.getElementById('url-analysis');
    if (!pair || !analysisEl) return;

    const fakeOption = pair._fakeIsA ? 'A' : 'B';
    const correct = option === fakeOption;

    urlScores[currentUrlIndex] = correct ? 100 : 0;

    const issues = pair.issues || {};
    analysisEl.innerHTML = `
      <div class="glass-card animate-fade-in mt-3">
        <h5 class="${correct ? 'text-neon' : 'text-danger-custom'} mb-3">
          ${correct ? '✅ Correct!' : '❌ Incorrect'} — ${pair.brand || 'Website'} Analysis
        </h5>
        <p>${pair.explanation || ''}</p>
        <div class="row g-2 mt-2">
          <div class="col-md-6"><strong>Legitimate:</strong><br><code>${pair.legitimate.url}</code><br><small>${pair.legitimate.notes || ''}</small></div>
          <div class="col-md-6"><strong>Phishing:</strong><br><code>${pair.fake.url}</code><br><small>${pair.fake.notes || ''}</small></div>
        </div>
        <h6 class="mt-3 text-danger-custom">🚩 Red Flags</h6>
        <ul>${(pair.redFlags || []).map(f => `<li>${f}</li>`).join('')}</ul>
        <h6 class="mt-2">Issue Detection</h6>
        <ul class="mb-0">
          <li>Domain Spoofing: ${issues.domainSpoofing ? '⚠️ Yes' : '✅ No'}</li>
          <li>HTTPS Issue: ${issues.httpsIssue ? '⚠️ Yes' : '✅ No'}</li>
          <li>Login Page Fraud: ${issues.loginFraud ? '⚠️ Yes' : '✅ No'}</li>
        </ul>
      </div>
    `;

    document.getElementById('url-guess-section').style.display = 'none';
    updateUrlAccuracy();
    PhishShield.recordActivity();

    const nextBtn = document.getElementById('next-url-btn');
    if (nextBtn) {
      nextBtn.style.display = 'inline-block';
      if (currentUrlIndex >= URL_PAIRS.length - 1) {
        PhishShield.completeSimulation('website');
        nextBtn.textContent = `All ${URL_PAIRS.length} Websites Done ✓`;
      }
    }
    updateSimulationProgress();
  }

  function updateUrlAccuracy() {
    const el = document.getElementById('url-accuracy');
    if (!el || urlScores.length === 0) return;
    const avg = Math.round(urlScores.reduce((a, b) => a + b, 0) / urlScores.length);
    el.textContent = `Overall URL Detection: ${avg}% (${urlScores.length}/${URL_PAIRS.length} analyzed)`;
    el.classList.remove('d-none');
  }

  function nextUrl() {
    if (currentUrlIndex < URL_PAIRS.length - 1) renderUrlComparison(currentUrlIndex + 1);
  }

  /* ---- Scenario Simulation ---- */
  function renderScenario(index) {
    const scenario = SCENARIOS[index];
    if (!scenario) return;

    currentScenarioIndex = index;
    updateCounters();

    const titleEl = document.getElementById('scenario-title');
    const descEl = document.getElementById('scenario-description');
    const catEl = document.getElementById('scenario-category');
    const optionsEl = document.getElementById('scenario-options');
    const feedbackEl = document.getElementById('scenario-feedback');
    const nextBtn = document.getElementById('next-scenario-btn');

    if (titleEl) titleEl.textContent = scenario.title;
    if (descEl) descEl.textContent = scenario.description;
    if (catEl) catEl.textContent = scenario.category || 'General';
    if (feedbackEl) { feedbackEl.style.display = 'none'; feedbackEl.className = 'scenario-feedback'; }
    if (nextBtn) nextBtn.style.display = 'none';

    if (optionsEl) {
      optionsEl.innerHTML = scenario.options.map((opt, i) => `
        <button class="btn btn-outline-neon w-100 mb-2 scenario-option" data-index="${i}" aria-label="Option ${i + 1}">
          ${opt.text}
        </button>
      `).join('');
    }
  }

  function handleScenarioChoice(e) {
    const btn = e.target.closest('.scenario-option');
    if (!btn || btn.disabled) return;

    const index = parseInt(btn.dataset.index);
    const scenario = SCENARIOS[currentScenarioIndex];
    const option = scenario.options[index];
    const feedbackEl = document.getElementById('scenario-feedback');

    scenarioScores[currentScenarioIndex] = option.correct ? 100 : 0;

    if (feedbackEl) {
      feedbackEl.style.display = 'block';
      feedbackEl.className = `scenario-feedback ${option.correct ? 'correct' : 'incorrect'}`;
      feedbackEl.innerHTML = `${option.correct ? '✅' : '❌'} ${option.feedback}`;
    }

    document.querySelectorAll('.scenario-option').forEach(b => b.disabled = true);
    updateScenarioAccuracy();
    PhishShield.recordActivity();

    const nextBtn = document.getElementById('next-scenario-btn');
    if (nextBtn) {
      nextBtn.style.display = 'inline-block';
      if (currentScenarioIndex >= SCENARIOS.length - 1) {
        PhishShield.completeSimulation('scenarios');
        nextBtn.textContent = `All ${SCENARIOS.length} Scenarios Done ✓`;
      }
    }
    updateSimulationProgress();
  }

  function updateScenarioAccuracy() {
    const el = document.getElementById('scenario-accuracy');
    if (!el || scenarioScores.length === 0) return;
    const avg = Math.round(scenarioScores.reduce((a, b) => a + b, 0) / scenarioScores.length);
    el.textContent = `Scenario Success Rate: ${avg}% (${scenarioScores.length}/${SCENARIOS.length} completed)`;
    el.classList.remove('d-none');
  }

  function nextScenario() {
    if (currentScenarioIndex < SCENARIOS.length - 1) renderScenario(currentScenarioIndex + 1);
  }

  function updateSimulationProgress() {
    const progressEl = document.getElementById('sim-progress');
    if (!progressEl) return;
    const data = PhishShield.getUserData();
    const completed = Object.values(data.simulations).filter(Boolean).length;
    progressEl.textContent = `${completed}/3 Simulations Complete`;
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', () => Simulation.init());
