// ============================================
// ES Lab Exam Prep — Main Application JS
// University of Siegen
// ============================================

// ---- Navigation ----
function toggleNav() {
  document.querySelector('.nav-links').classList.toggle('open');
}

// ---- Tabs ----
function initTabs() {
  document.querySelectorAll('.tab-bar').forEach(bar => {
    bar.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tabId = btn.dataset.tab;
        const container = bar.closest('.tabs');
        container.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        container.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        const pane = container.querySelector('#' + tabId);
        if (pane) pane.classList.add('active');
      });
    });
  });
}

// ---- Accordions ----
function initAccordions() {
  document.querySelectorAll('.acc-header').forEach(h => {
    h.addEventListener('click', () => {
      h.classList.toggle('open');
      const body = h.nextElementSibling;
      body.classList.toggle('open');
    });
  });
}

// ---- Self-assessment checkboxes ----
function initSelfAssess(pageKey) {
  document.querySelectorAll('.self-check').forEach((check, idx) => {
    const key = `sa_${pageKey}_${idx}`;
    if (localStorage.getItem(key)) check.classList.add('checked');
    check.textContent = check.classList.contains('checked') ? '✓' : '';
    check.addEventListener('click', () => {
      check.classList.toggle('checked');
      check.textContent = check.classList.contains('checked') ? '✓' : '';
      localStorage.setItem(key, check.classList.contains('checked') ? '1' : '');
    });
  });
}

// ---- Quiz Engine ----
class QuizEngine {
  constructor(questions, containerId, storageKey, options = {}) {
    this.questions = this.shuffle(questions);
    this.container = document.getElementById(containerId);
    this.storageKey = storageKey;
    this.examMode = options.examMode || false;
    this.score = 0;
    this.answered = 0;
    this.revealed = {};
    this.userAnswers = {};
    this.render();
  }

  shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  render() {
    if (!this.container) return;
    this.container.innerHTML = '';

    // Header
    const header = document.createElement('div');
    header.className = 'quiz-header';
    header.innerHTML = `
      <div>
        <div class="quiz-score-display" id="${this.storageKey}_score">Score: 0 / ${this.questions.length}</div>
        <div class="quiz-progress" id="${this.storageKey}_progress">0 answered</div>
      </div>
      <div class="quiz-controls">
        ${!this.examMode ? `<button class="btn btn-outline btn-sm" onclick="quizEngines['${this.storageKey}'].revealAll()">Reveal All</button>` : ''}
        <button class="btn btn-outline btn-sm" onclick="quizEngines['${this.storageKey}'].reset()">Reset</button>
      </div>
    `;
    this.container.appendChild(header);

    // Questions
    this.questions.forEach((q, idx) => {
      const card = this.renderQuestion(q, idx);
      this.container.appendChild(card);
    });
  }

  renderQuestion(q, idx) {
    const card = document.createElement('div');
    card.className = 'question-card';
    card.id = `qcard_${this.storageKey}_${idx}`;

    const diffClass = { easy: 'diff-easy', medium: 'diff-medium', hard: 'diff-hard' }[q.difficulty] || 'diff-medium';

    let contentHtml = `
      <div class="q-header">
        <span class="q-number">Q${idx + 1} of ${this.questions.length}</span>
        <span class="q-difficulty ${diffClass}">${q.difficulty || 'medium'}</span>
      </div>
      <div class="q-text">${q.question}</div>
    `;

    if (q.code) {
      contentHtml += `<div class="q-code"><pre class="code-block"><code>${escapeHtml(q.code)}</code></pre></div>`;
    }

    if (q.type === 'mcq' && q.options) {
      contentHtml += `<div class="q-options" id="opts_${this.storageKey}_${idx}">`;
      q.options.forEach((opt, oi) => {
        contentHtml += `<div class="q-option" data-idx="${oi}" onclick="quizEngines['${this.storageKey}'].selectOption(${idx}, ${oi})">${opt}</div>`;
      });
      contentHtml += `</div>`;
    } else if (q.type === 'code-fill' || q.type === 'short') {
      contentHtml += `<textarea class="q-input" id="input_${this.storageKey}_${idx}" placeholder="Write your answer here..."></textarea>`;
    }

    contentHtml += `
      <div class="q-actions">
        ${!this.examMode ? `<button class="btn btn-outline btn-sm" onclick="quizEngines['${this.storageKey}'].revealOne(${idx})">Reveal Answer</button>` : ''}
        ${(q.type === 'code-fill' || q.type === 'short') ? `<button class="btn btn-primary btn-sm" onclick="quizEngines['${this.storageKey}'].checkOpen(${idx})">Check</button>` : ''}
      </div>
      <div class="q-answer" id="ans_${this.storageKey}_${idx}">
        <h4>✓ Answer</h4>
        <div>${q.answer}</div>
        ${q.explanation ? `<div class="mt1" style="color:var(--text-muted);font-size:0.88rem">${q.explanation}</div>` : ''}
        ${q.concept ? `<div class="mt1 small text-muted"><strong>Concept:</strong> ${q.concept}</div>` : ''}
        <div class="source"><strong>Source:</strong> ${q.source || 'Lab submission'}</div>
      </div>
    `;

    card.innerHTML = contentHtml;
    return card;
  }

