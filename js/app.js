/**
 * PhishShield Academy - Core Application Module
 * localStorage, gamification, notifications, theme, facts, streaks
 */

const PhishShield = (function () {
  'use strict';

  const STORAGE_KEY = 'phishshield_user_data';
  const XP_PER_MODULE = 100;
  const XP_PER_QUIZ_CORRECT = 15;
  const XP_PER_SIMULATION = 50;
  const XP_PER_LEVEL = 500;

  const LEVEL_TITLES = [
    { min: 1, max: 2, name: 'Beginner' },
    { min: 3, max: 4, name: 'Intermediate' },
    { min: 5, max: 6, name: 'Advanced' },
    { min: 7, max: 9, name: 'Expert' },
    { min: 10, max: 999, name: 'Cyber Guardian' }
  ];

  const BADGES = [
    { id: 'first_module', name: 'First Steps', icon: '🎯', desc: 'Complete your first module' },
    { id: 'all_modules', name: 'Module Master', icon: '📚', desc: 'Complete all 5 modules' },
    { id: 'quiz_starter', name: 'Quiz Starter', icon: '❓', desc: 'Complete your first quiz' },
    { id: 'quiz_ace', name: 'Quiz Ace', icon: '🏆', desc: 'Score 90%+ on the quiz' },
    { id: 'perfect_score', name: 'Perfect Score', icon: '💯', desc: 'Score 100% on the quiz' },
    { id: 'simulation_pro', name: 'Simulation Pro', icon: '🎮', desc: 'Complete all simulations' },
    { id: 'level_5', name: 'Rising Star', icon: '⭐', desc: 'Reach Advanced level' },
    { id: 'level_10', name: 'Cyber Guardian', icon: '🛡️', desc: 'Reach Cyber Guardian rank' },
    { id: 'certified', name: 'Certified Defender', icon: '📜', desc: 'Earn your certificate' },
    { id: 'xp_1000', name: 'XP Collector', icon: '💎', desc: 'Earn 1000 XP' },
    { id: 'streak_7', name: 'Week Warrior', icon: '🔥', desc: '7-day learning streak' },
    { id: 'streak_30', name: 'Monthly Master', icon: '⚡', desc: '30-day learning streak' }
  ];

  const MODULES = [
    { id: 'intro', title: 'Introduction to Phishing', icon: '🎣' },
    { id: 'email', title: 'Email Phishing Detection', icon: '📧' },
    { id: 'website', title: 'Fake Website Detection', icon: '🌐' },
    { id: 'social', title: 'Social Engineering Attacks', icon: '🎭' },
    { id: 'prevention', title: 'Prevention Techniques', icon: '🔒' }
  ];

  let CYBER_FACTS = [];

  function getDefaultUserData() {
    return {
      name: 'Security Trainee',
      xp: 0,
      level: 1,
      modules: {},
      quiz: { attempts: [], bestScore: 0, lastScore: 0, completed: false, categoryScores: {} },
      simulations: { email: false, website: false, scenarios: false },
      badges: [],
      awarenessScore: 0,
      certificateEarned: false,
      activityLog: [],
      theme: 'dark',
      joinDate: new Date().toISOString(),
      streak: { count: 0, lastDate: null }
    };
  }

  function getUserData() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return { ...getDefaultUserData(), ...JSON.parse(stored) };
      }
    } catch (e) {
      console.error('Error reading user data:', e);
    }
    return getDefaultUserData();
  }

  function saveUserData(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Error saving user data:', e);
    }
  }

  function updateUserData(updates) {
    const data = { ...getUserData(), ...updates };
    saveUserData(data);
    return data;
  }

  function calculateLevel(xp) {
    return Math.floor(xp / XP_PER_LEVEL) + 1;
  }

  function getLevelTitle(level) {
    const tier = LEVEL_TITLES.find(t => level >= t.min && level <= t.max);
    return tier ? tier.name : 'Beginner';
  }

  function getXpForNextLevel(xp) {
    const level = calculateLevel(xp);
    const xpForCurrentLevel = (level - 1) * XP_PER_LEVEL;
    return { current: xp - xpForCurrentLevel, needed: XP_PER_LEVEL, level };
  }

  function addXP(amount, reason) {
    const data = getUserData();
    data.xp += amount;
    data.level = calculateLevel(data.xp);
    logActivity(`Earned ${amount} XP: ${reason}`);
    saveUserData(data);
    checkBadges(data);
    showNotification('XP Earned!', `+${amount} XP — ${reason}`, 'success');
    updateNavbarXP();
    return data;
  }

  function completeModule(moduleId) {
    const data = getUserData();
    if (data.modules[moduleId]?.completed) return data;

    data.modules[moduleId] = {
      completed: true,
      completedAt: new Date().toISOString(),
      progress: 100,
      sectionProgress: 100
    };
    data.xp += XP_PER_MODULE;
    data.level = calculateLevel(data.xp);
    recordActivity('module', data);
    logActivity(`Completed module: ${moduleId}`, data);
    saveUserData(data);
    checkBadges(data);
    updateAwarenessScore();
    updateNavbarXP();
    showNotification('Module Complete!', `You earned ${XP_PER_MODULE} XP`, 'success');
    return data;
  }

  function setModuleProgress(moduleId, progress) {
    const data = getUserData();
    if (data.modules[moduleId]?.completed) return data;

    if (!data.modules[moduleId]) {
      data.modules[moduleId] = { completed: false, progress: 0, sectionProgress: 0 };
    }
    data.modules[moduleId].progress = Math.min(100, progress);
    if (progress >= 100) {
      saveUserData(data);
      return completeModule(moduleId);
    }
    saveUserData(data);
    return data;
  }

  function getCompletedModulesCount() {
    return Object.values(getUserData().modules).filter(m => m.completed).length;
  }

  function saveQuizResult(score, total, timeTaken, categoryBreakdown) {
    const data = getUserData();
    const percentage = Math.round((score / total) * 100);
    const attempt = {
      score, total, percentage, timeTaken,
      categoryBreakdown: categoryBreakdown || {},
      date: new Date().toISOString()
    };
    data.quiz.attempts.push(attempt);
    data.quiz.lastScore = percentage;
    if (percentage > data.quiz.bestScore) data.quiz.bestScore = percentage;

    Object.entries(categoryBreakdown || {}).forEach(([cat, stats]) => {
      if (!data.quiz.categoryScores[cat]) {
        data.quiz.categoryScores[cat] = { correct: 0, total: 0 };
      }
      data.quiz.categoryScores[cat].correct += stats.correct;
      data.quiz.categoryScores[cat].total += stats.total;
    });

    if (percentage >= 70) data.quiz.completed = true;
    const xpEarned = score * XP_PER_QUIZ_CORRECT;
    data.xp += xpEarned;
    data.level = calculateLevel(data.xp);
    recordActivity('quiz', data);
    logActivity(`Quiz completed: ${percentage}%`, data);
    saveUserData(data);
    checkBadges(data);
    updateAwarenessScore();
    showNotification('Quiz Complete!', `Score: ${percentage}% — +${xpEarned} XP`, 'success');
    return { data, percentage, xpEarned };
  }

  function getAverageQuizScore() {
    const attempts = getUserData().quiz.attempts || [];
    if (!attempts.length) return 0;
    return Math.round(attempts.reduce((s, a) => s + a.percentage, 0) / attempts.length);
  }

  function completeSimulation(type) {
    const data = getUserData();
    if (data.simulations[type]) return data;

    data.simulations[type] = true;
    data.xp += XP_PER_SIMULATION;
    data.level = calculateLevel(data.xp);
    recordActivity('simulation', data);
    logActivity(`Completed simulation: ${type}`, data);
    saveUserData(data);
    checkBadges(data);
    showNotification('Simulation Complete!', `+${XP_PER_SIMULATION} XP earned`, 'success');
    updateAwarenessScore();
    return data;
  }

  function updateAwarenessScore() {
    const data = getUserData();
    let score = 0;
    score += (getCompletedModulesCount() / 5) * 40;
    if (data.quiz.bestScore > 0) score += (data.quiz.bestScore / 100) * 35;
    const simCount = Object.values(data.simulations).filter(Boolean).length;
    score += (simCount / 3) * 15;
    score += Math.min(data.level / 10, 1) * 10;
    data.awarenessScore = Math.round(score);
    saveUserData(data);
    return data.awarenessScore;
  }

  function getAwarenessGrade(score) {
    if (score >= 90) return { grade: 'Excellent', class: 'excellent' };
    if (score >= 70) return { grade: 'Good', class: 'good' };
    if (score >= 50) return { grade: 'Fair', class: 'fair' };
    return { grade: 'Needs Improvement', class: 'poor' };
  }

  function recordActivity(type, existingData) {
    const data = existingData || getUserData();
    const today = new Date().toISOString().split('T')[0];
    const streak = data.streak || { count: 0, lastDate: null };

    if (streak.lastDate === today) {
      // same day, no change
    } else if (streak.lastDate) {
      const last = new Date(streak.lastDate);
      const now = new Date(today);
      const diffDays = Math.round((now - last) / (1000 * 60 * 60 * 24));
      streak.count = diffDays === 1 ? streak.count + 1 : 1;
    } else {
      streak.count = 1;
    }
    streak.lastDate = today;
    data.streak = streak;
    if (!existingData) saveUserData(data);
    return streak;
  }

  function getStreak() {
    return getUserData().streak || { count: 0, lastDate: null };
  }

  function checkBadges(data) {
    const earned = new Set(data.badges);
    const newBadges = [];
    const streak = data.streak?.count || 0;

    const checks = [
      { id: 'first_module', condition: getCompletedModulesCount() >= 1 },
      { id: 'all_modules', condition: getCompletedModulesCount() >= 5 },
      { id: 'quiz_starter', condition: data.quiz.attempts.length >= 1 },
      { id: 'quiz_ace', condition: data.quiz.bestScore >= 90 },
      { id: 'perfect_score', condition: data.quiz.bestScore === 100 },
      { id: 'simulation_pro', condition: Object.values(data.simulations).every(Boolean) },
      { id: 'level_5', condition: data.level >= 5 },
      { id: 'level_10', condition: data.level >= 10 },
      { id: 'certified', condition: data.certificateEarned },
      { id: 'xp_1000', condition: data.xp >= 1000 },
      { id: 'streak_7', condition: streak >= 7 },
      { id: 'streak_30', condition: streak >= 30 }
    ];

    checks.forEach(({ id, condition }) => {
      if (condition && !earned.has(id)) {
        earned.add(id);
        newBadges.push(id);
        const badge = BADGES.find(b => b.id === id);
        if (badge) showBadgeUnlock(badge);
      }
    });

    if (newBadges.length) {
      data.badges = Array.from(earned);
      saveUserData(data);
    }
    return newBadges;
  }

  function showBadgeUnlock(badge) {
    showNotification('Badge Unlocked!', `${badge.icon} ${badge.name}`, 'success');
    const overlay = document.createElement('div');
    overlay.className = 'badge-unlock-overlay';
    overlay.setAttribute('role', 'alert');
    overlay.innerHTML = `
      <div class="badge-unlock-modal animate-badge-unlock">
        <div class="badge-unlock-icon">${badge.icon}</div>
        <h3>Badge Unlocked!</h3>
        <p class="text-neon">${badge.name}</p>
        <p class="small text-secondary">${badge.desc}</p>
        <button class="btn-neon btn-sm mt-3" onclick="this.closest('.badge-unlock-overlay').remove()">Awesome!</button>
      </div>
    `;
    document.body.appendChild(overlay);
    setTimeout(() => overlay.remove(), 6000);
  }

  function getBadges() { return BADGES; }

  function logActivity(text, data) {
    const userData = data || getUserData();
    userData.activityLog = userData.activityLog || [];
    userData.activityLog.unshift({ text, timestamp: new Date().toISOString() });
    if (userData.activityLog.length > 50) userData.activityLog = userData.activityLog.slice(0, 50);
    if (!data) saveUserData(userData);
  }

  function earnCertificate() {
    const data = getUserData();
    const eligible = getCompletedModulesCount() >= 5 && data.quiz.bestScore >= 70;
    if (eligible && !data.certificateEarned) {
      data.certificateEarned = true;
      data.xp += 200;
      data.level = calculateLevel(data.xp);
      recordActivity('certificate', data);
      logActivity('Certificate earned!', data);
      saveUserData(data);
      checkBadges(data);
      showNotification('Certificate Earned!', 'Download your certificate now', 'success');
    }
    return { eligible, earned: data.certificateEarned };
  }

  function getLeaderboard() {
    const userData = getUserData();
    return [
      { name: 'Alex Chen', xp: 2450, level: 5 },
      { name: 'Sarah Mitchell', xp: 2100, level: 5 },
      { name: userData.name, xp: userData.xp, level: userData.level, isUser: true },
      { name: 'James Wilson', xp: 1800, level: 4 },
      { name: 'Emily Rodriguez', xp: 1650, level: 4 },
      { name: 'Michael Brown', xp: 1400, level: 3 },
      { name: 'Lisa Anderson', xp: 1200, level: 3 },
      { name: 'David Kim', xp: 950, level: 2 }
    ].sort((a, b) => b.xp - a.xp);
  }

  function showNotification(title, body, type = 'success') {
    let container = document.querySelector('.notification-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'notification-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }
    const n = document.createElement('div');
    n.className = `notification ${type}`;
    n.innerHTML = `<div class="notification-title">${title}</div><div class="notification-body">${body}</div>`;
    container.appendChild(n);
    setTimeout(() => {
      n.style.opacity = '0';
      n.style.transform = 'translateX(100px)';
      n.style.transition = 'all 0.3s ease';
      setTimeout(() => n.remove(), 300);
    }, 4000);
  }

  function initTheme() {
    if (getUserData().theme === 'light') document.body.classList.add('light-mode');
    updateThemeIcon();
  }

  function toggleTheme() {
    const data = getUserData();
    data.theme = data.theme === 'dark' ? 'light' : 'dark';
    document.body.classList.toggle('light-mode');
    saveUserData(data);
    updateThemeIcon();
  }

  function updateThemeIcon() {
    const btn = document.querySelector('.theme-toggle');
    if (btn) {
      const isLight = document.body.classList.contains('light-mode');
      btn.innerHTML = isLight ? '🌙' : '☀️';
      btn.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
    }
  }

  function updateNavbarXP() {
    const badge = document.querySelector('.xp-badge');
    if (badge) {
      const data = getUserData();
      const title = getLevelTitle(data.level);
      badge.textContent = `${title} · Lv.${data.level} · ${data.xp} XP`;
      badge.setAttribute('title', `Level ${data.level}: ${title}`);
    }
  }

  function setActiveNav() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.navbar-custom .nav-link').forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === currentPage);
    });
  }

  function initScrollAnimations() {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
    }, { threshold: 0.1 });
    document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));
  }

  function initTooltips() {
    document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el => {
      if (!bootstrap.Tooltip.getInstance(el)) new bootstrap.Tooltip(el);
    });
  }

  function initAccessibility() {
    document.querySelectorAll('a, button').forEach(el => {
      if (!el.getAttribute('aria-label') && el.textContent.trim()) return;
    });
    const skip = document.createElement('a');
    skip.href = '#main-content';
    skip.className = 'skip-link';
    skip.textContent = 'Skip to main content';
    document.body.prepend(skip);
  }

  async function loadFacts() {
    try {
      CYBER_FACTS = await DataLoader.loadFacts();
    } catch {
      CYBER_FACTS = ['Security awareness is your best defense against phishing.'];
    }
  }

  function getRandomFact() {
    const facts = CYBER_FACTS.length ? CYBER_FACTS : ['Stay vigilant against phishing attacks.'];
    return facts[Math.floor(Math.random() * facts.length)];
  }

  function displayRandomFact(elementId) {
    const el = document.getElementById(elementId);
    if (el) el.textContent = getRandomFact();
  }

  function setUserName(name) {
    if (name?.trim()) updateUserData({ name: name.trim() });
  }

  function getUserName() { return getUserData().name; }

  function resetProgress() {
    localStorage.removeItem(STORAGE_KEY);
    showNotification('Progress Reset', 'All progress cleared', 'warning');
    setTimeout(() => location.reload(), 1500);
  }

  async function init() {
    await loadFacts();
    initTheme();
    setActiveNav();
    updateNavbarXP();
    initScrollAnimations();
    initTooltips();
    initAccessibility();
    document.querySelector('.theme-toggle')?.addEventListener('click', toggleTheme);
  }

  return {
    getUserData, saveUserData, updateUserData, addXP,
    completeModule, setModuleProgress, getCompletedModulesCount,
    saveQuizResult, getAverageQuizScore, completeSimulation,
    updateAwarenessScore, getAwarenessGrade, getLevelTitle,
    getBadges, checkBadges, earnCertificate, getLeaderboard,
    showNotification, toggleTheme, getRandomFact, displayRandomFact,
    setUserName, getUserName, resetProgress, recordActivity, getStreak,
    calculateLevel, getXpForNextLevel, MODULES, BADGES, CYBER_FACTS: () => CYBER_FACTS,
    XP_PER_MODULE, XP_PER_QUIZ_CORRECT, XP_PER_SIMULATION, LEVEL_TITLES, init
  };
})();

document.addEventListener('DOMContentLoaded', () => PhishShield.init());
