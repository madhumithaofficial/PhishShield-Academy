/**
 * PhishShield Academy - Learning Modules Viewer
 * Section navigation, progress tracking, illustrations
 */

const ModuleViewer = (function () {
  'use strict';

  let modules = [];
  let currentModuleIndex = 0;
  let currentSectionIndex = 0;

  async function init() {
    const container = document.getElementById('module-viewer');
    if (!container) return;

    try {
      modules = await DataLoader.loadModules();
      renderModuleList();
      const hash = window.location.hash.replace('#', '');
      if (hash) {
        const idx = modules.findIndex(m => m.id === hash);
        if (idx >= 0) currentModuleIndex = idx;
      }
      renderModule();
      bindEvents();
      updateAllProgress();
      PhishShield.displayRandomFact('module-cyber-fact');
    } catch (e) {
      container.innerHTML = '<div class="alert alert-danger">Failed to load modules. Use a local server.</div>';
    }
  }

  function renderModuleList() {
    const list = document.getElementById('module-list');
    if (!list) return;

    const data = PhishShield.getUserData();
    list.innerHTML = modules.map((mod, i) => {
      const prog = data.modules[mod.id];
      const done = prog?.completed;
      const pct = done ? 100 : (prog?.sectionProgress || 0);
      return `
        <button class="module-list-btn ${i === currentModuleIndex ? 'active' : ''} ${done ? 'completed' : ''}"
                data-index="${i}" aria-label="Module ${i + 1}: ${mod.title}">
          <span class="mod-icon">${mod.icon}</span>
          <span class="mod-info">
            <span class="mod-title">Module ${i + 1}</span>
            <span class="mod-name">${mod.title}</span>
            <span class="mod-pct">${pct}%</span>
          </span>
        </button>
      `;
    }).join('');

    list.querySelectorAll('.module-list-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        currentModuleIndex = parseInt(btn.dataset.index);
        currentSectionIndex = 0;
        renderModule();
        renderModuleList();
      });
    });
  }

  function renderModule() {
    const mod = modules[currentModuleIndex];
    if (!mod) return;

    const section = mod.sections[currentSectionIndex];
    const viewer = document.getElementById('module-viewer');
    if (!viewer || !section) return;

    const totalSections = mod.sections.length;
    const sectionProgress = ((currentSectionIndex + 1) / totalSections) * 100;
    const illSrc = `assets/images/${section.illustration}`;
    const fallback = 'assets/images/module-default.svg';

    viewer.innerHTML = `
      <article class="glass-card module-article animate-fade-in" aria-labelledby="module-title">
        <header class="module-header">
          <span class="module-hero-icon" aria-hidden="true">${mod.icon}</span>
          <div>
            <p class="module-breadcrumb">Module ${currentModuleIndex + 1} of ${modules.length} · Section ${currentSectionIndex + 1} of ${totalSections}</p>
            <h2 id="module-title">${mod.title}</h2>
            <p class="text-secondary">${mod.description}</p>
          </div>
        </header>

        <div class="module-section-progress mb-3" role="progressbar" aria-valuenow="${Math.round(sectionProgress)}" aria-valuemin="0" aria-valuemax="100">
          <div class="module-progress-bar" style="width: ${sectionProgress}%"></div>
        </div>

        <div class="row g-4 align-items-start">
          <div class="col-lg-8">
            <section class="module-section-content" aria-labelledby="section-title">
              <h3 id="section-title" class="text-neon mb-3">${section.title}</h3>
              <div class="module-text">${section.content}</div>
            </section>
          </div>
          <div class="col-lg-4">
            <figure class="module-illustration">
              <img src="${illSrc}" alt="Illustration: ${section.title}" 
                   onerror="this.src='${fallback}'" loading="lazy">
              <figcaption class="sr-only">${section.title} illustration</figcaption>
            </figure>
          </div>
        </div>

        <nav class="module-nav d-flex justify-content-between align-items-center mt-4 flex-wrap gap-2" aria-label="Module section navigation">
          <button class="btn-outline-neon" id="section-prev" ${currentSectionIndex === 0 ? 'disabled' : ''} aria-label="Previous section">
            ← Previous
          </button>
          <span class="text-muted small">${section.title}</span>
          ${currentSectionIndex < totalSections - 1
            ? `<button class="btn-neon" id="section-next" aria-label="Next section">Next →</button>`
            : `<button class="btn-neon complete-module-btn" data-module="${mod.id}" aria-label="Complete module">Complete Module (+100 XP)</button>`
          }
        </nav>
      </article>
    `;

    saveSectionProgress(mod.id, sectionProgress);
    bindSectionNav(mod);
    window.location.hash = mod.id;
  }

  function bindSectionNav(mod) {
    document.getElementById('section-prev')?.addEventListener('click', () => {
      if (currentSectionIndex > 0) {
        currentSectionIndex--;
        renderModule();
      }
    });

    document.getElementById('section-next')?.addEventListener('click', () => {
      if (currentSectionIndex < mod.sections.length - 1) {
        currentSectionIndex++;
        renderModule();
      }
    });

    document.querySelector('.complete-module-btn')?.addEventListener('click', (e) => {
      const moduleId = e.target.dataset.module;
      PhishShield.completeModule(moduleId);
      e.target.textContent = '✓ Completed';
      e.target.disabled = true;
      renderModuleList();
      updateAllProgress();
    });
  }

  function saveSectionProgress(moduleId, percent) {
    const data = PhishShield.getUserData();
    if (!data.modules[moduleId]) {
      data.modules[moduleId] = { completed: false, progress: 0, sectionProgress: 0 };
    }
    if (!data.modules[moduleId].completed) {
      const current = data.modules[moduleId].sectionProgress || 0;
      if (percent > current) {
        data.modules[moduleId].sectionProgress = Math.round(percent);
        data.modules[moduleId].progress = Math.round(percent);
        PhishShield.saveUserData(data);
      }
    }
  }

  function updateAllProgress() {
    const data = PhishShield.getUserData();
    const overall = document.getElementById('overall-module-progress');
    if (overall) {
      let total = 0;
      modules.forEach(m => {
        const p = data.modules[m.id];
        total += p?.completed ? 100 : (p?.sectionProgress || 0);
      });
      const pct = Math.round(total / modules.length);
      overall.textContent = `${pct}%`;
      const bar = document.getElementById('overall-progress-bar');
      if (bar) bar.style.width = pct + '%';
    }
  }

  function bindEvents() {
    document.getElementById('new-module-fact')?.addEventListener('click', () => {
      PhishShield.displayRandomFact('module-cyber-fact');
    });

    document.addEventListener('keydown', (e) => {
      if (!document.getElementById('module-viewer')) return;
      if (e.key === 'ArrowRight' && !e.target.matches('input, textarea')) {
        document.getElementById('section-next')?.click();
      }
      if (e.key === 'ArrowLeft' && !e.target.matches('input, textarea')) {
        document.getElementById('section-prev')?.click();
      }
    });
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', () => ModuleViewer.init());