  selectOption(qIdx, optIdx) {
    if (this.revealed[qIdx]) return;
    const q = this.questions[qIdx];
    const optsContainer = document.getElementById(`opts_${this.storageKey}_${qIdx}`);
    if (!optsContainer) return;
    optsContainer.querySelectorAll('.q-option').forEach(o => o.classList.remove('selected'));
    optsContainer.querySelectorAll('.q-option')[optIdx].classList.add('selected');
    this.userAnswers[qIdx] = optIdx;
    // In exam mode, wait for submit; otherwise allow reveal
    if (!this.examMode) {
      this.revealOne(qIdx, optIdx);
    }
  }

  revealOne(qIdx, selectedOpt) {
    if (this.revealed[qIdx]) return;
    this.revealed[qIdx] = true;
    this.answered++;

    const q = this.questions[qIdx];
    const ansDiv = document.getElementById(`ans_${this.storageKey}_${qIdx}`);
    const card = document.getElementById(`qcard_${this.storageKey}_${qIdx}`);
    if (ansDiv) ansDiv.classList.add('visible');

    if (q.type === 'mcq' && q.options) {
      const optsContainer = document.getElementById(`opts_${this.storageKey}_${qIdx}`);
      if (optsContainer) {
        optsContainer.querySelectorAll('.q-option').forEach((o, i) => {
          if (i === q.correctIndex) o.classList.add('reveal-correct');
        });
        if (selectedOpt !== undefined && selectedOpt !== q.correctIndex) {
          optsContainer.querySelectorAll('.q-option')[selectedOpt]?.classList.add('wrong');
          card?.classList.add('wrong');
        } else if (selectedOpt === q.correctIndex) {
          this.score++;
          card?.classList.add('correct');
        }
      }
    }

    this.updateScore();
  }

  checkOpen(qIdx) {
    this.revealOne(qIdx);
    this.score++;
    this.updateScore();
  }

  revealAll() {
    this.questions.forEach((q, idx) => {
      if (!this.revealed[idx]) this.revealOne(idx);
    });
  }

  updateScore() {
    const scoreEl = document.getElementById(`${this.storageKey}_score`);
    const progEl = document.getElementById(`${this.storageKey}_progress`);
    if (scoreEl) scoreEl.textContent = `Score: ${this.score} / ${this.questions.length}`;
    if (progEl) progEl.textContent = `${this.answered} answered`;
    localStorage.setItem(this.storageKey, JSON.stringify({ score: this.score, total: this.questions.length }));
  }

  reset() {
    this.score = 0;
    this.answered = 0;
    this.revealed = {};
    this.userAnswers = {};
    this.questions = this.shuffle(this.questions);
    this.render();
  }
}

// Global quiz engines registry
window.quizEngines = {};

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// ---- Flashcard Engine ----
class FlashcardEngine {
  constructor(cards, containerId) {
    this.cards = this.shuffle(cards);
    this.idx = 0;
    this.container = document.getElementById(containerId);
    this.render();
  }

  shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  render() {
    if (!this.container) return;
    const card = this.cards[this.idx];
    this.container.innerHTML = `
      <div class="flashcard" id="flashcard_main" onclick="window.fcEngine.flip()">
        <div class="fc-tag ${card.type || ''}">${card.tag || ''}</div>
        <div class="front">${card.front}</div>
        <div class="back">${card.back}</div>
        <div style="margin-top:1rem;color:var(--text-dim);font-size:0.8rem">Click to flip</div>
      </div>
      <div class="flashcard-controls">
        <button class="btn btn-outline btn-sm" onclick="window.fcEngine.prev()">← Prev</button>
        <span class="fc-progress">${this.idx + 1} / ${this.cards.length}</span>
        <button class="btn btn-outline btn-sm" onclick="window.fcEngine.next()">Next →</button>
      </div>
      <div style="text-align:center;margin-top:1rem;display:flex;gap:0.75rem;justify-content:center">
        <button class="btn btn-outline btn-sm" onclick="window.fcEngine.shuffle()">Shuffle</button>
      </div>
    `;
    window.fcEngine = this;
  }

  flip() {
    document.getElementById('flashcard_main')?.classList.toggle('flipped');
  }

  next() { this.idx = (this.idx + 1) % this.cards.length; this.render(); }
  prev() { this.idx = (this.idx - 1 + this.cards.length) % this.cards.length; this.render(); }
  shuffle() { this.cards = this.shuffle(this.cards); this.idx = 0; this.render(); }
}

// ---- Init ----
document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  initAccordions();
});
