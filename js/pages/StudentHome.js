// ============================================================
// VuiHoc Pro — Student Home Page (Subject Selection)
// ============================================================

const StudentHome = {
  subjects: [],
  examPeriods: [],
  questionCounts: {}, // { subjectId: count }

  async render() {
    const user = Auth.getCurrentUser();
    return `
      <div class="page-container">
        <nav class="navbar">
          <div class="navbar-inner">
            <a class="navbar-brand" onclick="Router.navigate('/student')">
              <span class="navbar-brand-icon">${CONFIG.APP_ICON}</span>
              <span>${CONFIG.APP_NAME}</span>
            </a>
            <div class="navbar-actions">
              <div class="navbar-user" id="student-user-menu" onclick="StudentHome.toggleMenu()" style="position: relative; z-index: 10; user-select: none; -webkit-tap-highlight-color: transparent;">
                <div class="avatar avatar-sm">${Utils.getInitials(user?.name)}</div>
                <span class="navbar-user-name">${Utils.escapeHTML(user?.name || '')}</span>
                <span style="font-size: 0.6rem; margin-left: 2px;">▼</span>
              </div>
              <!-- Dropdown -->
              <div id="student-logout-dropdown" style="display:none; position:absolute; top: 60px; right: 16px; z-index: 999; background: white; border-radius: var(--radius-md); box-shadow: var(--shadow-lg); border: 1px solid var(--border-light); overflow: hidden; min-width: 180px;">
                <button onclick="StudentHome.doLogout()" style="display: flex; align-items: center; gap: 8px; width: 100%; padding: 12px 16px; border: none; background: none; cursor: pointer; font-family: var(--font-family); font-size: 0.9rem; font-weight: 600; color: var(--danger); transition: background 0.2s;" onmouseover="this.style.background='var(--danger-bg)'" onmouseout="this.style.background='none'">
                  🚪 Đăng xuất
                </button>
              </div>
            </div>
          </div>
        </nav>

        <div class="container" style="padding-top: var(--space-8); padding-bottom: var(--space-16);">
          <!-- Greeting -->
          <div class="text-center mb-8 animate-fade-in-up">
            <h1 style="font-size: var(--font-size-2xl);">
              Chào <span style="color: var(--primary);">${Utils.escapeHTML(user?.name || 'bạn')}</span>! 🌈
            </h1>
            <p class="text-secondary" style="font-size: var(--font-size-md);">Hôm nay con muốn ôn môn gì?</p>
          </div>

          <!-- Exam Period Selector -->
          <div class="flex items-center justify-center gap-3 mb-8 flex-wrap" id="exam-period-selector">
            <div class="spinner"></div>
          </div>

          <!-- Subject Grid -->
          <div class="grid-auto stagger-children" id="subject-grid">
            <div class="text-center p-8">
              <div class="spinner spinner-lg"></div>
              <p class="text-muted mt-4">Đang tải danh sách môn học...</p>
            </div>
          </div>

          <!-- Stats Button -->
          <div class="text-center mt-8">
            <button class="btn btn-outline btn-pill" onclick="Router.navigate('/student/stats')">
              📊 Xem thống kê của con
            </button>
          </div>
        </div>
      </div>
    `;
  },

  async afterRender() {
    try {
      const user = Auth.getCurrentUser();
      // Reset exam period selection to avoid stale state
      this.selectedExamPeriodId = null;

      // Close dropdown when clicking outside
      document.addEventListener('click', (e) => {
        const menu = document.getElementById('student-user-menu');
        const dropdown = document.getElementById('student-logout-dropdown');
        if (dropdown && menu && !menu.contains(e.target) && !dropdown.contains(e.target)) {
          dropdown.style.display = 'none';
        }
      });

      // Get class info to determine grade level
      const classes = await Api.get('getClasses');
      const myClass = classes.find(c => c.id === user?.classId);
      const gradeLevel = myClass?.gradeLevel || 'THCS';

      const [subjects, examPeriods] = await Promise.all([
        Api.get('getSubjects', { gradeLevel }),
        Api.get('getExamPeriods'),
      ]);

      this.subjects = subjects.filter(s => s.status === 'active');
      this.examPeriods = examPeriods.filter(ep => ep.status === 'active');

      // Determine default exam period
      if (!this.selectedExamPeriodId && this.examPeriods.length > 0) {
        const cuoiKy2 = this.examPeriods.find(ep => ep.name.includes('Cuối kỳ 2'));
        this.selectedExamPeriodId = cuoiKy2 ? cuoiKy2.id : this.examPeriods[this.examPeriods.length - 1].id;
      }

      this._renderExamPeriodSelector();
      // Fetch counts for the default period, then render subjects
      await this._fetchAndRenderSubjects();
    } catch (error) {
      Toast.error('Không thể tải dữ liệu. Vui lòng thử lại.', 'Lỗi');
      console.error(error);
    }
  },

  selectedExamPeriodId: null,

  _renderExamPeriodSelector() {
    const container = document.getElementById('exam-period-selector');
    if (!container) return;

    container.innerHTML = this.examPeriods.map(ep => `
      <button class="chip ${ep.id === this.selectedExamPeriodId ? 'active' : ''}"
        onclick="StudentHome.selectExamPeriod('${ep.id}')">
        📝 ${Utils.escapeHTML(ep.name)}
      </button>
    `).join('');
  },

  async selectExamPeriod(id) {
    this.selectedExamPeriodId = id;
    this._renderExamPeriodSelector();
    await this._fetchAndRenderSubjects();
  },

  async _fetchAndRenderSubjects() {
    const container = document.getElementById('subject-grid');
    if (!container) return;

    // Show loading spinner while fetching
    container.innerHTML = `
      <div class="text-center p-8" style="grid-column: 1 / -1;">
        <div class="spinner spinner-lg"></div>
        <p class="text-muted mt-4">Đang kiểm tra ngân hàng câu hỏi...</p>
      </div>
    `;

    try {
      // Fetch active question counts for the selected exam period
      const result = await Api.get('getQuestionCountsByPeriod', {
        examPeriodId: this.selectedExamPeriodId
      });
      // Validate result is an object with keys (not an error or empty response)
      if (result && typeof result === 'object' && !result.error) {
        this.questionCounts = result;
      } else {
        console.warn('getQuestionCountsByPeriod returned unexpected result:', result);
        this.questionCounts = null; // fallback: show all subjects
      }
    } catch (e) {
      console.error('Failed to fetch question counts:', e);
      this.questionCounts = null; // fallback: show all subjects
    }

    this._renderSubjects();
  },

  _renderSubjects() {
    const container = document.getElementById('subject-grid');
    if (!container) return;

    // If questionCounts is null (API not available), show all subjects (fallback)
    // If questionCounts is a valid object, only show subjects with count > 0
    const hasCounts = this.questionCounts !== null && typeof this.questionCounts === 'object';
    const availableSubjects = hasCounts
      ? this.subjects.filter(s => (this.questionCounts[s.id] || 0) > 0)
      : this.subjects;

    if (availableSubjects.length === 0) {
      const periodName = this.examPeriods.find(ep => ep.id === this.selectedExamPeriodId)?.name || '';
      container.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-state-icon">📚</div>
          <div class="empty-state-title">Chưa có câu hỏi cho kỳ "${Utils.escapeHTML(periodName)}"</div>
          <div class="empty-state-text">Hãy chọn kỳ thi khác hoặc liên hệ giáo viên để được cấp bài ôn tập nhé!</div>
        </div>
      `;
      return;
    }

    container.innerHTML = availableSubjects.map((subject, index) => {
      const style = Utils.getSubjectStyle(subject.name);
      const count = hasCounts ? (this.questionCounts[subject.id] || 0) : null;
      const countText = count !== null ? `${count} câu hỏi` : 'Bấm để ôn luyện';
      return `
        <div class="card card-subject animate-fade-in-up"
          style="animation-delay: ${index * 0.05}s; --accent: ${subject.color || style.color};"
          onclick="StudentHome.startQuiz('${subject.id}', '${this.selectedExamPeriodId}')">
          <div style="position: absolute; top: 0; left: 0; right: 0; height: 4px; background: ${subject.color || style.color}; border-radius: var(--radius-lg) var(--radius-lg) 0 0;"></div>
          <span class="subject-icon">${subject.icon || style.icon}</span>
          <div class="subject-name">${Utils.escapeHTML(subject.name)}</div>
          <div class="subject-count" style="color: var(--primary); font-weight: 600;">${countText}</div>
        </div>
      `;
    }).join('');
  },

  startQuiz(subjectId, examPeriodId) {
    Router.navigate(`/student/quiz?subjectId=${subjectId}&examPeriodId=${examPeriodId}`);
  },

  toggleMenu() {
    const dropdown = document.getElementById('student-logout-dropdown');
    if (dropdown) {
      dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
    }
  },

  doLogout() {
    Auth.logout();
  },
};
