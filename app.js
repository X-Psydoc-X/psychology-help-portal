// ═══════════════════════════════════════════
//  PsyDoc — Shared State & Utilities
//  Психологині: Катерина Тарасова, Анастасія Кульчицька
// ═══════════════════════════════════════════

const APP = {
  // State
  balance: parseInt(localStorage.getItem('balance') || '0'),
  unlimited: localStorage.getItem('unlimited') === 'true',
  unlimitedExpiry: localStorage.getItem('unlimitedExpiry') || null,
  testResults: JSON.parse(localStorage.getItem('testResults') || '{}'),

  save() {
    localStorage.setItem('balance', this.balance);
    localStorage.setItem('unlimited', this.unlimited);
    localStorage.setItem('unlimitedExpiry', this.unlimitedExpiry || '');
    localStorage.setItem('testResults', JSON.stringify(this.testResults));
  },

  hasAccess() {
    if (this.unlimited && this.unlimitedExpiry) {
      if (new Date() < new Date(this.unlimitedExpiry)) return true;
      this.unlimited = false; this.unlimitedExpiry = null; this.save();
    }
    return this.balance > 0;
  },

  useAccess() {
    if (this.unlimited) return true;
    if (this.balance > 0) { this.balance--; this.save(); return true; }
    return false;
  },

  addAccess(type) {
    if (type === 'unlimited') {
      this.unlimited = true;
      const d = new Date(); d.setDate(d.getDate() + 30);
      this.unlimitedExpiry = d.toISOString();
    } else {
      this.balance += type;
    }
    this.save();
    this.updateNavBadge();
  },

  saveTestResult(testId, result) {
    this.testResults[testId] = { result, date: new Date().toISOString() };
    this.save();
  },

  getBalanceDisplay() {
    if (this.unlimited && this.unlimitedExpiry && new Date() < new Date(this.unlimitedExpiry)) {
      const days = Math.ceil((new Date(this.unlimitedExpiry) - new Date()) / 86400000);
      return `∞ (${days}д)`;
    }
    return this.balance;
  },

  updateNavBadge() {
    const el = document.getElementById('nav-balance');
    if (el) el.textContent = this.getBalanceDisplay();
  }
};

// ── Toast повідомлення ──────────────────────────────────
function showToast(msg, type = 'accent') {
  let t = document.getElementById('global-toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'global-toast'; t.className = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.style.background = type === 'gold' ? 'var(--gold)' : 'var(--accent)';
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3200);
}

// ── Оплата (демо-режим) ────────────────────────────────
function openPayment(pkg) {
  const pkgMap = {
    1:   { label: '1 аналіз',       price: 150,  type: 1 },
    5:   { label: '5 аналізів',     price: 750,  type: 5 },
    999: { label: 'Безліміт 30 днів', price: 3000, type: 'unlimited' }
  };
  const p = pkgMap[pkg];
  if (!p) return;

  const modal = document.getElementById('payment-modal');
  if (modal) {
    document.getElementById('pm-label').textContent = p.label;
    document.getElementById('pm-price').textContent = p.price + ' грн';
    document.getElementById('pm-confirm').onclick = () => {
      APP.addAccess(p.type);
      closeModal('payment-modal');
      showToast(`✓ Оплачено! ${p.label} активовано`, 'accent');
      if (typeof onPaymentSuccess === 'function') onPaymentSuccess(p.type);
    };
    openModal('payment-modal');
  }
}

function openModal(id) { document.getElementById(id)?.classList.add('open'); }
function closeModal(id) { document.getElementById(id)?.classList.remove('open'); }

// ── Активне посилання в навігації ─────────────────────
function setActiveNav() {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === page);
  });
}

// ── Ініціалізація ─────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  APP.updateNavBadge();
  setActiveNav();
});