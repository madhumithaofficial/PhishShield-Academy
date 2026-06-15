/**
 * PhishShield Academy - Dashboard & Analytics Module
 */

const Dashboard = (function () {
  'use strict';

  let charts = {};

  function init() {
    if (!document.getElementById('dashboard-stats') && !document.getElementById('analytics-page')) return;
    const data = PhishShield.getUserData();
    renderStats(data);
    renderModuleProgress(data);
    renderXP(data);
    renderAwarenessScore(data);
    renderBadges(data);
    renderLeaderboard();
    renderActivityLog(data);
    renderCharts(data);
    setupUserNameInput(data);
    PhishShield.displayRandomFact('dashboard-cyber-fact');
    document.getElementById('new-dashboard-fact')?.addEventListener('click', () => {
      PhishShield.displayRandomFact('dashboard-cyber-fact');
    });
  }

  function renderStats(data) {
    const completedModules = PhishShield.getCompletedModulesCount();
    const simCount = Object.values(data.simulations).filter(Boolean).length;
    const avgScore = PhishShield.getAverageQuizScore();
    const streak = PhishShield.getStreak();

    setText('stat-xp', data.xp);
    setText('stat-level', data.level);
    setText('stat-modules', `${completedModules}/5`);
    setText('stat-quiz-score', data.quiz.bestScore > 0 ? `${data.quiz.bestScore}%` : '—');
    setText('stat-quiz-avg', avgScore > 0 ? `${avgScore}%` : '—');
    setText('stat-quiz-attempts', data.quiz.attempts.length);
    setText('stat-simulations', `${simCount}/3`);
    setText('stat-badges', data.badges.length);
    setText('stat-awareness', `${data.awarenessScore}%`);
    setText('stat-streak', streak.count || 0);
  }

  function renderModuleProgress(data) {
    const list = document.getElementById('module-progress-list');
    if (!list) return;

    list.innerHTML = PhishShield.MODULES.map(mod => {
      const progress = data.modules[mod.id];
      const percent = progress ? (progress.completed ? 100 : progress.sectionProgress || progress.progress || 0) : 0;
      const status = progress?.completed ? '✅' : percent > 0 ? '🔄' : '⬜';
      return `<li class="module-progress-item">
        <span class="module-progress-icon">${mod.icon}</span>
        <div class="module-progress-info"><h5>${mod.title}</h5>
          <div class="progress"><div class="progress-bar" style="width:${percent}%"></div></div>
        </div>
        <span class="module-progress-percent">${status} ${percent}%</span>
      </li>`;
    }).join('');
  }

  function renderXP(data) {
    const xpInfo = PhishShield.getXpForNextLevel(data.xp);
    const title = PhishShield.getLevelTitle(data.level);
    setText('xp-level-display', title);
    setText('xp-level-num', `Level ${data.level}`);
    setText('xp-current', data.xp);
    setText('xp-next-level', xpInfo.needed - xpInfo.current);
    const xpBar = document.getElementById('xp-bar');
    if (xpBar) xpBar.style.width = `${(xpInfo.current / xpInfo.needed) * 100}%`;
  }

  function renderAwarenessScore(data) {
    const score = PhishShield.updateAwarenessScore();
    const grade = PhishShield.getAwarenessGrade(score);
    setText('awareness-score', score);
    const gradeEl = document.getElementById('awareness-grade');
    if (gradeEl) { gradeEl.textContent = grade.grade; gradeEl.className = `awareness-grade ${grade.class}`; }
  }

  function renderBadges(data) {
    const container = document.getElementById('badges-grid');
    if (!container) return;
    const earned = new Set(data.badges);
    container.innerHTML = PhishShield.getBadges().map(badge => `
      <div class="col-4 col-md-3 col-lg-2">
        <div class="badge-item ${earned.has(badge.id) ? 'earned animate-badge-unlock' : ''}"
             data-bs-toggle="tooltip" title="${badge.desc}" role="img" aria-label="${badge.name}">
          <div class="badge-icon">${badge.icon}</div>
          <div class="badge-name">${badge.name}</div>
        </div>
      </div>`).join('');
    container.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el => new bootstrap.Tooltip(el));
  }

  function renderLeaderboard() {
    const list = document.getElementById('leaderboard-list');
    if (!list) return;
    list.innerHTML = PhishShield.getLeaderboard().map((entry, i) => `
      <div class="leaderboard-item ${entry.isUser ? 'bg-glass rounded' : ''}">
        <span class="leaderboard-rank">#${i + 1}</span>
        <span class="leaderboard-name">${entry.name} ${entry.isUser ? '(You)' : ''}</span>
        <span class="leaderboard-xp">${entry.xp} XP</span>
      </div>`).join('');
  }

  function renderActivityLog(data) {
    const timeline = document.getElementById('activity-timeline');
    if (!timeline) return;
    const activities = data.activityLog || [];
    if (!activities.length) {
      timeline.innerHTML = '<li class="activity-item"><span class="activity-text text-muted">No activity yet.</span></li>';
      return;
    }
    timeline.innerHTML = activities.slice(0, 10).map(act => {
      const d = new Date(act.timestamp);
      return `<li class="activity-item">
        <div class="activity-time">${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
        <div class="activity-text">${act.text}</div>
      </li>`;
    }).join('');
  }

  function renderCharts(data) {
    renderQuizChart(data);
    renderModuleChart(data);
    renderAwarenessTrendChart(data);
    renderActivityChart(data);
    renderProgressChart(data);
    renderCategoryChart(data);
  }

  function chartColors() {
    const dark = !document.body.classList.contains('light-mode');
    return { grid: dark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)', ticks: dark ? '#94a3b8' : '#64748b' };
  }

  function getChartOptions(max = 100) {
    const c = chartColors();
    return {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: { beginAtZero: true, max, grid: { color: c.grid }, ticks: { color: c.ticks } },
        x: { grid: { display: false }, ticks: { color: c.ticks, font: { size: 11 } } }
      }
    };
  }

  function renderQuizChart(data) {
    const canvas = document.getElementById('quiz-chart');
    if (!canvas) return;
    const attempts = data.quiz.attempts || [];
    if (charts.quiz) charts.quiz.destroy();
    charts.quiz = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: attempts.length ? attempts.map((_, i) => `Attempt ${i + 1}`) : ['No attempts'],
        datasets: [{ label: 'Score %', data: attempts.length ? attempts.map(a => a.percentage) : [0],
          backgroundColor: 'rgba(0,255,136,0.6)', borderColor: '#00ff88', borderWidth: 2, borderRadius: 8 }]
      },
      options: getChartOptions()
    });
  }

  function renderModuleChart(data) {
    const canvas = document.getElementById('module-chart');
    if (!canvas) return;
    if (charts.module) charts.module.destroy();
    charts.module = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: PhishShield.MODULES.map(m => m.title.split(' ').slice(0, 2).join(' ')),
        datasets: [{
          data: PhishShield.MODULES.map(m => {
            const mod = data.modules[m.id];
            return mod ? (mod.completed ? 100 : mod.sectionProgress || mod.progress || 0) : 0;
          }),
          backgroundColor: ['rgba(0,255,136,0.8)','rgba(0,212,255,0.8)','rgba(255,217,61,0.8)','rgba(255,71,87,0.8)','rgba(138,43,226,0.8)'],
          borderWidth: 2
        }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: chartColors().ticks } } } }
    });
  }

  function renderAwarenessTrendChart(data) {
    const canvas = document.getElementById('awareness-chart');
    if (!canvas) return;
    const labels = ['Start'];
    const scores = [0];
    let running = 0;
    PhishShield.MODULES.forEach(m => {
      if (data.modules[m.id]?.completed) {
        running += 8;
        labels.push(m.title.split(' ')[0]);
        scores.push(running + (data.quiz.bestScore / 100) * 35);
      }
    });
    if (data.quiz.attempts.length) { labels.push('Current'); scores.push(data.awarenessScore); }
    if (charts.awareness) charts.awareness.destroy();
    charts.awareness = new Chart(canvas, {
      type: 'line',
      data: { labels, datasets: [{ label: 'Awareness', data: scores, borderColor: '#00ff88',
        backgroundColor: 'rgba(0,255,136,0.1)', fill: true, tension: 0.4 }] },
      options: getChartOptions()
    });
  }

  function renderActivityChart(data) {
    const canvas = document.getElementById('activity-chart');
    if (!canvas) return;
    const counts = {};
    (data.activityLog || []).forEach(a => {
      const day = a.timestamp.split('T')[0];
      counts[day] = (counts[day] || 0) + 1;
    });
    const labels = Object.keys(counts).slice(0, 7).reverse();
    if (charts.activity) charts.activity.destroy();
    charts.activity = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: labels.length ? labels : ['No data'],
        datasets: [{ label: 'Activities', data: labels.length ? labels.map(l => counts[l]) : [0],
          backgroundColor: 'rgba(0,212,255,0.6)', borderColor: '#00d4ff', borderWidth: 2, borderRadius: 6 }]
      },
      options: getChartOptions(Math.max(5, ...Object.values(counts), 1))
    });
  }

  function renderProgressChart(data) {
    const canvas = document.getElementById('progress-chart');
    if (!canvas) return;
    const modules = PhishShield.getCompletedModulesCount() * 20;
    const quiz = data.quiz.bestScore * 0.35;
    const sims = Object.values(data.simulations).filter(Boolean).length * 5;
    if (charts.progress) charts.progress.destroy();
    charts.progress = new Chart(canvas, {
      type: 'radar',
      data: {
        labels: ['Modules', 'Quiz', 'Simulations', 'XP Level', 'Awareness'],
        datasets: [{
          label: 'Progress',
          data: [modules, quiz, sims, Math.min(data.level * 10, 100), data.awarenessScore],
          backgroundColor: 'rgba(0,255,136,0.2)', borderColor: '#00ff88', pointBackgroundColor: '#00ff88'
        }]
      },
      options: { responsive: true, maintainAspectRatio: false, scales: { r: { beginAtZero: true, max: 100, ticks: { color: chartColors().ticks } } },
        plugins: { legend: { labels: { color: chartColors().ticks } } } }
    });
  }

  function renderCategoryChart(data) {
    const canvas = document.getElementById('category-chart');
    if (!canvas) return;
    const cats = data.quiz.categoryScores || {};
    const labels = Object.keys(cats);
    if (charts.category) charts.category.destroy();
    charts.category = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: labels.length ? labels : ['No quiz data'],
        datasets: [{
          label: 'Accuracy %',
          data: labels.length ? labels.map(c => Math.round((cats[c].correct / cats[c].total) * 100)) : [0],
          backgroundColor: 'rgba(255,217,61,0.6)', borderColor: '#ffd93d', borderWidth: 2, borderRadius: 8
        }]
      },
      options: getChartOptions()
    });
  }

  function setupUserNameInput(data) {
    const input = document.getElementById('user-name-input');
    const welcome = document.getElementById('welcome-name');
    if (welcome) welcome.textContent = data.name;
    if (input) {
      input.value = data.name;
      input.addEventListener('change', () => {
        PhishShield.setUserName(input.value);
        if (welcome) welcome.textContent = input.value;
        renderLeaderboard();
      });
    }
  }

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  return { init, renderCharts, renderStats, renderModuleProgress, renderXP, renderAwarenessScore, renderBadges, renderLeaderboard, renderActivityLog };
})();

const Analytics = {
  init() {
    if (!document.getElementById('analytics-page')) return;
    const data = PhishShield.getUserData();
    Dashboard.renderCharts(data);
    PhishShield.displayRandomFact('analytics-cyber-fact');
  }
};

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('analytics-page')) Analytics.init();
  else Dashboard.init();
});
