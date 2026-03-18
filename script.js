/* ═══════════════════════════════════════════════
   STUDYLOCK — BRAIN ENGINE
   All interactivity, timer, charts, session logic
═══════════════════════════════════════════════ */

'use strict';

// ── STATE ──────────────────────────────────────────
const State = {
  currentScreen: 'login',
  currentPanel: 'dashboard',
  session: {
    active: false,
    paused: false,
    topic: '',
    subject: '',
    mode: 'deep',
    durationMin: 25,
    totalSeconds: 0,
    remainingSeconds: 0,
    startTime: null,
    distractions: 0,
    focusScore: 100,
  },
  theme: 'dark',
  accent: 'purple',
  timerInterval: null,
  quoteInterval: null,
  reminderInterval: null,
  distCountdown: null,
};

// ── QUOTES ─────────────────────────────────────────
const QUOTES = [
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Deep work is the ability to focus without distraction on a cognitively demanding task.", author: "Cal Newport" },
  { text: "It's not that I'm so smart, it's just that I stay with problems longer.", author: "Albert Einstein" },
  { text: "The successful warrior is the average person with laser-like focus.", author: "Bruce Lee" },
  { text: "Concentration is the root of all the higher abilities in man.", author: "Bruce Lee" },
  { text: "Your future is created by what you do today, not tomorrow.", author: "Robert Kiyosaki" },
  { text: "Study hard what interests you the most in the most undisciplined, irreverent manner possible.", author: "Richard Feynman" },
  { text: "The mind is not a vessel to be filled, but a fire to be kindled.", author: "Plutarch" },
  { text: "An investment in knowledge pays the best interest.", author: "Benjamin Franklin" },
  { text: "You don't need more time; you need to decide.", author: "Seth Godin" },
];

const REMINDERS = [
  "Stay locked in. You're doing great! 💪",
  "Every minute counts. Keep pushing! ⚡",
  "Distractions are temporary. Knowledge is forever. 📚",
  "You're building a better version of yourself. 🧠",
  "Focus is a superpower. Use it wisely. 🎯",
  "The comeback is always stronger than the setback. 🔥",
  "One page, one problem, one step at a time. 🚶",
];

