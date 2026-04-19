// ============================================================
// VuiHoc Pro — Student Result Page
// ============================================================

const StudentResult = {
  data: null,

  setData(data) {
    this.data = data;
  },

  render() {
    const d = this.data;
    if (!d) {
      Router.navigate('/student');
      return '<div></div>';
    }

    const msg = Utils.getResultMessage(d.percentage);
    const isGreat = d.percentage >= 70;

    return `
      <div class="page-container" style="min-height: 100vh; background: var(--bg-main);">
        <!-- Confetti Container -->
        <div class="confetti-container" id="confetti-container"></div>

        <!-- Navbar -->
        <nav class="navbar">
          <div class="navbar-inner">
            <a class="navbar-brand" onclick="Router.navigate('/student')">
              <span class="navbar-brand-icon">${CONFIG.APP_ICON}</span>
              <span>${CONFIG.APP_NAME}</span>
            </a>
          </div>
        </nav>

        <!-- Result Content -->
        <div class="result-container animate-fade-in-scale">
          <!-- Trophy / Emoji -->
          <div style="font-size: 5rem; margin-bottom: var(--space-4);" class="${isGreat ? 'animate-bounce-in' : 'animate-fade-in'}">
            ${msg.emoji}
          </div>

          <!-- Score Circle -->
          <div class="result-circle" style="background: ${isGreat ? 'var(--gradient-success)' : 'var(--gradient-warm)'}; color: white;">
            <div class="result-percentage">${d.percentage}%</div>
            <div class="result-label">Chính xác</div>
          </div>

          <!-- Message -->
          <h2 class="result-message">${msg.title}</h2>
          <p class="result-submessage">${msg.subtitle}</p>

          <!-- Stats -->
          <div class="result-stats">
            <div class="result-stat">
              <div class="result-stat-value text-success">${d.correctCount}</div>
              <div class="result-stat-label">✅ Câu đúng</div>
            </div>
            <div class="result-stat">
              <div class="result-stat-value text-danger">${d.wrongCount}</div>
              <div class="result-stat-label">❌ Câu sai</div>
            </div>
            <div class="result-stat">
              <div class="result-stat-value" style="color: var(--primary);">${Utils.formatDuration(d.durationSeconds)}</div>
              <div class="result-stat-label">⏱️ Thời gian</div>
            </div>
          </div>

          <!-- Detail Row -->
          <div class="card mb-6" style="text-align: left;">
            <div class="flex justify-between items-center mb-2">
              <span class="text-secondary">Môn học:</span>
              <span class="font-bold">${Utils.escapeHTML(d.subjectName)}</span>
            </div>
            <div class="flex justify-between items-center mb-2">
              <span class="text-secondary">Kỳ thi:</span>
              <span class="font-bold">${Utils.escapeHTML(d.examPeriodName)}</span>
            </div>
            <div class="flex justify-between items-center mb-2">
              <span class="text-secondary">Tổng câu hỏi:</span>
              <span class="font-bold">${d.total}</span>
            </div>
            <div class="flex justify-between items-center">
              <span class="text-secondary">Điểm (thang 10):</span>
              <span class="font-extrabold" style="color: ${d.score >= 7 ? 'var(--success)' : d.score >= 5 ? 'var(--warning)' : 'var(--danger)'}; font-size: var(--font-size-xl);">${d.score}</span>
            </div>
          </div>

          <!-- Actions -->
          <div class="result-actions">
            <button class="btn btn-gradient btn-lg btn-pill" onclick="StudentResult.retryQuiz()">
              🔄 Ôn luyện lại
            </button>
            <button class="btn btn-outline btn-lg btn-pill" onclick="Router.navigate('/student')">
              📚 Đổi môn
            </button>
            <button class="btn btn-ghost btn-lg btn-pill" onclick="Router.navigate('/student/stats')">
              📊 Thống kê
            </button>
          </div>
        </div>
      </div>
    `;
  },

  afterRender() {
    if (this.data && this.data.percentage >= 70) {
      const container = document.getElementById('confetti-container');
      if (container) {
        setTimeout(() => Utils.createConfetti(container, 60), 500);
      }
    }
  },

  retryQuiz() {
    if (this.data) {
      // Re-use the last quiz params from StudentQuiz
      Router.navigate(`/student/quiz?subjectId=${StudentQuiz.subjectId}&examPeriodId=${StudentQuiz.examPeriodId}`);
    } else {
      Router.navigate('/student');
    }
  },
};
