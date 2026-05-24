/* ============================================================
   DROPSTORM — MAIN.JS
   Global interactions, animations, utilities
   ============================================================ */

'use strict';

// ══════════════════════════════════════════════
// TOAST NOTIFICATIONS
// ══════════════════════════════════════════════
window.showToast = function(message, type = 'success', duration = 3500) {
  const container = document.getElementById('toasts');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</span>
    <span>${message}</span>
  `;
  container.appendChild(toast);

  // Auto remove
  setTimeout(() => {
    toast.style.animation = 'toastOut 0.3s ease forwards';
    toast.addEventListener('animationend', () => toast.remove());
  }, duration);

  toast.addEventListener('click', () => toast.remove());
};

// Add toastOut animation to document
const toastStyle = document.createElement('style');
toastStyle.textContent = `
  @keyframes toastOut {
    from { transform: translateX(0); opacity: 1; }
    to   { transform: translateX(110%); opacity: 0; }
  }
`;
document.head.appendChild(toastStyle);

// ══════════════════════════════════════════════
// MODAL UTILITIES
// ══════════════════════════════════════════════
window.closeModal = function(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('open');
};

// Close modals on overlay click
document.addEventListener('click', function(e) {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('open');
  }
});

// Close modals on ESC
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
  }
});

// ══════════════════════════════════════════════
// ONLINE COUNTER — fake live animation
// ══════════════════════════════════════════════
(function() {
  const el = document.getElementById('online-count');
  if (!el) return;
  let count = parseInt(el.textContent) || Math.floor(Math.random() * 100 + 100);

  setInterval(() => {
    const delta = Math.floor(Math.random() * 5) - 2;
    count = Math.max(80, Math.min(400, count + delta));
    el.textContent = count;

    // Tiny flash on change
    el.style.color = delta > 0 ? 'var(--green)' : 'var(--text-primary)';
    setTimeout(() => { el.style.color = 'var(--text-primary)'; }, 500);
  }, 3000 + Math.random() * 2000);
})();

// ══════════════════════════════════════════════
// BALANCE COUNTER (animated increment)
// ══════════════════════════════════════════════
window.animateBalance = function(from, to, duration = 600) {
  const el = document.querySelector('.balance-amount');
  if (!el) return;
  const start = performance.now();
  const fromN = parseFloat(from);
  const toN   = parseFloat(to);

  function tick(now) {
    const t  = Math.min((now - start) / duration, 1);
    const e  = 1 - Math.pow(1 - t, 3);
    const v  = fromN + (toN - fromN) * e;
    el.textContent = '$' + v.toFixed(2);
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
};

// ══════════════════════════════════════════════
// ANIMATED COUNTERS (stats bar)
// ══════════════════════════════════════════════
function animateCounters() {
  document.querySelectorAll('.stat-num').forEach(el => {
    const target  = el.textContent.replace(/[^\d.]/g, '');
    const isFloat = target.includes('.');
    const num     = parseFloat(target);
    if (isNaN(num)) return;

    const dec = el.textContent;
    let start     = null;
    const duration = 1800;

    function tick(ts) {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const ease     = 1 - Math.pow(1 - progress, 3);
      const current  = num * ease;
      el.textContent = isFloat
        ? current.toFixed(1)
        : Math.floor(current).toLocaleString('ru-RU');
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = dec;
    }
    requestAnimationFrame(tick);
  });
}

// Trigger on intersect
if ('IntersectionObserver' in window) {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { animateCounters(); obs.disconnect(); } });
  }, { threshold: 0.3 });
  const statsBar = document.querySelector('.stats-bar');
  if (statsBar) obs.observe(statsBar);
} else {
  animateCounters();
}

// ══════════════════════════════════════════════
// PARTICLES ON WIN (gold rain effect)
// ══════════════════════════════════════════════
window.goldParticleBurst = function(x, y, count = 30) {
  const emojis = ['🪙', '✨', '⭐', '💫', '🌟'];
  for (let i = 0; i < count; i++) {
    const p  = document.createElement('div');
    const em = emojis[Math.floor(Math.random() * emojis.length)];
    p.textContent = em;
    p.style.cssText = `
      position: fixed;
      left: ${x}px; top: ${y}px;
      font-size: ${12 + Math.random() * 16}px;
      pointer-events: none; z-index: 9999;
      animation: goldBurst ${0.8 + Math.random() * 0.8}s ease-out forwards;
      --dx: ${(Math.random() - 0.5) * 200}px;
      --dy: ${-80 - Math.random() * 160}px;
    `;
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 2000);
  }
};

const burstStyle = document.createElement('style');
burstStyle.textContent = `
  @keyframes goldBurst {
    0%   { transform: translate(0,0) scale(1); opacity: 1; }
    100% { transform: translate(var(--dx), var(--dy)) scale(0.2); opacity: 0; }
  }
`;
document.head.appendChild(burstStyle);

// ══════════════════════════════════════════════
// HOVER SOUND HOOKS (optional)
// ══════════════════════════════════════════════
function playClick() {
  if (typeof AudioContext === 'undefined') return;
  if (document.body.classList.contains('muted')) return;
  try {
    const ctx  = new (window.AudioContext || window.webkitAudioContext)();
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.06);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
    osc.start(); osc.stop(ctx.currentTime + 0.1);
  } catch(e) {}
}

// Attach to all buttons (lightweight)
document.addEventListener('click', function(e) {
  if (e.target.classList.contains('btn') || e.target.closest('.btn')) {
    playClick();
  }
});

// ══════════════════════════════════════════════
// CASE CARD HOVER EFFECTS (extra glow)
// ══════════════════════════════════════════════
document.querySelectorAll('.case-grid-card, .case-card').forEach(card => {
  card.addEventListener('mousemove', function(e) {
    const rect = this.getBoundingClientRect();
    const x    = ((e.clientX - rect.left) / rect.width)  * 100;
    const y    = ((e.clientY - rect.top)  / rect.height) * 100;
    this.style.setProperty('--mx', x + '%');
    this.style.setProperty('--my', y + '%');
    this.style.background = `radial-gradient(circle at ${x}% ${y}%, rgba(245,197,66,0.08) 0%, var(--bg-card) 60%)`;
  });
  card.addEventListener('mouseleave', function() {
    this.style.background = '';
  });
});

// ══════════════════════════════════════════════
// SCROLL-TRIGGERED FADE IN
// ══════════════════════════════════════════════
const fadeStyle = document.createElement('style');
fadeStyle.textContent = `
  .fade-in { opacity: 0; transform: translateY(20px); transition: opacity 0.5s ease, transform 0.5s ease; }
  .fade-in.visible { opacity: 1; transform: translateY(0); }
`;
document.head.appendChild(fadeStyle);

// Add fade-in to grid items
document.querySelectorAll('.case-grid-card, .item-card, .quest-card, .history-item, .widget-card').forEach((el, i) => {
  el.classList.add('fade-in');
  el.style.transitionDelay = (i * 0.04) + 's';
});

if ('IntersectionObserver' in window) {
  const fadeObs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); fadeObs.unobserve(e.target); } });
  }, { threshold: 0.1 });
  document.querySelectorAll('.fade-in').forEach(el => fadeObs.observe(el));
}

// ══════════════════════════════════════════════
// TICKER LIVE UPDATES (fake Socket.io simulation)
// ══════════════════════════════════════════════
(function() {
  const fakeDrops = [
    { user:'ProGamer777', gun:'Karambit',     skin:'Doppler',         rarity:'legend'   },
    { user:'StormBoy',    gun:'AWP',           skin:'Medusa',          rarity:'legend'   },
    { user:'x_aimbot_x',  gun:'M4A4',          skin:'Howl',            rarity:'legend'   },
    { user:'CaseKing',    gun:'AK-47',         skin:'Wild Lotus',      rarity:'legend'   },
    { user:'RandomDrop',  gun:'Desert Eagle',  skin:'Blaze',           rarity:'epic'     },
    { user:'LuckyShot',   gun:'USP-S',         skin:'Kill Confirmed',  rarity:'epic'     },
    { user:'NightOwl',    gun:'Glock-18',      skin:'Fade',            rarity:'rare'     },
    { user:'SpeedRunner', gun:'P90',           skin:'Asiimov',         rarity:'uncommon' },
  ];
  const rarityColors = {
    legend:'var(--rarity-legend)', epic:'var(--rarity-epic)',
    rare:'var(--rarity-rare)', uncommon:'var(--rarity-uncommon)', common:'var(--rarity-common)'
  };

  function addFakeDrop() {
    const track = document.getElementById('ticker-track');
    if (!track) return;
    const drop = fakeDrops[Math.floor(Math.random() * fakeDrops.length)];
    const el   = document.createElement('div');
    el.className = 'ticker-item';
    el.style.cssText = 'animation: tickerFadeIn 0.4s ease;';
    el.innerHTML = `
      <div class="ticker-avatar">👤</div>
      <div class="ticker-info">
        <span class="ticker-user">${drop.user}</span>
        <span class="ticker-gun">${drop.gun}</span>
        <span class="ticker-skin-name rarity-${drop.rarity}" style="color:${rarityColors[drop.rarity]}">${drop.skin}</span>
      </div>
    `;
    // Append to end of first half (seamless loop)
    const midpoint = Math.floor(track.children.length / 2);
    track.insertBefore(el, track.children[midpoint]);
  }

  const fadeInStyle = document.createElement('style');
  fadeInStyle.textContent = '@keyframes tickerFadeIn { from { opacity:0; transform:scaleY(0.5); } to { opacity:1; transform:scaleY(1); } }';
  document.head.appendChild(fadeInStyle);

  // Add a fake drop every 8-15 seconds
  setInterval(addFakeDrop, 8000 + Math.random() * 7000);
})();

// ══════════════════════════════════════════════
// FLASH HELPER
// ══════════════════════════════════════════════
window.triggerFlash = function() {
  const o = document.getElementById('flash-overlay');
  if (!o) return;
  o.style.display = 'block';
  o.style.animation = 'caseOpenFlash 1.2s ease forwards';
  setTimeout(() => { o.style.display='none'; o.style.animation='none'; }, 1300);
};

// ══════════════════════════════════════════════
// BALANCE BUTTON RIPPLE
// ══════════════════════════════════════════════
const balBtn = document.getElementById('balance-btn');
if (balBtn) {
  balBtn.addEventListener('click', function(e) {
    const ripple = document.createElement('span');
    ripple.style.cssText = `
      position:absolute; border-radius:50%; background:rgba(245,197,66,0.3);
      width:10px; height:10px;
      left:${e.offsetX-5}px; top:${e.offsetY-5}px;
      transform:scale(0); animation:ripple 0.4s ease-out forwards;
      pointer-events:none;
    `;
    this.style.position = 'relative'; this.style.overflow = 'hidden';
    this.appendChild(ripple);
    setTimeout(() => ripple.remove(), 500);
  });
}
const rippleStyle = document.createElement('style');
rippleStyle.textContent = '@keyframes ripple { to { transform:scale(20); opacity:0; } }';
document.head.appendChild(rippleStyle);

// ══════════════════════════════════════════════
// KEYBOARD SHORTCUTS
// ══════════════════════════════════════════════
document.addEventListener('keydown', function(e) {
  // Ctrl+/ → show shortcuts hint
  if (e.ctrlKey && e.key === '/') {
    showToast('Горячие клавиши: ESC=закрыть модал, Ctrl+/=помощь', 'success', 5000);
  }
});

console.log('%c⚡ DropStorm loaded', 'color:#f5c542; font-weight:900; font-size:18px;');
