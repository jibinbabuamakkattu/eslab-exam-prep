// ============================================
// ES Lab Exam Prep — Main Application JS
// University of Siegen
// ============================================

// ---- Navigation ----
function toggleNav() {
  const nav = document.querySelector('.nav-links');
  if (nav) nav.classList.toggle('open');
}

// Close mobile menu when clicking outside
document.addEventListener('click', (e) => {
  const nav = document.querySelector('.nav-links');
  const btn = document.querySelector('.hamburger');
  if (nav && nav.classList.contains('open') && !nav.contains(e.target) && !btn.contains(e.target)) {
    nav.classList.remove('open');
  }
});

// ---- Tabs ----
function initTabs() {
  document.querySelectorAll('.tab-bar').forEach(bar => {
    bar.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tabId = btn.dataset.tab;
        const container = bar.closest('.tabs');
        if (!container) return;
        container.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        container.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        const pane = container.querySelector('#' + tabId);
        if (pane) pane.classList.add('active');
        // Scroll the tab button into view on mobile
        btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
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
      if (body) body.classList.toggle('open');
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

// ---- Syntax Highlighter for Code & Answers ----
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function highlightSyntax(code) {
  if (!code) return '';
  let esc = escapeHtml(code);

  // Preserve strings
  const stringMap = [];
  esc = esc.replace(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g, (match) => {
    const placeholder = `___STR_${stringMap.length}___`;
    stringMap.push(`<span class="str">${match}</span>`);
    return placeholder;
  });

  // Preserve comments
  const commentMap = [];
  esc = esc.replace(/(\/\/[^\n]*|#[^\n]*)/g, (match) => {
    const placeholder = `___CMT_${commentMap.length}___`;
    commentMap.push(`<span class="cmt">${match}</span>`);
    return placeholder;
  });

  // Keywords
  const kwRegex = /\b(void|int|double|float|bool|uint8_t|size_t|const|return|if|else|while|for|in|def|class|struct|import|as|this|true|false|nullptr|continue|break|delete|default|public|private|protected|virtual)\b/g;
  esc = esc.replace(kwRegex, '<span class="kw">$1</span>');

  // Types, Classes, Functions & Stdlib
  const typeRegex = /\b(Simulator|PIDController|Controller|SimParams|Cart|FanService|ControlService|FanService1|ControlService1|Fan|PicoSerial|SocketQueueReceiveContext|SocketQueueSendContext|com_socket_queue|com_socket_zmq|Logger|std|vector|array|pair|chrono|string|json|DiGraph|max|min|len|sorted|range|rand|floor|abs|contains|is_null|second|first|output|update_params|reset|setClamp|run_simulator|run|receiveError|sendPWM|receivePWM|sendAngle|readFlapAngle|writeFanPWM|build_graph|get_ldf_sequence|get_compute_nodes|ldf_single_node|edf_single_node|ll_multinode_no_delay|ldf_multinode_no_delay|edf_multinode_no_delay|successors|predecessors|in_degree|out_degree|nodes|add_node|add_edge|remove_node|report_input_to_server|report_output_to_server)\b/g;
  esc = esc.replace(typeRegex, '<span class="fn">$1</span>');

  // Numbers
  esc = esc.replace(/\b(\d+(?:\.\d+)?(?:e\d+)?)\b/g, '<span class="num">$1</span>');

  // Restore comments and strings
  stringMap.forEach((s, i) => {
    esc = esc.replace(`___STR_${i}___`, s);
  });
  commentMap.forEach((c, i) => {
    esc = esc.replace(`___CMT_${i}___`, c);
  });

  return esc;
}

// Format answer block cleanly
function formatAnswerBlock(q) {
  const isCodeAnswer = q.type === 'code-fill' || 
                       (q.code && q.code.length > 0) || 
                       (typeof q.answer === 'string' && (
                         q.answer.includes('\n') || 
                         q.answer.includes(';') || 
                         q.answer.includes('def ') || 
                         q.answer.includes('return ') || 
                         q.answer.includes('for ') ||
                         q.answer.includes('while ') ||
                         q.answer.includes('int ') || 
                         q.answer.includes('double ') || 
                         q.answer.includes('void ') ||
                         q.answer.includes('{') || 
                         q.answer.includes('=')
                       ));

  if (isCodeAnswer && q.type !== 'mcq') {
    return `
      <div class="answer-code-card">
        <div class="answer-code-header">
          <span class="answer-header-badge">💻 Solution Code</span>
          <span class="answer-header-sub">Complete Implementation</span>
        </div>
        <pre class="code-block answer-code-block"><code>${highlightSyntax(q.answer)}</code></pre>
      </div>
    `;
  } else {
    return `<div class="answer-text-content">${q.answer}</div>`;
  }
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
      <div class="quiz-header-info">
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
      contentHtml += `<div class="q-code"><pre class="code-block"><code>${highlightSyntax(q.code)}</code></pre></div>`;
    }

    if (q.type === 'mcq' && q.options) {
      contentHtml += `<div class="q-options" id="opts_${this.storageKey}_${idx}">`;
      q.options.forEach((opt, oi) => {
        contentHtml += `<div class="q-option" data-idx="${oi}" onclick="quizEngines['${this.storageKey}'].selectOption(${idx}, ${oi})">${opt}</div>`;
      });
      contentHtml += `</div>`;
    } else if (q.type === 'code-fill' || q.type === 'short') {
      contentHtml += `<textarea class="q-input" id="input_${this.storageKey}_${idx}" placeholder="Write your answer / code here..."></textarea>`;
    }

    contentHtml += `
      <div class="q-actions">
        ${!this.examMode ? `<button class="btn btn-outline btn-sm" onclick="quizEngines['${this.storageKey}'].revealOne(${idx})">Reveal Answer</button>` : ''}
        ${(q.type === 'code-fill' || q.type === 'short') ? `<button class="btn btn-primary btn-sm" onclick="quizEngines['${this.storageKey}'].checkOpen(${idx})">Check</button>` : ''}
      </div>
      <div class="q-answer" id="ans_${this.storageKey}_${idx}">
        <h4>✓ Official Answer &amp; Solution</h4>
        ${formatAnswerBlock(q)}
        ${q.explanation ? `<div class="mt1 explanation-box" style="color:var(--text-muted);font-size:0.9rem"><strong style="color:var(--accent)">Explanation:</strong> ${q.explanation}</div>` : ''}
        ${q.concept ? `<div class="mt1 small text-muted"><strong>Key Concept:</strong> <span style="color:#fbbf24">${q.concept}</span></div>` : ''}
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
        <div class="back">${card.back.replace(/\n/g, '<br>')}</div>
        <div style="margin-top:1.5rem;color:var(--text-dim);font-size:0.82rem;letter-spacing:0.5px">👆 TAP / CLICK TO FLIP</div>
      </div>
      <div class="flashcard-controls">
        <button class="btn btn-outline btn-sm" onclick="window.fcEngine.prev()">← Prev</button>
        <span class="fc-progress">${this.idx + 1} / ${this.cards.length}</span>
        <button class="btn btn-outline btn-sm" onclick="window.fcEngine.next()">Next →</button>
      </div>
      <div style="text-align:center;margin-top:1rem;display:flex;gap:0.75rem;justify-content:center">
        <button class="btn btn-outline btn-sm" onclick="window.fcEngine.shuffle()">🔀 Shuffle</button>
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