// ── MAIN APP OBJECT ─────────────────────────────────
const App = {

  // ── INIT ──────────────────────────────────────────
  init() {
    this.injectSVGDefs();
    this.initLoader();
    this.initClock();
    this.initTabs();
    this.initPills();
    this.initModeButtons();
    this.initBlockTags();
    this.initPeriodToggle();
  },

  injectSVGDefs() {
    // Inject gradient defs into document for SVG use
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.style.cssText = 'position:absolute;width:0;height:0;';
    svg.innerHTML = `
      <defs>
        <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#a855f7"/>
          <stop offset="100%" stop-color="#22d3ee"/>
        </linearGradient>
        <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#a855f7"/>
          <stop offset="100%" stop-color="#22d3ee"/>
        </linearGradient>
      </defs>`;
    document.body.prepend(svg);
  },

  initLoader() {
    setTimeout(() => {
      const loader = document.getElementById('loader');
      loader.classList.add('fade-out');
      setTimeout(() => loader.remove(), 600);
    }, 2600);
  },

  // ── CLOCK ──────────────────────────────────────────
  initClock() {
    const tick = () => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const ss = String(now.getSeconds()).padStart(2, '0');
      const el = document.getElementById('live-clock');
      if (el) el.textContent = `${hh}:${mm}:${ss}`;

      const dateEl = document.getElementById('live-date');
      if (dateEl) {
        dateEl.textContent = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
      }
    };
    tick();
    setInterval(tick, 1000);
  },

  // ── NAVIGATION ────────────────────────────────────
  goTo(screen) {
    if (screen === 'intent') {
      document.getElementById('screen-login').classList.remove('active');
      document.getElementById('app-shell').classList.remove('hidden');
      this.initCharts();
      this.toast('👋 Welcome back! Declare your intent to begin.', 'success');
    }
  },

  nav(panel) {
    State.currentPanel = panel;
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.getElementById(`panel-${panel}`).classList.add('active');
    document.querySelector(`[data-screen="${panel}"]`).classList.add('active');
    // Close sidebar on mobile
    if (window.innerWidth <= 900) this.closeSidebar();
  },

  toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
  },
  closeSidebar() {
    document.getElementById('sidebar').classList.remove('open');
  },

  // ── THEME ──────────────────────────────────────────
  toggleTheme() {
    const themes = ['dark', 'light', 'neon'];
    const curr = document.documentElement.getAttribute('data-theme');
    const next = themes[(themes.indexOf(curr) + 1) % themes.length];
    this.setTheme(next);
  },

  setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    State.theme = theme;
    document.querySelectorAll('.theme-chip').forEach(c => {
      c.classList.toggle('active', c.dataset.theme === theme);
    });
    this.toast(`🎨 Theme: ${theme.charAt(0).toUpperCase() + theme.slice(1)}`, 'success');
  },

  setAccent(accent) {
    const map = { purple: '#a855f7', cyan: '#22d3ee', green: '#22d3a5', amber: '#fbbf24', red: '#ef4444' };
    const glow = { purple: 'rgba(168,85,247,0.35)', cyan: 'rgba(34,211,238,0.35)', green: 'rgba(34,211,165,0.35)', amber: 'rgba(251,191,36,0.35)', red: 'rgba(239,68,68,0.35)' };
    document.documentElement.style.setProperty('--accent', map[accent]);
    document.documentElement.style.setProperty('--accent-glow', glow[accent]);
    document.querySelectorAll('.color-dot').forEach(d => d.classList.toggle('active', d.dataset.color === accent));
    this.toast(`✨ Accent: ${accent}`, 'success');
  },

  // ── TABS ───────────────────────────────────────────
  initTabs() {
    document.querySelectorAll('.auth-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById('login-form').classList.toggle('hidden', tab.dataset.tab !== 'login');
        document.getElementById('signup-form').classList.toggle('hidden', tab.dataset.tab !== 'signup');
      });
    });
  },

  // ── PILLS ──────────────────────────────────────────
  initPills() {
    document.querySelectorAll('.pill[data-min]').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('.pill[data-min]').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        State.session.durationMin = parseInt(pill.dataset.min);
        document.getElementById('custom-min').value = '';
      });
    });
    document.getElementById('custom-min').addEventListener('input', e => {
      if (e.target.value) {
        document.querySelectorAll('.pill[data-min]').forEach(p => p.classList.remove('active'));
        State.session.durationMin = parseInt(e.target.value) || 25;
      }
    });
  },

  // ── MODE BUTTONS ──────────────────────────────────
  initModeButtons() {
    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        State.session.mode = btn.dataset.mode;
      });
    });
  },

  // ── BLOCK TAGS ────────────────────────────────────
  initBlockTags() {
    document.querySelectorAll('.btag').forEach(tag => {
      tag.addEventListener('click', () => tag.classList.toggle('active'));
    });
  },

  // ── SESSION START ────────────────────────────────
  startSession() {
    const topic = document.getElementById('study-topic').value.trim();
    const subject = document.getElementById('study-subject').value;
    if (!topic) { this.toast('📝 Please enter what you are studying!', 'warning'); return; }
    if (!subject) { this.toast('📚 Please select a subject!', 'warning'); return; }

    State.session.active = true;
    State.session.paused = false;
    State.session.topic = topic;
    State.session.subject = subject;
    State.session.totalSeconds = State.session.durationMin * 60;
    State.session.remainingSeconds = State.session.totalSeconds;
    State.session.startTime = new Date();
    State.session.distractions = 0;
    State.session.focusScore = 100;

    // Show session view
    document.getElementById('intent-view').style.display = 'none';
    const sv = document.getElementById('session-view');
    sv.style.display = 'block';
    sv.style.animation = 'fadeIn 0.5s ease';

    // Populate session info
    const shortSubject = subject.split(' ').map(w => w[0]).join('').slice(0, 4).toUpperCase();
    document.getElementById('session-subject-badge').textContent = shortSubject;
    document.getElementById('si-topic').textContent = topic;
    document.getElementById('si-mode').textContent = State.session.mode === 'deep' ? '🔐 Deep Mode' : '🌊 Flow Mode';
    document.getElementById('si-started').textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    document.getElementById('si-distractions').textContent = '0';

    // Sidebar mini
    document.getElementById('session-mini').style.display = 'block';
    document.getElementById('mini-subject').textContent = shortSubject + ' · ' + State.session.durationMin + 'min';

    this.tickTimer();
    State.timerInterval = setInterval(() => this.tickTimer(), 1000);

    // Quotes rotation
    this.rotateQuote();
    State.quoteInterval = setInterval(() => this.rotateQuote(), 18000);

    // Reminders
    State.reminderInterval = setInterval(() => this.showReminder(), 5 * 60 * 1000);

    // Simulate distraction after some time (demo)
    setTimeout(() => {
      if (State.session.active && State.session.mode === 'deep') {
        this.triggerDistraction();
      }
    }, 45000);

    this.toast(`🔐 Session started! ${State.session.durationMin} min of ${subject}. Go!`, 'success');
  },

  // ── TIMER ─────────────────────────────────────────
  tickTimer() {
    if (State.session.paused) return;
    if (State.session.remainingSeconds <= 0) {
      this.endSession(true);
      return;
    }
    State.session.remainingSeconds--;

    const r = State.session.remainingSeconds;
    const m = String(Math.floor(r / 60)).padStart(2, '0');
    const s = String(r % 60).padStart(2, '0');
    const display = `${m}:${s}`;

    document.getElementById('timer-display').textContent = display;
    document.getElementById('mini-timer').textContent = display;

    // Update ring
    const total = State.session.totalSeconds;
    const ratio = r / total;
    const circ = 2 * Math.PI * 96;
    const offset = circ * (1 - ratio);
    const ring = document.getElementById('ring-fill');
    if (ring) ring.style.strokeDashoffset = offset;

    // Color warning
    if (r <= 60) {
      document.getElementById('timer-status').textContent = 'WRAPPING UP';
    } else if (r <= total * 0.25) {
      document.getElementById('timer-status').textContent = 'ALMOST DONE';
    }

    // Decay focus score slightly over time
    const elapsedRatio = 1 - ratio;
    State.session.focusScore = Math.max(0, Math.round(100 - (elapsedRatio * 15) - (State.session.distractions * 8)));
    const scoreEl = document.getElementById('live-focus-score');
    const fillEl = document.getElementById('ls-fill');
    if (scoreEl) scoreEl.textContent = State.session.focusScore;
    if (fillEl) fillEl.style.width = State.session.focusScore + '%';
  },

  togglePause() {
    State.session.paused = !State.session.paused;
    const btn = document.getElementById('btn-pause');
    if (btn) btn.textContent = State.session.paused ? '▶' : '⏸';
    document.getElementById('timer-status').textContent = State.session.paused ? 'PAUSED' : 'FOCUSING';
    this.toast(State.session.paused ? '⏸ Session paused' : '▶ Session resumed', 'success');
  },

  addTime(minutes) {
    State.session.remainingSeconds += minutes * 60;
    State.session.totalSeconds += minutes * 60;
    this.toast(`+${minutes} min added!`, 'success');
  },

  endSession(completed = false) {
    if (!State.session.active) return;
    clearInterval(State.timerInterval);
    clearInterval(State.quoteInterval);
    clearInterval(State.reminderInterval);
    State.session.active = false;

    const elapsed = State.session.totalSeconds - State.session.remainingSeconds;
    const completion = Math.min(100, Math.round((elapsed / State.session.totalSeconds) * 100));
    const score = completed ? State.session.focusScore : Math.round(State.session.focusScore * (completion / 100));

    // Hide session view, show intent view
    document.getElementById('session-view').style.display = 'none';
    document.getElementById('intent-view').style.display = 'block';
    document.getElementById('session-mini').style.display = 'none';
    document.getElementById('timer-display').textContent = String(State.session.durationMin).padStart(2, '0') + ':00';
    document.getElementById('ring-fill').style.strokeDashoffset = 0;
    document.getElementById('timer-status').textContent = 'FOCUSING';

    // Show score in insights panel
    this.showScore(score, elapsed, completion);
    this.nav('insights');
    this.toast(completed ? '🎉 Session complete! Check your score.' : '⏹ Session ended early.', completed ? 'success' : 'warning');
  },

  showScore(score, elapsedSeconds, completion) {
    const el = document.getElementById('score-result');
    el.classList.remove('hidden');

    document.getElementById('score-num').textContent = score;

    let label = score >= 85 ? '🌟 Excellent Focus!' : score >= 65 ? '👍 Good Work!' : '💪 Needs Improvement';
    document.getElementById('score-label').textContent = label;

    const m = Math.floor(elapsedSeconds / 60);
    const s = String(elapsedSeconds % 60).padStart(2, '0');
    document.getElementById('sb-time').textContent = `${m}m ${s}s`;
    document.getElementById('sb-dist').textContent = State.session.distractions;
    document.getElementById('sb-comp').textContent = completion + '%';

    // Animate ring
    const circ = 2 * Math.PI * 78;
    const fill = document.getElementById('sr-fill');
    if (fill) {
      fill.style.strokeDashoffset = circ;
      setTimeout(() => {
        fill.style.strokeDashoffset = circ * (1 - score / 100);
      }, 200);
    }
  },

  dismissScore() {
    document.getElementById('score-result').classList.add('hidden');
    this.nav('dashboard');
  },

  // ── QUOTES ─────────────────────────────────────────
  rotateQuote() {
    const q = QUOTES[Math.floor(Math.random() * QUOTES.length)];
    const textEl = document.getElementById('quote-text');
    const authEl = document.getElementById('quote-author');
    const card = document.getElementById('quote-card');
    if (!textEl || !card) return;

    card.style.opacity = '0';
    card.style.transform = 'translateY(8px)';
    setTimeout(() => {
      textEl.textContent = q.text;
      authEl.textContent = '— ' + q.author;
      card.style.transition = 'opacity 0.5s, transform 0.5s';
      card.style.opacity = '1';
      card.style.transform = 'translateY(0)';
    }, 300);
  },

  showReminder() {
    const el = document.getElementById('reminder-text');
    if (el) el.textContent = REMINDERS[Math.floor(Math.random() * REMINDERS.length)];
  },

  // ── DISTRACTION ────────────────────────────────────
  triggerDistraction() {
    State.session.distractions++;
    document.getElementById('si-distractions').textContent = State.session.distractions;
    const goalEl = document.getElementById('dist-goal-label');
    if (goalEl) goalEl.textContent = `${State.session.subject} — ${State.session.topic}`;

    document.getElementById('distraction-overlay').classList.remove('hidden');
    let count = 10;
    document.getElementById('dist-countdown').textContent = count;
    State.distCountdown = setInterval(() => {
      count--;
      const el = document.getElementById('dist-countdown');
      if (el) el.textContent = count;
      if (count <= 0) {
        this.closeDistraction();
      }
    }, 1000);
  },

  closeDistraction() {
    clearInterval(State.distCountdown);
    document.getElementById('distraction-overlay').classList.add('hidden');
    this.toast('✅ Good call! Back to focused work.', 'success');
  },

  exitAnyway() {
    clearInterval(State.distCountdown);
    document.getElementById('distraction-overlay').classList.add('hidden');
    this.emergencyExit();
  },

  // ── EMERGENCY EXIT ────────────────────────────────
  emergencyExit() {
    if (!State.session.active) return;
    document.getElementById('exit-modal').classList.remove('hidden');
  },

  cancelExit() {
    document.getElementById('exit-modal').classList.add('hidden');
  },

  confirmExit() {
    document.getElementById('exit-modal').classList.add('hidden');
    this.endSession(false);
  },

  // ── CHARTS ─────────────────────────────────────────
  initCharts() {
    // Only run once
    if (this._chartsInited) return;
    this._chartsInited = true;
    setTimeout(() => {
      this.buildHoursChart();
      this.buildFocusChart();
      this.buildDistChart();
      this.buildSubjectChart();
    }, 300);
  },

  chartDefaults() {
    const isDark = State.theme !== 'light';
    return {
      textColor: isDark ? '#94a3b8' : '#4b5563',
      gridColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)',
    };
  },

  buildHoursChart() {
    const ctx = document.getElementById('chart-hours');
    if (!ctx) return;
    const { textColor, gridColor } = this.chartDefaults();
    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: 'Study Hours',
          data: [2.5, 3.2, 1.8, 4.1, 3.7, 5.2, 2.4],
          backgroundColor: 'rgba(168,85,247,0.5)',
          borderColor: '#a855f7',
          borderWidth: 2,
          borderRadius: 8,
          borderSkipped: false,
        }, {
          label: 'Goal',
          data: [3, 3, 3, 3, 3, 3, 3],
          type: 'line',
          borderColor: 'rgba(34,211,238,0.6)',
          borderDash: [6, 4],
          pointRadius: 0,
          borderWidth: 2,
          fill: false,
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { labels: { color: textColor, font: { family: 'Syne' } } } },
        scales: {
          x: { ticks: { color: textColor }, grid: { color: gridColor } },
          y: { ticks: { color: textColor }, grid: { color: gridColor }, beginAtZero: true },
        }
      }
    });
  },

  buildFocusChart() {
    const ctx = document.getElementById('chart-focus');
    if (!ctx) return;
    const { textColor, gridColor } = this.chartDefaults();
    new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: 'Focus Score',
          data: [72, 85, 68, 91, 79, 88, 83],
          borderColor: '#22d3ee',
          backgroundColor: 'rgba(34,211,238,0.1)',
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#22d3ee',
          pointRadius: 5,
          pointHoverRadius: 8,
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { labels: { color: textColor, font: { family: 'Syne' } } } },
        scales: {
          x: { ticks: { color: textColor }, grid: { color: gridColor } },
          y: { ticks: { color: textColor }, grid: { color: gridColor }, min: 0, max: 100 },
        }
      }
    });
  },

  buildDistChart() {
    const ctx = document.getElementById('chart-dist');
    if (!ctx) return;
    const { textColor, gridColor } = this.chartDefaults();
    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: 'Blocked Attempts',
          data: [5, 2, 8, 1, 4, 3, 6],
          backgroundColor: 'rgba(248,113,113,0.5)',
          borderColor: '#f87171',
          borderWidth: 2,
          borderRadius: 6,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { labels: { color: textColor, font: { family: 'Syne' } } } },
        scales: {
          x: { ticks: { color: textColor }, grid: { color: gridColor } },
          y: { ticks: { color: textColor }, grid: { color: gridColor }, beginAtZero: true },
        }
      }
    });
  },

  buildSubjectChart() {
    const ctx = document.getElementById('chart-subject');
    if (!ctx) return;
    const { textColor } = this.chartDefaults();
    new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['DSA', 'Math', 'OS', 'ML', 'Other'],
        datasets: [{
          data: [38, 22, 18, 15, 7],
          backgroundColor: [
            'rgba(168,85,247,0.8)',
            'rgba(34,211,238,0.8)',
            'rgba(34,211,165,0.8)',
            'rgba(251,191,36,0.8)',
            'rgba(248,113,113,0.8)',
          ],
          borderColor: 'transparent',
          hoverOffset: 8,
        }]
      },
      options: {
        responsive: true,
        cutout: '65%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: textColor, font: { family: 'Syne' }, padding: 16 }
          }
        }
      }
    });
  },

  // ── PERIOD TOGGLE ─────────────────────────────────
  initPeriodToggle() {
    document.querySelectorAll('.period-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.period-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.toast(`Showing ${btn.dataset.period} data`, 'success');
      });
    });
  },

  // ── TOAST ──────────────────────────────────────────
  toast(msg, type = 'success') {
    const icons = { success: '✅', warning: '⚠️', error: '❌' };
    const container = document.getElementById('toast-container');
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.innerHTML = `<span>${icons[type]}</span><span>${msg}</span>`;
    container.appendChild(t);
    setTimeout(() => {
      t.classList.add('fade-out');
      setTimeout(() => t.remove(), 300);
    }, 3500);
  },
};

// ── BOOT ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => App.init());
