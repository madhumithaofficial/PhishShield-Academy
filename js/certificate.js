/**
 * PhishShield Academy - Certificate Generator
 * PDF certificate generation using html2pdf.js
 */

const Certificate = (function () {
  'use strict';

  /**
   * Check eligibility and render certificate
   */
  function init() {
    if (!document.getElementById('certificate-preview')) return;

    const data = PhishShield.getUserData();
    checkEligibility(data);
    renderCertificate(data);
    bindEvents();
  }

  /**
   * Check if user is eligible for certificate
   */
  function checkEligibility(data) {
    const completedModules = PhishShield.getCompletedModulesCount();
    const modulesComplete = completedModules >= 5;
    const quizPassed = data.quiz.bestScore >= 70;

    const statusEl = document.getElementById('cert-eligibility');
    const downloadBtn = document.getElementById('download-cert-btn');
    const generateBtn = document.getElementById('generate-cert-btn');

    if (statusEl) {
      if (modulesComplete && quizPassed) {
        statusEl.innerHTML = `
          <div class="glass-card text-center animate-fade-in">
            <span class="text-neon" style="font-size: 2rem;">✅</span>
            <h4 class="text-neon mt-2">You are eligible for certification!</h4>
            <p class="text-secondary">All requirements met. Generate your certificate below.</p>
          </div>
        `;
        if (downloadBtn) downloadBtn.disabled = false;
        if (generateBtn) generateBtn.disabled = false;
        PhishShield.earnCertificate();
      } else {
        statusEl.innerHTML = `
          <div class="glass-card text-center animate-fade-in">
            <span style="font-size: 2rem;">📋</span>
            <h4 class="mt-2">Certificate Requirements</h4>
            <ul class="list-unstyled text-start mt-3" style="max-width: 400px; margin: 0 auto;">
              <li class="mb-2 ${modulesComplete ? 'text-neon' : 'text-secondary'}">
                ${modulesComplete ? '✅' : '⬜'} Complete all 5 learning modules (${completedModules}/5)
              </li>
              <li class="mb-2 ${quizPassed ? 'text-neon' : 'text-secondary'}">
                ${quizPassed ? '✅' : '⬜'} Pass the quiz with 70% or higher (${data.quiz.bestScore}%)
              </li>
            </ul>
            <div class="mt-3 d-flex gap-2 justify-content-center flex-wrap">
              <a href="modules.html" class="btn-outline-neon btn-sm">Study Modules</a>
              <a href="quiz.html" class="btn-outline-neon btn-sm">Take Quiz</a>
            </div>
          </div>
        `;
        if (downloadBtn) downloadBtn.disabled = true;
        if (generateBtn) generateBtn.disabled = true;
      }
    }
  }

  /**
   * Render certificate preview
   */
  function renderCertificate(data) {
    const nameEl = document.getElementById('cert-name');
    const dateEl = document.getElementById('cert-date');
    const scoreEl = document.getElementById('cert-score');
    const idEl = document.getElementById('cert-id');
    const nameInput = document.getElementById('cert-name-input');

    const certDate = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const certId = 'PSA-' + Date.now().toString(36).toUpperCase();

    if (nameEl) nameEl.textContent = data.name;
    if (dateEl) dateEl.textContent = certDate;
    if (scoreEl) scoreEl.textContent = `${data.quiz.bestScore}%`;
    if (idEl) idEl.textContent = certId;

    if (nameInput) {
      nameInput.value = data.name;
      nameInput.addEventListener('input', () => {
        if (nameEl) nameEl.textContent = nameInput.value || 'Security Trainee';
        PhishShield.setUserName(nameInput.value);
      });
    }
  }

  /**
   * Generate and download PDF certificate
   */
  function downloadCertificate() {
    const element = document.getElementById('certificate-preview');
    if (!element) return;

    const data = PhishShield.getUserData();
    const completedModules = PhishShield.getCompletedModulesCount();

    if (completedModules < 5 || data.quiz.bestScore < 70) {
      PhishShield.showNotification('Not Eligible', 'Complete all requirements first', 'warning');
      return;
    }

    const name = document.getElementById('cert-name-input')?.value || data.name;
    const opt = {
      margin: 10,
      filename: `PhishShield_Certificate_${name.replace(/\s+/g, '_')}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff'
      },
      jsPDF: {
        unit: 'mm',
        format: 'a4',
        orientation: 'landscape'
      }
    };

    PhishShield.showNotification('Generating...', 'Your certificate is being created', 'success');

    html2pdf().set(opt).from(element).save().then(() => {
      PhishShield.earnCertificate();
      PhishShield.showNotification('Downloaded!', 'Certificate saved successfully', 'success');
    }).catch(err => {
      console.error('PDF generation error:', err);
      PhishShield.showNotification('Error', 'Failed to generate PDF. Try again.', 'error');
    });
  }

  /**
   * Preview certificate with animation
   */
  function previewCertificate() {
    const preview = document.getElementById('certificate-preview');
    if (preview) {
      preview.classList.add('animate-scale-in');
      preview.scrollIntoView({ behavior: 'smooth', block: 'center' });
      PhishShield.showNotification('Preview Ready', 'Scroll down to view your certificate', 'success');
    }
  }

  /**
   * Bind event listeners
   */
  function bindEvents() {
    const downloadBtn = document.getElementById('download-cert-btn');
    const generateBtn = document.getElementById('generate-cert-btn');

    if (downloadBtn) {
      downloadBtn.addEventListener('click', downloadCertificate);
    }
    if (generateBtn) {
      generateBtn.addEventListener('click', previewCertificate);
    }
  }

  return { init, downloadCertificate };
})();

document.addEventListener('DOMContentLoaded', () => Certificate.init());
