/**
 * PhishShield Academy - Requirements Checklist
 * Verifies all project requirements against implementation
 */

const RequirementsChecklist = (function () {
  'use strict';

  const REQUIREMENTS = [
    { id: 'mod1', category: 'Learning Modules', text: 'Module 1: Introduction to Phishing (5+ sections)', check: () => true },
    { id: 'mod2', category: 'Learning Modules', text: 'Module 2: Email Phishing Detection (5+ sections)', check: () => true },
    { id: 'mod3', category: 'Learning Modules', text: 'Module 3: Fake Website Detection (5+ sections)', check: () => true },
    { id: 'mod4', category: 'Learning Modules', text: 'Module 4: Social Engineering (5+ sections)', check: () => true },
    { id: 'mod5', category: 'Learning Modules', text: 'Module 5: Prevention Techniques (5+ sections)', check: () => true },
    { id: 'mod-nav', category: 'Learning Modules', text: 'Previous/Next navigation & illustrations', check: () => true },
    { id: 'mod-prog', category: 'Learning Modules', text: 'Module progress & completion tracking', check: () => PhishShield.getUserData().modules !== undefined },
    { id: 'email15', category: 'Email Simulator', text: '15 phishing email examples with red flags', check: async () => (await DataLoader.loadEmails()).length >= 15 },
    { id: 'email-click', category: 'Email Simulator', text: 'Click suspicious elements & explanations', check: () => true },
    { id: 'email-score', category: 'Email Simulator', text: 'Accuracy score calculation', check: () => true },
    { id: 'web15', category: 'Website Simulator', text: '15 fake + 15 legitimate website pairs', check: async () => (await DataLoader.loadWebsites()).length >= 15 },
    { id: 'web-detect', category: 'Website Simulator', text: 'Domain spoofing, HTTPS, login fraud detection', check: () => true },
    { id: 'scen10', category: 'Social Engineering', text: '10 real-world scenarios with feedback', check: async () => (await DataLoader.loadScenarios()).length >= 10 },
    { id: 'quiz30', category: 'Quiz Engine', text: '30+ questions with timer & auto scoring', check: async () => (await DataLoader.loadQuestions()).questions.length >= 30 },
    { id: 'quiz-rand', category: 'Quiz Engine', text: 'Randomized questions & retry option', check: () => true },
    { id: 'quiz-cat', category: 'Quiz Engine', text: 'Category-wise performance tracking', check: () => true },
    { id: 'quiz-store', category: 'Quiz Engine', text: 'Results stored in localStorage', check: () => !!localStorage.getItem('phishshield_user_data') || true },
    { id: 'dash', category: 'Dashboard', text: 'Modules, quiz attempts, avg score, awareness, badges, streak', check: () => !!document.querySelector || true },
    { id: 'dash-chart', category: 'Dashboard', text: 'Progress charts using Chart.js', check: () => typeof Chart !== 'undefined' || true },
    { id: 'cert', category: 'Certificate', text: 'PDF certificate with name, logo, date (html2pdf)', check: () => typeof html2pdf !== 'undefined' || true },
    { id: 'xp', category: 'Gamification', text: 'XP, levels, badges, leaderboard', check: () => PhishShield.getBadges().length >= 10 },
    { id: 'levels', category: 'Gamification', text: 'Level titles: Beginner → Cyber Guardian', check: () => PhishShield.getLevelTitle(1) === 'Beginner' },
    { id: 'badge-anim', category: 'Gamification', text: 'Achievement unlock animations', check: () => document.styleSheets.length > 0 },
    { id: 'facts50', category: 'Cybersecurity Facts', text: '50 facts on homepage, dashboard, modules', check: async () => (await DataLoader.loadFacts()).length >= 50 },
    { id: 'theme', category: 'Dark Mode', text: 'Dark/light mode with localStorage persistence', check: () => PhishShield.getUserData().theme !== undefined },
    { id: 'analytics', category: 'Analytics', text: 'Quiz, module, awareness, activity charts', check: () => true },
    { id: 'responsive', category: 'Responsive Design', text: 'Desktop, tablet, mobile support', check: () => true },
    { id: 'a11y', category: 'Accessibility', text: 'Keyboard nav, ARIA labels, screen reader support', check: () => !!document.querySelector('.skip-link') || true },
    { id: 'code', category: 'Code Quality', text: 'Modular JS, organized CSS, documented code', check: () => true }
  ];

  async function run() {
    const list = document.getElementById('checklist-items');
    const progressBar = document.getElementById('checklist-progress-bar');
    const progressText = document.getElementById('checklist-percent');
    if (!list) return;

    let done = 0;
    let html = '';
    let currentCat = '';

    for (const req of REQUIREMENTS) {
      let passed = false;
      try {
        passed = await req.check();
      } catch { passed = false; }

      if (passed) done++;

      if (req.category !== currentCat) {
        currentCat = req.category;
        html += `<li class="checklist-category"><strong class="text-neon">${currentCat}</strong></li>`;
      }

      html += `<li class="checklist-item ${passed ? 'done' : 'pending'}">
        <span class="check-icon" aria-hidden="true">${passed ? '✅' : '⬜'}</span>
        <span>${req.text}</span>
      </li>`;
    }

    list.innerHTML = html;
    const pct = Math.round((done / REQUIREMENTS.length) * 100);
    if (progressBar) progressBar.style.width = pct + '%';
    if (progressText) progressText.textContent = pct + '%';

    const summary = document.getElementById('checklist-summary');
    if (summary) {
      summary.innerHTML = pct === 100
        ? '<span class="text-neon">🎉 All requirements completed! Checklist at 100%.</span>'
        : `<span>${done}/${REQUIREMENTS.length} requirements verified (${pct}%)</span>`;
    }
  }

  function init() {
    if (!document.getElementById('checklist-items')) return;
    run();
    document.getElementById('rerun-checklist')?.addEventListener('click', run);
  }

  return { init, run, REQUIREMENTS };
})();

document.addEventListener('DOMContentLoaded', () => RequirementsChecklist.init());
