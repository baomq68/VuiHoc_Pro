// ============================================================
// VuiHoc Pro — Student Quiz Page (Core Quiz Experience)
// ============================================================

const StudentQuiz = {
  questions: [],
  currentIndex: 0,
  correctCount: 0,
  wrongCount: 0,
  answered: false,
  startTime: null,
  subjectId: null,
  examPeriodId: null,
  subjectName: '',
  examPeriodName: '',
  showHint: false,

  matchedPairs: [],
  
  // For true/false cluster
  tfSelections: [],

  async render(params) {
    this.subjectId = params.subjectId;
    this.examPeriodId = params.examPeriodId;
    this.currentIndex = 0;
    this.correctCount = 0;
    this.wrongCount = 0;
    this.answered = false;
    this.startTime = new Date();
    this.showHint = false;
    this.matchingSelected = { left: null, right: null };
    this.matchedPairs = [];

    return `
      <div class="page-container" style="min-height: 100vh; background: var(--bg-main);">
        <!-- Quiz Header -->
        <div class="quiz-header" id="quiz-header">
          <div class="quiz-header-inner">
            <div class="quiz-info">
              <button class="btn btn-ghost btn-icon btn-sm" onclick="StudentQuiz.exitQuiz()" title="Thoát">
                ✕
              </button>
              <span class="font-bold" id="quiz-subject-name">Đang tải...</span>
            </div>
            <div class="quiz-scores">
              <div class="quiz-score-item text-success" id="score-correct">
                ✅ <span>0</span>
              </div>
              <div class="quiz-score-item text-danger" id="score-wrong">
                ❌ <span>0</span>
              </div>
            </div>
          </div>
          <div class="quiz-progress-wrapper">
            <div class="progress-bar">
              <div class="progress-fill" id="quiz-progress" style="width: 0%;"></div>
            </div>
            <div class="progress-label" id="quiz-progress-label">Câu 0/0</div>
          </div>
        </div>

        <!-- Quiz Body -->
        <div class="quiz-body" id="quiz-body">
          <div class="text-center p-8">
            <div class="spinner spinner-lg"></div>
            <p class="text-muted mt-4">Đang tải câu hỏi...</p>
          </div>
        </div>
      </div>
    `;
  },

  async afterRender() {
    try {
      // Get subject and exam period info
      const [subjects, examPeriods] = await Promise.all([
        Api.get('getSubjects', {}),
        Api.get('getExamPeriods'),
      ]);

      const subject = subjects.find(s => s.id === this.subjectId);
      const examPeriod = examPeriods.find(ep => ep.id === this.examPeriodId);
      this.subjectName = subject?.name || '';
      this.examPeriodName = examPeriod?.name || '';

      const el = document.getElementById('quiz-subject-name');
      if (el) el.textContent = `${this.subjectName} — ${this.examPeriodName}`;

      // Get random questions
      const quizSettings = await Api.get('getQuizSettings');
      const setting = quizSettings.find(qs =>
        qs.subjectId === this.subjectId && qs.examPeriodId === this.examPeriodId
      );
      const count = setting?.minQuestions || 10;

      this.questions = await Api.get('getRandomQuestions', {
        subjectId: this.subjectId,
        examPeriodId: this.examPeriodId,
        count,
      });

      if (this.questions.length === 0) {
        document.getElementById('quiz-body').innerHTML = `
          <div class="empty-state">
            <div class="empty-state-icon">📝</div>
            <div class="empty-state-title">Chưa có câu hỏi</div>
            <div class="empty-state-text">Giáo viên chưa tạo câu hỏi cho môn này. Hãy quay lại sau nhé!</div>
            <button class="btn btn-primary mt-6" onclick="Router.navigate('/student')">← Quay lại</button>
          </div>
        `;
        return;
      }

      this._renderQuestion();
    } catch (error) {
      Toast.error('Không thể tải câu hỏi', 'Lỗi');
      console.error(error);
    }
  },

  _renderQuestion() {
    const q = this.questions[this.currentIndex];
    if (!q) return;

    this.answered = false;
    this.showHint = false;
    this.matchingSelected = { left: null, right: null };
    this.matchedPairs = [];

    // Count only answerable questions (exclude group_context parents) for progress
    const answerableQuestions = this.questions.filter(item => item.type !== 'group_context');
    const answeredSoFar = this.questions.slice(0, this.currentIndex).filter(item => item.type !== 'group_context').length;
    const total = answerableQuestions.length;
    const progress = (answeredSoFar / total * 100);
    const progressEl = document.getElementById('quiz-progress');
    const labelEl = document.getElementById('quiz-progress-label');
    if (progressEl) progressEl.style.width = progress + '%';
    if (labelEl) labelEl.textContent = `Câu ${answeredSoFar + (q.type !== 'group_context' ? 1 : 0)}/${total}`;

    // Update scores
    this._updateScores();

    // Render question based on type
    const body = document.getElementById('quiz-body');
    if (!body) return;

    // --- Handle Group Context (Parent passage) ---
    if (q.type === 'group_context' || q._isGroupParent) {
      const mediaHTML = Utils.renderMediaPlayer(q.mediaUrl || q.questionImage, q.mediaType);
      body.innerHTML = `
        <div class="quiz-question animate-fade-in-up">
          <div class="group-context-badge" style="display:inline-flex; align-items:center; gap:6px; padding:6px 16px; background:linear-gradient(135deg, var(--primary), var(--accent-purple)); color:#fff; border-radius:20px; font-size:var(--font-size-sm); font-weight:700; margin-bottom:var(--space-3);">
            📋 Đề bài chung
          </div>
          <p class="quiz-question-text" style="font-size: 1.1rem; line-height: 1.8;">${Utils.escapeHTML(q.questionText)}</p>
          ${q.questionImage ? `<img src="${Utils.getDirectImageUrl(q.questionImage)}" class="quiz-question-image" alt="Hình minh họa" />` : ''}
          ${mediaHTML}
          <div class="quiz-actions mt-6">
            <button class="btn btn-gradient btn-lg btn-pill animate-fade-in-up" onclick="StudentQuiz.nextQuestion()">
              Bắt đầu trả lời →
            </button>
          </div>
        </div>
      `;
      return;
    }

    // --- Determine if this question belongs to a group ---
    let groupContextHTML = '';
    if (q._groupParentId || q.parentId) {
      const parentId = q._groupParentId || q.parentId;
      const parentQ = this.questions.find(item => item.id === parentId);
      if (parentQ) {
        const parentMedia = Utils.renderMediaPlayer(parentQ.mediaUrl || parentQ.questionImage, parentQ.mediaType);
        groupContextHTML = `
          <div class="group-context-sticky" style="background: var(--surface-hover); border-left: 4px solid var(--primary); border-radius: 0 var(--radius-lg) var(--radius-lg) 0; padding: var(--space-4); margin-bottom: var(--space-4); position: sticky; top: 70px; z-index: 10; max-height: 300px; overflow-y: auto;">
            <div style="font-size: var(--font-size-xs); text-transform: uppercase; letter-spacing: 1px; color: var(--primary); font-weight: 700; margin-bottom: var(--space-2);">📋 Đề bài chung</div>
            <p style="font-size: var(--font-size-sm); line-height: 1.6; color: var(--text-secondary); margin: 0;">${Utils.escapeHTML(parentQ.questionText)}</p>
            ${parentQ.questionImage ? `<img src="${Utils.getDirectImageUrl(parentQ.questionImage)}" style="max-height:150px; border-radius:var(--radius-md); margin-top:var(--space-2);" alt="" />` : ''}
            ${parentMedia}
          </div>
        `;
      }
    }

    // --- Render the media for THIS question (if any) ---
    const questionMediaHTML = Utils.renderMediaPlayer(q.mediaUrl, q.mediaType);

    let optionsHTML = '';
    switch (q.type) {
      case 'true_false':
        optionsHTML = this._renderTrueFalse(q);
        break;
      case 'multiple_choice':
        optionsHTML = this._renderMultipleChoice(q);
        break;
      case 'fill_blank':
        optionsHTML = this._renderFillBlank(q);
        break;
      case 'matching':
        optionsHTML = this._renderMatching(q);
        break;
      default:
        optionsHTML = this._renderMultipleChoice(q);
    }

    body.innerHTML = `
      ${groupContextHTML}
      <div class="quiz-question animate-fade-in-up">
        <span class="quiz-question-number">Câu ${answeredSoFar + 1}</span>
        <p class="quiz-question-text">${Utils.escapeHTML(q.questionText)}</p>
        ${q.questionImage ? `<img src="${Utils.getDirectImageUrl(q.questionImage)}" class="quiz-question-image" alt="Hình minh họa" />` : ''}
        ${questionMediaHTML}

        <!-- Hint Button -->
        <div class="mb-4">
          <button class="btn btn-sm btn-outline btn-pill" id="hint-btn" onclick="StudentQuiz.toggleHint()">
            💡 Gợi ý
          </button>
          <div class="quiz-hint hidden" id="hint-content">
            <strong>💡 Gợi ý:</strong> ${Utils.escapeHTML(q.hint || 'Hãy đọc kỹ câu hỏi và suy nghĩ thật cẩn thận nhé!')}
          </div>
        </div>

        <!-- Options -->
        ${optionsHTML}

        <!-- Explanation (shows after answer) -->
        <div id="explanation-container"></div>

        <!-- Next Button -->
        <div class="quiz-actions">
          <button class="btn btn-gradient btn-lg btn-pill hidden" id="next-btn" onclick="StudentQuiz.nextQuestion()">
            ${this.currentIndex < this.questions.length - 1 ? 'Câu tiếp theo →' : '🏆 Xem kết quả'}
          </button>
        </div>
      </div>
    `;
  },

  // ── True/False Cluster ──
  _renderTrueFalse(q) {
    this.tfSelections = new Array(q.options.length).fill(null);
    const letters = ['a', 'b', 'c', 'd', 'e', 'f'];
    return `
      <div id="true-false-container" style="margin-top: var(--space-4);">
        <p class="text-secondary mb-4" style="font-size: var(--font-size-sm);">Trong mỗi ý a), b), c), d) ở mỗi câu, hãy chọn đúng hoặc sai:</p>
        <div class="flex flex-col gap-3">
          ${q.options.map((opt, i) => `
            <div style="transition: all 0.2s;">
              <div class="quiz-option-tf" id="tf-row-${i}" style="display: flex; align-items: center; justify-content: space-between; padding: var(--space-3) var(--space-4); background: var(--surface); border: 2px solid var(--surface-hover); border-radius: var(--radius-lg); transition: all 0.2s;">
                <div style="flex: 1; margin-right: var(--space-4); line-height: 1.5;">
                  <b>${letters[i] || i})</b> ${Utils.escapeHTML(opt.text)}
                </div>
                <div style="display: flex; gap: var(--space-2); min-width: 140px; align-items: center; justify-content: flex-end;">
                  <button class="btn btn-sm font-semibold" id="btn-tf-true-${i}" onclick="StudentQuiz.selectTrueFalse(${i}, true)" style="border: 2px solid var(--border-light); background: var(--bg-main); color: var(--text-main); border-radius: 20px; transition: all 0.2s;">Đúng</button>
                  <button class="btn btn-sm font-semibold" id="btn-tf-false-${i}" onclick="StudentQuiz.selectTrueFalse(${i}, false)" style="border: 2px solid var(--border-light); background: var(--bg-main); color: var(--text-main); border-radius: 20px; transition: all 0.2s;">Sai</button>
                </div>
              </div>
              <div id="tf-explanation-${i}" class="hidden mt-2 p-3 text-sm rounded-lg animate-fade-in-up" style="background: var(--surface-hover);"></div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  selectTrueFalse(optionIndex, value) {
    if (this.answered) return;
    this.tfSelections[optionIndex] = value;
    
    const btnTrue = document.getElementById(`btn-tf-true-${optionIndex}`);
    const btnFalse = document.getElementById(`btn-tf-false-${optionIndex}`);
    
    if (value === true) {
      btnTrue.style.background = 'var(--primary)';
      btnTrue.style.color = 'white';
      btnTrue.style.borderColor = 'var(--primary)';
      btnFalse.style.background = 'var(--bg-main)';
      btnFalse.style.color = 'var(--text-main)';
      btnFalse.style.borderColor = 'var(--border-light)';
    } else {
      btnFalse.style.background = 'var(--primary)';
      btnFalse.style.color = 'white';
      btnFalse.style.borderColor = 'var(--primary)';
      btnTrue.style.background = 'var(--bg-main)';
      btnTrue.style.color = 'var(--text-main)';
      btnTrue.style.borderColor = 'var(--border-light)';
    }

    if (this.tfSelections.every(sel => sel !== null)) {
      this._gradeTrueFalse();
    }
  },

  _gradeTrueFalse() {
    this.answered = true;
    const q = this.questions[this.currentIndex];
    let correctParts = 0;
    const totalParts = q.options.length;

    q.options.forEach((opt, i) => {
      const studentAnswer = this.tfSelections[i];
      const isCorrect = studentAnswer === opt.isCorrect;
      
      const rowEl = document.getElementById(`tf-row-${i}`);
      const explanationEl = document.getElementById(`tf-explanation-${i}`);
      const btnTrue = document.getElementById(`btn-tf-true-${i}`);
      const btnFalse = document.getElementById(`btn-tf-false-${i}`);

      btnTrue.style.pointerEvents = 'none';
      btnFalse.style.pointerEvents = 'none';
      
      if (isCorrect) {
        correctParts++;
        rowEl.style.borderColor = 'var(--success)';
        rowEl.style.background = 'var(--success-light)';
      } else {
        rowEl.style.borderColor = 'var(--danger)';
        rowEl.style.background = 'var(--danger-light)';
      }

      if (opt.explanation || !isCorrect) {
         explanationEl.classList.remove('hidden');
         explanationEl.innerHTML = `
           <strong>${isCorrect ? '✅ Trả lời đúng ý này' : '❌ Sai ý này'}</strong>. Trạng thái đúng là: <b>${opt.isCorrect ? 'ĐÚNG' : 'SAI'}</b>. 
           ${opt.explanation ? `<div class="mt-1" style="color: var(--text-secondary);"><i>Giải thích: ${Utils.escapeHTML(opt.explanation)}</i></div>` : ''}
         `;
      }
    });

    const partPoint = 1 / totalParts;
    this.correctCount += correctParts * partPoint;
    this.wrongCount += (totalParts - correctParts) * partPoint;

    this._updateScores();
    
    if (q.explanation) {
      this._showExplanation(q, correctParts === totalParts);
    }
    this._showNextButton();
  },

  // ── Multiple Choice ──
  _renderMultipleChoice(q) {
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    return `
      <div class="quiz-options" id="quiz-options">
        ${q.options.map((opt, i) => `
          <button class="quiz-option" id="option-${i}" onclick="StudentQuiz.selectOption(${i})">
            <span class="quiz-option-letter">${letters[i]}</span>
            <span class="quiz-option-text">${opt.image ? `<img src="${Utils.getDirectImageUrl(opt.image)}" style="max-height:60px;border-radius:8px;" alt="" />` : Utils.escapeHTML(opt.text)}</span>
            <span class="quiz-option-icon"></span>
          </button>
        `).join('')}
      </div>
    `;
  },

  selectOption(index) {
    if (this.answered) return;
    this.answered = true;

    const q = this.questions[this.currentIndex];
    const isCorrect = q.options[index].isCorrect;

    // Mark all options
    q.options.forEach((opt, i) => {
      const el = document.getElementById(`option-${i}`);
      if (!el) return;
      el.classList.add('disabled');

      if (i === index) {
        el.classList.add(isCorrect ? 'correct' : 'wrong');
        el.querySelector('.quiz-option-icon').textContent = isCorrect ? '✅' : '❌';
      } else if (opt.isCorrect) {
        el.classList.add('show-correct');
        el.querySelector('.quiz-option-icon').textContent = '✅';
      }
    });

    if (isCorrect) {
      this.correctCount++;
    } else {
      this.wrongCount++;
    }

    this._showExplanation(q, isCorrect);
    this._updateScores();
    this._showNextButton();
  },

  // ── Fill in the Blank ──
  _renderFillBlank(q) {
    return `
      <div class="quiz-options" id="quiz-options" style="gap: var(--space-4);">
        <p class="text-secondary mb-2" style="font-size: var(--font-size-sm);">Nhập đáp án của bạn:</p>
        <div class="flex gap-2">
          <input type="text" id="student-fill-answer" class="quiz-input flex-1" placeholder="Nhập câu trả lời..." style="padding: 12px; border: 2px solid var(--border); border-radius: 8px; font-size: 1rem; transition: border-color 0.2s;" onfocus="this.style.borderColor='var(--primary)'" onblur="this.style.borderColor='var(--border)'">
          <button class="btn btn-primary px-6" onclick="StudentQuiz.submitFillBlank()">Trả lời</button>
        </div>
        <div id="fill-blank-feedback" style="display: none; margin-top: var(--space-4); padding: var(--space-3); border-radius: var(--radius-md);"></div>
      </div>
    `;
  },

  submitFillBlank() {
    if (this.answered) return;
    
    const inputEl = document.getElementById('student-fill-answer');
    const studentAnswer = inputEl.value.trim();
    if (!studentAnswer) {
      alert("Vui lòng nhập đáp án của bạn!");
      return;
    }
    
    this.answered = true;
    inputEl.disabled = true;

    const q = this.questions[this.currentIndex];
    
    // Simple verification (case insensitive, trimmed)
    const isCorrect = studentAnswer.toLowerCase() === (q.correctAnswer || '').toLowerCase().trim();

    const feedbackEl = document.getElementById('fill-blank-feedback');
    feedbackEl.style.display = 'block';
    
    if (isCorrect) {
      this.correctCount++;
      inputEl.style.borderColor = 'var(--success)';
      inputEl.style.backgroundColor = 'var(--success-light)';
      feedbackEl.style.backgroundColor = 'var(--success-light)';
      feedbackEl.style.color = 'var(--success)';
      feedbackEl.innerHTML = `<strong>✅ Chính xác!</strong>`;
    } else {
      this.wrongCount++;
      inputEl.style.borderColor = 'var(--danger)';
      inputEl.style.backgroundColor = 'var(--danger-light)';
      feedbackEl.style.backgroundColor = 'var(--danger-light)';
      feedbackEl.style.color = 'var(--danger)';
      feedbackEl.innerHTML = `<strong>❌ Chưa chính xác.</strong> Đáp án đúng là: <b>${Utils.escapeHTML(q.correctAnswer || '')}</b>`;
    }

    this._showExplanation(q, isCorrect);
    this._updateScores();
    this._showNextButton();
  },

  // ── Matching ──
  _renderMatching(q) {
    const shuffledRight = Utils.shuffleArray(q.matchingPairs.map(p => p.right));
    return `
      <div id="matching-container" style="margin-top: var(--space-4);">
        <p class="text-secondary mb-4" style="font-size: var(--font-size-sm);">Nối cột trái với cột phải cho đúng:</p>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4);">
          <!-- Left Column -->
          <div class="flex flex-col gap-3" id="matching-left">
            ${q.matchingPairs.map((pair, i) => `
              <button class="quiz-option" id="match-left-${i}" style="justify-content: center;"
                onclick="StudentQuiz.selectMatchLeft(${i})">
                ${Utils.escapeHTML(pair.left)}
              </button>
            `).join('')}
          </div>
          <!-- Right Column -->
          <div class="flex flex-col gap-3" id="matching-right">
            ${shuffledRight.map((right, i) => `
              <button class="quiz-option" id="match-right-${i}" style="justify-content: center;"
                onclick="StudentQuiz.selectMatchRight(${i})" data-value="${Utils.escapeHTML(right)}">
                ${Utils.escapeHTML(right)}
              </button>
            `).join('')}
          </div>
        </div>
        <div id="matching-feedback" class="mt-4"></div>
      </div>
    `;
    // Store shuffled right for reference
    // We'll use data attributes
  },

  selectMatchLeft(index) {
    if (this.answered) return;
    // Deselect previous
    document.querySelectorAll('#matching-left .quiz-option').forEach(el => {
      el.style.borderColor = '';
      el.style.background = '';
    });
    // Select this
    const el = document.getElementById(`match-left-${index}`);
    if (el) {
      el.style.borderColor = 'var(--primary)';
      el.style.background = 'var(--primary-bg)';
    }
    this.matchingSelected.left = index;
    this._checkMatchingPair();
  },

  selectMatchRight(index) {
    if (this.answered) return;
    // Deselect previous
    document.querySelectorAll('#matching-right .quiz-option').forEach(el => {
      el.style.borderColor = '';
      el.style.background = '';
    });
    // Select this
    const el = document.getElementById(`match-right-${index}`);
    if (el) {
      el.style.borderColor = 'var(--primary)';
      el.style.background = 'var(--primary-bg)';
    }
    this.matchingSelected.right = index;
    this._checkMatchingPair();
  },

  _checkMatchingPair() {
    const { left, right } = this.matchingSelected;
    if (left === null || right === null) return;

    const q = this.questions[this.currentIndex];
    const leftText = q.matchingPairs[left].left;
    const rightEl = document.getElementById(`match-right-${right}`);
    const rightText = rightEl?.getAttribute('data-value');
    const expectedRight = q.matchingPairs[left].right;

    const leftEl = document.getElementById(`match-left-${left}`);
    const isCorrect = rightText === expectedRight;

    if (isCorrect) {
      // Mark as matched
      if (leftEl) { leftEl.classList.add('correct', 'disabled'); leftEl.style.borderColor = ''; leftEl.style.background = ''; }
      if (rightEl) { rightEl.classList.add('correct', 'disabled'); rightEl.style.borderColor = ''; rightEl.style.background = ''; }
      this.matchedPairs.push(left);
    } else {
      // Flash red
      if (leftEl) { leftEl.classList.add('wrong'); leftEl.style.borderColor = ''; leftEl.style.background = ''; }
      if (rightEl) { rightEl.classList.add('wrong'); rightEl.style.borderColor = ''; rightEl.style.background = ''; }
      setTimeout(() => {
        if (leftEl) leftEl.classList.remove('wrong');
        if (rightEl) rightEl.classList.remove('wrong');
      }, 800);
    }

    this.matchingSelected = { left: null, right: null };

    // Check if all matched
    if (this.matchedPairs.length === q.matchingPairs.length) {
      this.answered = true;
      this.correctCount++;
      this._showExplanation(q, true);
      this._updateScores();
      this._showNextButton();
    }
  },

  // ── Shared Helpers ──
  toggleHint() {
    this.showHint = !this.showHint;
    const hint = document.getElementById('hint-content');
    const btn = document.getElementById('hint-btn');
    if (hint) hint.classList.toggle('hidden', !this.showHint);
    if (btn) btn.textContent = this.showHint ? '🙈 Ẩn gợi ý' : '💡 Gợi ý';
  },

  _showExplanation(q, isCorrect) {
    const container = document.getElementById('explanation-container');
    if (!container) return;

    container.innerHTML = `
      <div class="quiz-explanation ${isCorrect ? 'correct-explanation' : 'wrong-explanation'} animate-fade-in-up">
        <div class="quiz-explanation-title">
          ${isCorrect ? '🎉 Chính xác!' : '😅 Chưa đúng rồi!'}
        </div>
        <div class="quiz-explanation-text">
          ${Utils.escapeHTML(q.explanation || 'Hãy cố gắng hơn nhé!')}
        </div>
      </div>
    `;
  },

  _updateScores() {
    const correctEl = document.getElementById('score-correct');
    const wrongEl = document.getElementById('score-wrong');
    if (correctEl) correctEl.querySelector('span').textContent = Number.isInteger(this.correctCount) ? this.correctCount : this.correctCount.toFixed(2);
    if (wrongEl) wrongEl.querySelector('span').textContent = Number.isInteger(this.wrongCount) ? this.wrongCount : this.wrongCount.toFixed(2);
  },

  _showNextButton() {
    const btn = document.getElementById('next-btn');
    if (btn) {
      btn.classList.remove('hidden');
      btn.classList.add('animate-fade-in-up');
    }
  },

  nextQuestion() {
    this.currentIndex++;
    if (this.currentIndex >= this.questions.length) {
      this._finishQuiz();
    } else {
      this._renderQuestion();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  },

  async _finishQuiz() {
    const endTime = new Date();
    const durationSeconds = Math.floor((endTime - this.startTime) / 1000);
    // Only count answerable questions (exclude group_context parents)
    const total = this.questions.filter(q => q.type !== 'group_context').length;
    const percentage = Math.round((this.correctCount / total) * 100);
    const score = Utils.calculateScore(this.correctCount, total);

    // Save result
    try {
      const user = Auth.getCurrentUser();
      await Api.post('saveResult', {
        studentId: user?.id,
        studentName: user?.name,
        subjectId: this.subjectId,
        subjectName: this.subjectName,
        examPeriodId: this.examPeriodId,
        classId: user?.classId,
        date: new Date().toISOString().split('T')[0],
        durationSeconds,
        totalQuestions: total,
        correctCount: this.correctCount,
        wrongCount: this.wrongCount,
        score,
        percentage,
      });
    } catch (e) {
      console.error('Failed to save result:', e);
    }

    // Navigate to result page with data
    StudentResult.setData({
      subjectName: this.subjectName,
      examPeriodName: this.examPeriodName,
      total,
      correctCount: this.correctCount,
      wrongCount: this.wrongCount,
      percentage,
      score,
      durationSeconds,
    });
    Router.navigate('/student/result');
  },

  exitQuiz() {
    if (this.currentIndex > 0 && !this.answered) {
      if (!confirm('Con chưa hoàn thành bài. Có chắc muốn thoát không?')) return;
    }
    Router.navigate('/student');
  },
};
