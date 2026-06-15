/**
 * PhishShield Academy - Shared Data Loader
 * Caches JSON fetches for simulations, modules, and facts
 */

const DataLoader = (function () {
  'use strict';

  const cache = {};

  async function load(path) {
    if (cache[path]) return cache[path];
    try {
      const response = await fetch(path);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      cache[path] = data;
      return data;
    } catch (error) {
      console.error(`DataLoader: failed to load ${path}`, error);
      throw error;
    }
  }

  async function loadFacts() {
    return load('data/cyber-facts.json');
  }

  async function loadEmails() {
    const data = await load('data/emails.json');
    return data.emails || data;
  }

  async function loadWebsites() {
    const data = await load('data/websites.json');
    return data.pairs || data;
  }

  async function loadScenarios() {
    const data = await load('data/scenarios.json');
    return data.scenarios || data;
  }

  async function loadModules() {
    const data = await load('data/modules.json');
    return data.modules || data;
  }

  async function loadQuestions() {
    return load('data/questions.json');
  }

  function clearCache() {
    Object.keys(cache).forEach(key => delete cache[key]);
  }

  const api = { load, loadFacts, loadEmails, loadWebsites, loadScenarios, loadModules, loadQuestions, clearCache };
  window.DataLoader = api;
  return api;
})();
