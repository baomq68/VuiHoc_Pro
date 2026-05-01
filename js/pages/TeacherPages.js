// ============================================================
// VuiHoc Pro — Teacher Dashboard & Pages
// ============================================================

const TeacherDashboard = {
  async render() {
    const user = Auth.getCurrentUser();
    return `
      <div class="layout-admin">
        ${TeacherDashboard.renderSidebar('dashboard')}
        <div class="main-content">
          <div class="page-header">
            <div class="flex justify-between items-center">
              <div>
                <h1 class="page-title">Xin chào, ${Utils.escapeHTML(user?.name || 'Thầy/Cô')}! 👋</h1>
                <p class="page-subtitle">Dashboard giáo viên — Quản lý bài tập và theo dõi học sinh</p>
              </div>
              <button class="sidebar-toggle" onclick="TeacherDashboard.toggleSidebar()">☰</button>
            </div>
          </div>

          <!-- Subject Cards with Question Count -->
          <div class="flex justify-between items-end mb-4 animate-fade-in-up">
            <div>
              <h3 class="mb-1" style="font-size: var(--font-size-xl); font-weight: 800; color: var(--text-primary); letter-spacing: -0.02em;">📚 Môn học & Ngân hàng câu hỏi</h3>
              <p class="text-secondary" style="font-size: var(--font-size-sm);">Tổng quan số lượng câu hỏi hiện có theo môn</p>
            </div>
            <button class="btn btn-outline btn-sm btn-pill hide-mobile" onclick="Router.navigate('/teacher/questions')">Quản lý kho →</button>
          </div>
          <div class="grid-3 mb-8 stagger-children" id="teacher-subjects">
            <div class="card skeleton" style="height: 90px;"></div>
          </div>

          <!-- Quick Stats -->
          <div class="flex justify-between items-end mb-4 animate-fade-in-up" style="animation-delay: 0.1s;">
            <div>
              <h3 class="mb-1" style="font-size: var(--font-size-xl); font-weight: 800; color: var(--text-primary); letter-spacing: -0.02em;">📊 Tổng quan nhanh</h3>
              <p class="text-secondary" style="font-size: var(--font-size-sm);">Thống kê hoạt động gần đây của học sinh</p>
            </div>
          </div>
          <div class="bento-grid mb-6 stagger-children" id="teacher-quick-stats">
            <div class="card skeleton span-2" style="height: 140px;"></div>
            <div class="card skeleton span-1" style="height: 250px;"></div>
            <div class="card skeleton span-1" style="height: 250px;"></div>
          </div>
        </div>
      </div>
      <div class="sidebar-backdrop" id="sidebar-backdrop" onclick="TeacherDashboard.toggleSidebar()"></div>
    `;
  },

  async afterRender() {
    TeacherDashboard.restoreCollapseState();
    try {
      const stats = await Api.get('getTeacherStats', {});
      this._renderSubjects(stats.subjectStats || []);
      this._renderQuickStats(stats);
    } catch (e) {
      console.error(e);
    }
  },

  _renderSubjects(subjectStats) {
    const container = document.getElementById('teacher-subjects');
    if (!container) return;

    if (subjectStats.length === 0) {
      container.innerHTML = '<div class="empty-state"><div class="empty-state-text">Không có môn học nào.</div></div>';
      return;
    }

    container.innerHTML = subjectStats.map((s, i) => {
      const style = Utils.getSubjectStyle(s.subjectName);
      
      // Calculate a color with transparency for background (-bg is not universally available, so we fallback to a soft color)
      const bgColor = style.color + '15'; // 15% opacity hex
      
      return `
        <div class="card card-hover flex gap-4 items-center animate-fade-in-up" style="animation-delay: ${i * 0.05}s; padding: var(--space-4) var(--space-5);" onclick="Router.navigate('/teacher/questions?subjectId=${s.subjectId}')">
          <div style="width: 48px; height: 48px; border-radius: var(--radius-md); background: ${bgColor}; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; flex-shrink: 0; box-shadow: inset 0 0 0 1px ${style.color}30;">
            ${style.icon}
          </div>
          <div class="flex-1 min-w-0">
            <div class="font-bold mb-1 truncate" style="font-size: var(--font-size-md); color: var(--text-primary); letter-spacing: -0.01em;">${Utils.escapeHTML(s.subjectName)}</div>
            <div class="flex gap-2 items-center" style="font-size: 0.8rem;">
              <span class="text-secondary"><b style="color: var(--text-main); font-variant-numeric: tabular-nums;">${s.totalQuestions}</b> câu hỏi</span>
              <span class="text-muted" style="font-size: 0.6rem;">•</span>
              <span class="text-secondary"><b style="color: var(--text-main); font-variant-numeric: tabular-nums;">${s.totalAttempts}</b> lượt ôn</span>
            </div>
          </div>
          <div style="color: ${style.color}; opacity: 0.3; transition: opacity 0.2s; display: flex;" class="subject-arrow">
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      `;
    }).join('');
  },

  _renderQuickStats(stats) {
    const container = document.getElementById('teacher-quick-stats');
    if (!container) return;

    const topStudents = stats.topStudents || [];
    container.innerHTML = `
      <div class="card p-8 span-2 flex flex-col justify-center animate-fade-in-up" style="background: linear-gradient(135deg, #4F46E5, #7C3AED); color: white; border: none; box-shadow: 0 10px 30px -5px rgba(99, 102, 241, 0.4); position: relative; overflow: hidden; border-radius: 20px; transition: transform 0.3s ease, box-shadow 0.3s ease;" onmouseover="this.style.transform='translateY(-4px)'; this.style.boxShadow='0 20px 40px -10px rgba(99, 102, 241, 0.5)'; this.querySelector('.trophy-icon').style.transform='rotate(15deg) scale(1.1) translateY(-10px)';" onmouseout="this.style.transform='none'; this.style.boxShadow='0 10px 30px -5px rgba(99, 102, 241, 0.4)'; this.querySelector('.trophy-icon').style.transform='rotate(15deg)';">
        <!-- Modern Animated Background Elements -->
        <div style="position: absolute; top: -20%; left: -10%; width: 50%; height: 60%; background: radial-gradient(circle, rgba(255,255,255,0.25) 0%, transparent 70%); border-radius: 50%; filter: blur(20px);"></div>
        <div style="position: absolute; bottom: -30%; right: -10%; width: 60%; height: 70%; background: radial-gradient(circle, rgba(255,255,255,0.2) 0%, transparent 70%); border-radius: 50%; filter: blur(30px);"></div>
        
        <!-- Floating Emojis/Icons -->
        <div class="trophy-icon" style="position: absolute; right: 20px; top: -10px; font-size: 8rem; opacity: 0.15; transform: rotate(15deg); user-select: none; pointer-events: none; transition: transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);">🏆</div>
        <div style="position: absolute; right: 140px; top: 40px; font-size: 3rem; opacity: 0.1; transform: rotate(-20deg); user-select: none; pointer-events: none;">🚀</div>
        <div style="position: absolute; right: 80px; bottom: 20px; font-size: 4rem; opacity: 0.1; transform: rotate(10deg); user-select: none; pointer-events: none;">✨</div>

        <div style="position: relative; z-index: 1;">
          <div class="flex items-center gap-3 mb-3">
            <div style="display: flex; align-items: center; justify-content: center; width: 36px; height: 36px; border-radius: 12px; background: rgba(255,255,255,0.2); backdrop-filter: blur(8px); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.3);">
              <span style="font-size: 1.2rem; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.2));">🔥</span>
            </div>
            <h4 style="margin: 0; font-weight: 700; font-size: 0.95rem; text-transform: uppercase; letter-spacing: 0.08em; color: rgba(255,255,255,0.95);">Môn học sôi nổi nhất</h4>
          </div>
          <p style="font-weight: 900; font-size: 3.2rem; line-height: 1.1; letter-spacing: -0.03em; margin: 0; padding-bottom: 0.1em; background: linear-gradient(to bottom right, #ffffff, #e2e8f0); -webkit-background-clip: text; -webkit-text-fill-color: transparent; text-shadow: 0 4px 20px rgba(0,0,0,0.15);">
            ${Utils.escapeHTML(stats.mostPracticed || '-')}
          </p>
          <div style="margin-top: 16px; display: inline-flex; align-items: center; gap: 8px; padding: 6px 16px; background: rgba(255,255,255,0.15); backdrop-filter: blur(10px); border-radius: 100px; font-size: 0.85rem; font-weight: 600; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.25);">
            <span>Học sinh đang rất hứng thú với môn này! 🎉</span>
          </div>
        </div>
      </div>
      
      <div class="card p-6 span-1 flex flex-col animate-fade-in-up" style="animation-delay: 0.1s;">
        <div class="flex items-center gap-3 mb-5">
          <div style="width: 36px; height: 36px; border-radius: 10px; background: var(--success-bg); color: var(--success); display: flex; align-items: center; justify-content: center; font-size: 1.2rem;">⭐</div>
          <h4 class="font-bold" style="font-size: var(--font-size-base); margin: 0; color: var(--text-primary); letter-spacing: -0.01em;">Top 5 Điểm Cao</h4>
        </div>
        <div class="flex-1 flex flex-col gap-3">
        ${topStudents.length > 0 ? topStudents.slice(0, 5).map((s, i) => `
          <div class="flex justify-between items-center" style="font-size: var(--font-size-sm); padding-bottom: calc(var(--space-2) + 2px); border-bottom: 1px dashed var(--border-light); ${i===4?'border-bottom:none':''}">
            <div class="flex items-center gap-3 min-w-0">
              <span style="color: var(--text-muted); width: 14px; font-weight: 800; font-size: 0.75rem;">${i+1}</span>
              <span class="font-semibold truncate" style="color: var(--text-main);">${Utils.escapeHTML(s.name)}</span>
            </div>
            <span class="badge" style="background: var(--success-bg); color: var(--success); font-weight: 800;">${s.avgScore}</span>
          </div>
        `).join('') : '<div class="flex-1 flex items-center justify-center text-muted" style="font-size: 0.9rem;">Chưa có dữ liệu</div>'}
        </div>
      </div>

      <div class="card p-6 span-1 flex flex-col animate-fade-in-up" style="animation-delay: 0.15s;">
        <div class="flex items-center gap-3 mb-5">
          <div style="width: 36px; height: 36px; border-radius: 10px; background: var(--info-bg); color: var(--info); display: flex; align-items: center; justify-content: center; font-size: 1.2rem;">⏱️</div>
          <h4 class="font-bold" style="font-size: var(--font-size-base); margin: 0; color: var(--text-primary); letter-spacing: -0.01em;">Top 5 Luyện Tập</h4>
        </div>
        <div class="flex-1 flex flex-col gap-3">
        ${topStudents.length > 0 ? topStudents.slice(0, 5).map((s, i) => `
          <div class="flex justify-between items-center" style="font-size: var(--font-size-sm); padding-bottom: calc(var(--space-2) + 2px); border-bottom: 1px dashed var(--border-light); ${i===4?'border-bottom:none':''}">
            <div class="flex items-center gap-3 min-w-0">
              <span style="color: var(--text-muted); width: 14px; font-weight: 800; font-size: 0.75rem;">${i+1}</span>
              <span class="font-semibold truncate" style="color: var(--text-main);">${Utils.escapeHTML(s.name)}</span>
            </div>
            <span class="font-bold text-secondary" style="font-variant-numeric: tabular-nums; font-size: 0.8rem; background: var(--bg-main); padding: 2px 6px; border-radius: 4px;">${Utils.formatDuration(s.totalTime)}</span>
          </div>
        `).join('') : '<div class="flex-1 flex items-center justify-center text-muted" style="font-size: 0.9rem;">Chưa có dữ liệu</div>'}
        </div>
      </div>
    `;
  },

  renderSidebar(activePage = '') {
    const links = [
      { id: 'dashboard', icon: '📊', label: 'Dashboard', path: '/teacher' },
      { id: 'questions', icon: '❓', label: 'Câu hỏi', path: '/teacher/questions' },
      { id: 'students', icon: '👤', label: 'Học sinh', path: '/teacher/students' },
      { id: 'settings', icon: '⚙️', label: 'Thiết lập bài thi', path: '/teacher/quiz-settings' },
      { id: 'stats', icon: '📈', label: 'Thống kê học sinh', path: '/teacher/stats' },
      { id: 'guide', icon: '📖', label: 'Hướng dẫn sử dụng', path: '/teacher/guide' },
    ];

    return `
      <aside class="sidebar" id="admin-sidebar">
        <div class="sidebar-collapse-toggle" onclick="TeacherDashboard.toggleCollapse()" title="Thu gọn / Mở rộng menu">
          <svg id="collapse-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:14px;height:14px;transition:transform 0.3s ease;"><polyline points="15 18 9 12 15 6"></polyline></svg>
        </div>
        <div class="sidebar-header">
          <div class="sidebar-brand">
            <span class="sidebar-brand-icon">${CONFIG.APP_ICON}</span>
            <span class="sidebar-brand-text">${CONFIG.APP_NAME}</span>
          </div>
          <div class="sidebar-role">Giáo viên</div>
        </div>
        <nav class="sidebar-nav">
          <div class="sidebar-section">
            <div class="sidebar-section-title">Quản lý</div>
            ${links.map(l => `
              <button class="sidebar-link ${activePage === l.id ? 'active' : ''}" onclick="${l.onclick || `Router.navigate('${l.path}')`}" title="${l.label}">
                <span class="sidebar-link-icon">${l.icon}</span>
                <span class="sidebar-link-label">${l.label}</span>
              </button>
            `).join('')}
          </div>
        </nav>
        <div class="sidebar-footer" style="padding-top: var(--space-4); border-top: 1px solid hsla(0, 0%, 100%, 0.06);">
          <button class="sidebar-logout-btn" onclick="Auth.logout()" title="Đăng xuất">
            <span class="sidebar-link-icon">
              <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
            </span>
            <span class="sidebar-link-label">Đăng xuất</span>
          </button>
        </div>
      </aside>
    `;
  },

  toggleSidebar() {
    const sidebar = document.getElementById('admin-sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    sidebar?.classList.toggle('open');
    backdrop?.classList.toggle('show');
  },

  toggleCollapse() {
    const layout = document.querySelector('.layout-admin');
    if (!layout) return;
    layout.classList.toggle('sidebar-collapsed');
    const icon = document.getElementById('collapse-icon');
    if (icon) {
      icon.style.transform = layout.classList.contains('sidebar-collapsed') ? 'rotate(180deg)' : 'rotate(0deg)';
    }
    try { localStorage.setItem('vuihoc_sidebar_collapsed', layout.classList.contains('sidebar-collapsed') ? '1' : '0'); } catch(e) {}
  },

  restoreCollapseState() {
    try {
      if (localStorage.getItem('vuihoc_sidebar_collapsed') === '1') {
        const layout = document.querySelector('.layout-admin');
        if (layout) {
          layout.classList.add('sidebar-collapsed');
          const icon = document.getElementById('collapse-icon');
          if (icon) icon.style.transform = 'rotate(180deg)';
        }
      }
    } catch(e) {}
  },
};

// ============================================================
// Teacher Questions Management
// ============================================================
const TeacherQuestions = {
  questions: [],
  filteredQuestions: [],
  subjects: [],
  examPeriods: [],
  currentFilters: { subjectId: '', examPeriodId: '', searchQuery: '' },

  async render(params = {}) {
    // Keep parameters from route
    this.currentFilters.subjectId = params.subjectId || '';
    
    return `
      <div class="layout-admin">
        ${TeacherDashboard.renderSidebar('questions')}
        <div class="main-content" style="height: 100vh; overflow: hidden; display: flex; flex-direction: column; padding-bottom: 0;">
          <div class="questions-sticky-top" style="flex-shrink: 0; padding-bottom: var(--space-4); background: var(--bg-body); position: relative; z-index: 20;">
            <div class="page-header flex justify-between items-center" style="margin-bottom: var(--space-4);">
              <div>
                <h1 class="page-title">❓ Ngân hàng câu hỏi</h1>
                <p class="page-subtitle">Tạo và quản lý bộ câu hỏi ôn tập</p>
              </div>
              <div class="flex gap-3">
                <button class="sidebar-toggle" onclick="TeacherDashboard.toggleSidebar()">☰</button>
                <button class="btn btn-outline btn-sm" onclick="TeacherQuestions.showGroupModal()" style="border-color: var(--accent-purple); color: var(--accent-purple);">📋 Tạo nhóm câu hỏi</button>
                <button class="btn btn-primary btn-sm" onclick="TeacherQuestions.showCreateModal()">+ Tạo câu hỏi</button>
              </div>
            </div>
            
            <div class="card bg-surface p-4 flex gap-4" style="align-items: flex-end; margin-bottom: 0;">
              <div class="form-group mb-0" style="flex: 1.5;">
                <label class="form-label text-muted" style="font-size: 0.75rem; margin-bottom: 0.25rem; font-weight: 700; text-transform: uppercase;">🔍 Tìm kiếm</label>
                <div style="position: relative;">
                  <input type="text" class="form-input" id="filter-search" placeholder="Nội dung câu hỏi..." oninput="TeacherQuestions.onFilterChange()" style="padding-left: 36px;">
                  <span style="position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--text-muted); font-size: 0.9rem;">🔎</span>
                </div>
              </div>
              <div class="form-group mb-0" style="flex: 1;">
                <label class="form-label text-muted" style="font-size: 0.75rem; margin-bottom: 0.25rem; font-weight: 700; text-transform: uppercase;">📚 Môn học</label>
                <select class="form-select" id="filter-subject" onchange="TeacherQuestions.onFilterChange()">
                  <option value="">-- Tất cả --</option>
                </select>
              </div>
              <div class="form-group mb-0" style="flex: 1;">
                <label class="form-label text-muted" style="font-size: 0.75rem; margin-bottom: 0.25rem; font-weight: 700; text-transform: uppercase;">🏁 Kỳ thi</label>
                <select class="form-select" id="filter-examPeriod" onchange="TeacherQuestions.onFilterChange()">
                  <option value="">-- Tất cả --</option>
                </select>
              </div>
            </div>
          </div> <!-- Close .questions-sticky-top -->
          
          <div id="questions-container" style="flex: 1; overflow-y: auto; padding-bottom: var(--space-8); padding-top: 0; margin-top: var(--space-4);">
            <div class="skeleton" style="height: 300px;"></div>
          </div>
        </div> <!-- Close .main-content -->
      </div> <!-- Close .layout-admin -->

      <!-- Question Modal -->
      <div class="modal-overlay" id="question-modal" style="display: none;" onclick="TeacherQuestions.closeModal()">
        <div class="modal" style="max-width: 800px; width: 95%;" onclick="event.stopPropagation()">
          <div class="modal-header">
            <h3 id="question-modal-title">Tạo câu hỏi mới</h3>
            <button class="modal-close" onclick="TeacherQuestions.closeModal()">✕</button>
          </div>
          <div class="modal-body">
            <form id="question-form" onsubmit="event.preventDefault(); TeacherQuestions.saveQuestion();">
              <input type="hidden" id="question-id">
              
              <div class="grid-3 mb-4">
                <div class="form-group">
                  <label class="form-label">Môn học *</label>
                  <select class="form-select" id="question-subjectId" required></select>
                </div>
                <div class="form-group">
                  <label class="form-label">Kỳ thi *</label>
                  <select class="form-select" id="question-examPeriodId" required></select>
                </div>
                <div class="form-group">
                  <label class="form-label">Độ khó *</label>
                  <select class="form-select" id="question-difficulty" required>
                    <option value="easy">Dễ</option>
                    <option value="medium">Trung bình</option>
                    <option value="hard">Khó</option>
                  </select>
                </div>
              </div>

              <div class="grid-2 mb-4">
                <div class="form-group">
                  <label class="form-label">Dạng câu hỏi *</label>
                  <select class="form-select" id="question-type" required onchange="TeacherQuestions.onTypeChange()">
                    <option value="multiple_choice">Trắc nghiệm nhiều lựa chọn</option>
                    <option value="true_false">Trắc nghiệm Đúng/Sai</option>
                    <option value="fill_blank">Tự điền từ (Tự luận)</option>
                    <option value="matching">Ghép nối (Nối từ)</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Trạng thái *</label>
                  <select class="form-select" id="question-status" required>
                    <option value="active">Hoạt động</option>
                    <option value="inactive">Tắt</option>
                  </select>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">Nội dung câu hỏi *</label>
                <textarea class="form-input" id="question-text" rows="3" required></textarea>
              </div>
              
              <div class="form-group">
                <label class="form-label">Hình ảnh minh hoạ (URL hoặc File)</label>
                <div style="display: flex; gap: var(--space-2);">
                  <input type="text" class="form-input flex-1" id="question-image" placeholder="https://drive.google.com/... (URL)">
                  <input type="file" id="question-image-file" accept="image/*" style="display:none" onchange="TeacherQuestions.onImageSelected(this)">
                  <button type="button" class="btn btn-outline" style="white-space: nowrap;" onclick="document.getElementById('question-image-file').click()">📂 Tại máy</button>
                </div>
                <div id="image-preview-container" style="margin-top: var(--space-2); display: none; position: relative; width: fit-content;">
                  <img id="image-preview" src="" style="max-height: 100px; border-radius: 4px; border: 1px solid var(--border);" alt="Preview">
                  <button type="button" class="btn btn-ghost btn-sm text-danger" style="position: absolute; top: -10px; right: -10px; background: white; border-radius: 50%; box-shadow: 0 2px 4px rgba(0,0,0,0.1);" onclick="TeacherQuestions.clearImageFile()">✕</button>
                </div>
              </div>

              <!-- Media (Audio/Video) Section -->
              <div class="mb-4" style="background: var(--bg-main); border-radius: var(--radius-lg); padding: var(--space-4); border: 1px solid var(--border-light);">
                <div class="flex items-center gap-2 mb-4">
                  <div style="width:28px; height:28px; border-radius:6px; background: hsla(250, 84%, 54%, 0.1); display:flex; align-items:center; justify-content:center; color: var(--primary); font-size:1rem;">🎵</div>
                  <h4 style="margin: 0; font-size: var(--font-size-md); font-weight: 600;">Đa phương tiện (Audio / Video)</h4>
                  <span class="badge" style="background: var(--info-bg); color: var(--info); font-size: 0.7rem; margin-left: auto;">Tùy chọn</span>
                </div>
                <div class="flex gap-2 mb-3" id="question-media-source-tabs">
                  <button type="button" class="btn btn-sm btn-outline btn-pill media-tab active" data-tab="link" onclick="TeacherQuestions.switchMediaTab('link', 'question')" style="font-size: 0.8rem;">🔗 Dán link</button>
                  <button type="button" class="btn btn-sm btn-outline btn-pill media-tab" data-tab="upload" onclick="TeacherQuestions.switchMediaTab('upload', 'question')" style="font-size: 0.8rem;">📂 Upload</button>
                </div>
                <div id="question-media-link-panel">
                  <input type="text" class="form-input" id="question-mediaUrl" placeholder="YouTube, Google Drive, OneDrive, hoặc link trực tiếp .mp3/.mp4">
                  <p class="text-muted" style="font-size: 0.7rem; margin-top: var(--space-1);">Hỗ trợ: YouTube • Google Drive • OneDrive • Link trực tiếp (.mp3, .mp4, .wav, .webm)</p>
                </div>
                <div id="question-media-upload-panel" style="display:none;">
                  <input type="file" id="question-media-file" accept="audio/*,video/*" style="display:none" onchange="TeacherQuestions.onMediaFileSelected(this, 'question')">
                  <button type="button" class="btn btn-outline w-full" onclick="document.getElementById('question-media-file').click()" style="border-style: dashed; padding: var(--space-4);">
                    📁 Chọn file Audio (.mp3, .wav) hoặc Video (.mp4, .webm)
                  </button>
                  <div id="question-media-file-info" style="display:none; margin-top: var(--space-2); font-size: 0.85rem;" class="flex items-center gap-2">
                    <span id="question-media-file-name" class="font-semibold"></span>
                    <button type="button" class="btn btn-ghost btn-sm text-danger" onclick="TeacherQuestions.clearMediaFile('question')">✕</button>
                  </div>
                </div>
                <div id="media-preview" style="margin-top: var(--space-3);"></div>
              </div>

              <div class="card bg-surface mb-4" style="border: 1px solid var(--border-light); box-shadow: var(--shadow-sm); padding: var(--space-4);">
                <div class="flex justify-between items-center mb-4">
                  <h4 id="options-title" style="margin: 0; font-size: var(--font-size-md); font-weight: 600;">Tùy chọn trả lời (Đánh dấu ✔ vào đáp án ĐÚNG)</h4>
                </div>
                <div id="options-container" class="flex flex-col stagger-children" style="gap: var(--space-2);">
                  <!-- Dynamic options injected here -->
                </div>
                <button type="button" class="btn btn-soft-primary w-full mt-4 flex items-center justify-center gap-2 animate-fade-in-up" onclick="TeacherQuestions.addOption()" id="btn-add-option">
                  <svg style="width:18px;height:18px;" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
                  Thêm lựa chọn
                </button>
              </div>

              <div class="form-group">
                <label class="form-label">Giải thích đáp án</label>
                <textarea class="form-input" id="question-explanation" rows="2" placeholder="Giải thích vì sao đúng..."></textarea>
              </div>
              
              <div class="form-group">
                <label class="form-label">Gợi ý cách làm</label>
                <input type="text" class="form-input" id="question-hint" placeholder="Gợi ý...">
              </div>

              <div class="modal-footer mt-6">
                <button type="button" class="btn btn-ghost" onclick="TeacherQuestions.closeModal()">Hủy</button>
                <button type="submit" class="btn btn-primary" id="question-submit-btn">
                  <svg style="width:18px;height:18px;" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                  Lưu câu hỏi
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- Group Question Modal -->
      <div class="modal-overlay" id="group-modal" style="display: none;" onclick="TeacherQuestions.closeGroupModal()">
        <div class="modal" style="max-width: 900px; width: 95%; max-height: 90vh; overflow-y: auto;" onclick="event.stopPropagation()">
          <div class="modal-header">
            <h3>📋 Tạo nhóm câu hỏi chùm</h3>
            <button class="modal-close" onclick="TeacherQuestions.closeGroupModal()">✕</button>
          </div>
          <div class="modal-body">
            <form id="group-form" onsubmit="event.preventDefault(); TeacherQuestions.saveQuestionGroup();">
              <input type="hidden" id="group-id" value="">
              <!-- Group Header -->
              <div class="mb-5" style="background: var(--surface); border: 1px solid var(--border-light); border-left: 4px solid var(--primary); border-radius: var(--radius-lg); padding: var(--space-6); box-shadow: var(--shadow-sm);">
                <div class="flex items-center gap-3 mb-5">
                  <div style="width:36px; height:36px; border-radius:8px; background: hsla(250, 84%, 54%, 0.1); display:flex; align-items:center; justify-content:center; color: var(--primary); font-size:1.1rem;">📋</div>
                  <h4 style="margin:0; font-weight:700; font-size: 1.1rem; color: var(--text-primary);">Đề bài chung (Context)</h4>
                </div>
                <div class="grid-3 mb-5" style="gap: var(--space-6);">
                  <div class="form-group">
                    <label class="form-label">Môn học *</label>
                    <select class="form-select" id="group-subjectId" required></select>
                  </div>
                  <div class="form-group">
                    <label class="form-label">Kỳ thi *</label>
                    <select class="form-select" id="group-examPeriodId" required></select>
                  </div>
                  <div class="form-group">
                    <label class="form-label">Độ khó *</label>
                    <select class="form-select" id="group-difficulty" required>
                      <option value="easy">Dễ</option>
                      <option value="medium">Trung bình</option>
                      <option value="hard">Khó</option>
                    </select>
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label">Nội dung đề bài chung *</label>
                  <textarea class="form-input" id="group-context-text" rows="4" required placeholder="VD: Biểu đồ cột kép biểu diễn sĩ số các lớp khối 6..."></textarea>
                </div>
                <div class="mb-2" style="background: var(--bg-main); border-radius: var(--radius-lg); padding: var(--space-4); border: 1px solid var(--border-light);">
                  <div class="flex items-center gap-2 mb-4">
                    <div style="width:28px; height:28px; border-radius:6px; background: hsla(250, 84%, 54%, 0.1); display:flex; align-items:center; justify-content:center; color: var(--primary); font-size:1rem;">🎵</div>
                    <h4 style="margin: 0; font-size: var(--font-size-md); font-weight: 600;">Đa phương tiện (Audio / Video)</h4>
                    <span class="badge" style="background: var(--info-bg); color: var(--info); font-size: 0.7rem; margin-left: auto;">Tùy chọn</span>
                  </div>
                  <div class="flex gap-2 mb-3" id="group-media-source-tabs">
                    <button type="button" class="btn btn-sm btn-outline btn-pill media-tab active" data-tab="link" onclick="TeacherQuestions.switchMediaTab('link', 'group')" style="font-size: 0.8rem;">🔗 Dán link</button>
                    <button type="button" class="btn btn-sm btn-outline btn-pill media-tab" data-tab="upload" onclick="TeacherQuestions.switchMediaTab('upload', 'group')" style="font-size: 0.8rem;">📂 Upload</button>
                  </div>
                  <div id="group-media-link-panel">
                    <input type="text" class="form-input" id="group-mediaUrl" placeholder="YouTube, Google Drive, OneDrive, hoặc link trực tiếp .mp3/.mp4">
                    <p class="text-muted" style="font-size: 0.7rem; margin-top: var(--space-1);">Hỗ trợ: YouTube • Google Drive • OneDrive • Link trực tiếp (.mp3, .mp4, .wav, .webm)</p>
                  </div>
                  <div id="group-media-upload-panel" style="display:none;">
                    <input type="file" id="group-media-file" accept="audio/*,video/*" style="display:none" onchange="TeacherQuestions.onMediaFileSelected(this, 'group')">
                    <button type="button" class="btn btn-outline w-full" onclick="document.getElementById('group-media-file').click()" style="border-style: dashed; padding: var(--space-4);">
                      📁 Chọn file Audio (.mp3, .wav) hoặc Video (.mp4, .webm)
                    </button>
                    <div id="group-media-file-info" style="display:none; margin-top: var(--space-2); font-size: 0.85rem;" class="flex items-center gap-2">
                      <span id="group-media-file-name" class="font-semibold"></span>
                      <button type="button" class="btn btn-ghost btn-sm text-danger" onclick="TeacherQuestions.clearMediaFile('group')">✕</button>
                    </div>
                  </div>
                  <div id="group-media-preview" style="margin-top: var(--space-3);"></div>
                </div>
              </div>

              <!-- Child Questions -->
              <div class="flex justify-between items-center mb-4 mt-2">
                <h4 style="margin:0; font-weight:700; font-size: 1.1rem; color: var(--text-primary); display: flex; align-items: center; gap: 8px;">
                  <span style="font-size: 1.2rem;">📝</span> Các câu hỏi con
                </h4>
              </div>
              <div id="group-children-container">
                <!-- Dynamic children injected here -->
              </div>
              <button type="button" class="btn btn-soft-primary w-full mt-3 flex items-center justify-center gap-2" onclick="TeacherQuestions.addGroupChild()">
                <svg style="width:18px;height:18px;" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
                Thêm câu hỏi con
              </button>

              <div class="modal-footer mt-6">
                <button type="button" class="btn btn-ghost" onclick="TeacherQuestions.closeGroupModal()">Hủy</button>
                <button type="submit" class="btn btn-primary" id="group-submit-btn">
                  <svg style="width:18px;height:18px;" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                  Lưu nhóm câu hỏi
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
      <div class="sidebar-backdrop" id="sidebar-backdrop" onclick="TeacherDashboard.toggleSidebar()"></div>
    `;
  },

  async afterRender(params = {}) {
    TeacherDashboard.restoreCollapseState();
    if (params.subjectId) this.currentFilters.subjectId = params.subjectId;
    
    try {
      const [questions, subjects, examPeriods] = await Promise.all([
        Api.get('getQuestions', {}),
        Api.get('getSubjects', {}),
        Api.get('getExamPeriods', {})
      ]);
      this.questions = questions;
      this.subjects = subjects.filter(s => s.status === 'active');
      this.examPeriods = examPeriods.filter(ep => ep.status === 'active');
      
      this._renderDropdowns();
      this.applyFilters();
    } catch (e) {
      Toast.error('Không thể tải dữ liệu câu hỏi', 'Lỗi');
    }
  },

  onFilterChange() {
    this.currentFilters.subjectId = document.getElementById('filter-subject').value;
    this.currentFilters.examPeriodId = document.getElementById('filter-examPeriod').value;
    this.currentFilters.searchQuery = document.getElementById('filter-search')?.value.toLowerCase().trim() || '';
    this.applyFilters();
  },
  
  applyFilters() {
    this.filteredQuestions = this.questions.filter(q => {
      if (this.currentFilters.subjectId && q.subjectId !== this.currentFilters.subjectId) return false;
      if (this.currentFilters.examPeriodId && q.examPeriodId !== this.currentFilters.examPeriodId) return false;
      if (this.currentFilters.searchQuery && !(q.questionText || '').toLowerCase().includes(this.currentFilters.searchQuery)) return false;
      return true;
    });
    this._renderQuestions();
  },

  _renderDropdowns() {
    const sjSelect = document.getElementById('question-subjectId');
    const epSelect = document.getElementById('question-examPeriodId');
    const filterSj = document.getElementById('filter-subject');
    const filterEp = document.getElementById('filter-examPeriod');
    
    const subjectOpts = this.subjects.map(s => `<option value="${s.id}">${Utils.escapeHTML(s.name)} (Khối ${s.gradeLevel})</option>`).join('');
    const periodOpts = this.examPeriods.map(e => `<option value="${e.id}">${Utils.escapeHTML(e.name)} (Khối ${e.gradeLevel})</option>`).join('');

    if (sjSelect) sjSelect.innerHTML = subjectOpts;
    if (epSelect) epSelect.innerHTML = periodOpts;
    
    // For Filters, preserve the empty 'All' option
    if (filterSj) {
      filterSj.innerHTML = '<option value="">-- Tất cả --</option>' + subjectOpts;
      filterSj.value = this.currentFilters.subjectId;
    }
    if (filterEp) {
      filterEp.innerHTML = '<option value="">-- Tất cả --</option>' + periodOpts;
      filterEp.value = this.currentFilters.examPeriodId;
    }
  },

  _renderQuestions() {
    const container = document.getElementById('questions-container');
    if (!container) return;

    if (this.filteredQuestions.length === 0) {
      container.innerHTML = `
        <div class="empty-state p-8">
          <div class="empty-state-icon">❓</div>
          <div class="empty-state-title">Chưa có câu hỏi nào</div>
          <div class="empty-state-text">Không tìm thấy câu hỏi phù hợp với bộ lọc.</div>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="table-container card pb-0 mb-0" style="border: 1px solid var(--border-light); overflow: visible; position: relative;">
        <table class="table" style="width: 100%; border-collapse: separate; border-spacing: 0;">
          <thead style="position: sticky; top: -1px; z-index: 15; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
            <tr>
              <th style="background: var(--bg-surface, #ffffff); text-align: center; width: 50px; border-bottom: 2px solid var(--border-light); font-weight: 800; font-size: 0.85rem; padding: var(--space-4);">#</th>
              <th style="background: var(--bg-surface, #ffffff); width: 160px; border-bottom: 2px solid var(--border-light); font-weight: 800; font-size: 0.85rem; padding: var(--space-4);">Môn học</th>
              <th style="background: var(--bg-surface, #ffffff); width: auto; border-bottom: 2px solid var(--border-light); font-weight: 800; font-size: 0.85rem; padding: var(--space-4);">Nội dung câu hỏi</th>
              <th style="background: var(--bg-surface, #ffffff); text-align: left; width: 160px; border-bottom: 2px solid var(--border-light); font-weight: 800; font-size: 0.85rem; padding: var(--space-4);">Định dạng</th>
              <th style="background: var(--bg-surface, #ffffff); text-align: center; width: 100px; border-bottom: 2px solid var(--border-light); font-weight: 800; font-size: 0.85rem; padding: var(--space-4);">Độ khó</th>
              <th style="background: var(--bg-surface, #ffffff); text-align: center; width: 140px; border-bottom: 2px solid var(--border-light); font-weight: 800; font-size: 0.85rem; padding: var(--space-4);">Tuỳ chọn</th>
            </tr>
          </thead>
          <tbody style="background: var(--bg-surface, #ffffff);">
            ${this.filteredQuestions.map((q, i) => {
              const subjectName = this.subjects.find(s => s.id === q.subjectId)?.name || q.subjectId;
              const periodName = this.examPeriods.find(ep => ep.id === q.examPeriodId)?.name || '';
              // Determine media/group indicators
              const mediaIcon = q.mediaType === 'audio' ? '🎵' : q.mediaType === 'video' ? '🎬' : (q.mediaUrl ? '🎵' : '');
              const isGroupParent = q.type === 'group_context';
              const isChild = !!q.parentId;
              const childCount = isGroupParent ? this.filteredQuestions.filter(c => c.parentId === q.id).length : 0;
              const childClass = isChild ? `child-of-${q.parentId}` : '';
              const rowStyle = isChild ? `background: var(--primary-bg); display: none;` : (isGroupParent ? `background: linear-gradient(135deg, hsla(260,60%,60%,0.06), hsla(260,60%,60%,0.02));` : '');
              const expandBtn = isGroupParent ? `<button type="button" class="btn btn-ghost btn-sm" style="padding: 0; min-width: 24px; height: 24px; margin-right: 4px;" onclick="TeacherQuestions.toggleGroup('${q.id}', this)" title="Mở rộng/Thu gọn">➕</button>` : '';
              return `
              <tr class="${childClass}" style="${rowStyle}">
                <td class="text-muted text-center" style="padding: var(--space-4); white-space: nowrap;">
                  ${expandBtn}
                  ${isChild ? '↳' : (i + 1)}
                </td>
                <td style="padding: var(--space-4);">
                  <div class="font-semibold" style="color: var(--primary); font-size: var(--font-size-sm);">${Utils.escapeHTML(subjectName)}</div>
                  <div class="text-muted" style="font-size: 0.70rem;">${Utils.escapeHTML(periodName)}</div>
                </td>
                <td style="padding: var(--space-4);">
                  <div style="font-weight: 600; color: var(--text-primary); line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;" title="${Utils.escapeHTML(q.questionText)}">
                    ${isGroupParent ? '<span style="display:inline-flex; align-items:center; gap:3px; padding:1px 8px; background:linear-gradient(135deg, var(--primary), var(--accent-purple)); color:#fff; border-radius:10px; font-size:0.65rem; font-weight:700; margin-right:6px; vertical-align:middle;">📋 Nhóm (' + childCount + ' câu)</span>' : ''}
                    ${isChild ? '<span style="color:var(--accent-purple); font-size:0.75rem; margin-right:4px;">↳</span>' : ''}
                    ${q.questionImage ? '<span title="Có hình ảnh" style="margin-right: 4px;">🖼️</span>' : ''}
                    ${mediaIcon ? '<span title="Có media" style="margin-right: 4px;">' + mediaIcon + '</span>' : ''}
                    ${Utils.escapeHTML(q.questionText)}
                  </div>
                </td>
                <td style="padding: var(--space-4);">
                  <span class="badge" style="background: ${isGroupParent ? 'linear-gradient(135deg, var(--primary), var(--accent-purple))' : 'var(--bg-main)'}; color: ${isGroupParent ? '#fff' : 'var(--text-secondary)'}; border: ${isGroupParent ? 'none' : '1px solid var(--border-light)'};">
                    ${CONFIG.QUESTION_TYPE_LABELS[q.type] || q.type}
                  </span>
                </td>
                <td class="text-center" style="padding: var(--space-4);">
                  <span class="badge ${q.difficulty === 'easy' ? 'badge-success' : q.difficulty === 'hard' ? 'badge-danger' : 'badge-warning'}" style="font-weight: 800; font-size: 0.75rem;">
                    ${CONFIG.DIFFICULTY_LABELS[q.difficulty] || q.difficulty}
                  </span>
                </td>
                <td style="padding: var(--space-4);">
                  <div class="flex gap-2 justify-center">
                    ${isGroupParent ? `<button class="btn btn-ghost btn-sm" style="color: var(--info);" onclick="TeacherQuestions.editGroup('${q.id}')">✏️ Sửa</button>` : `<button class="btn btn-ghost btn-sm" style="color: var(--info);" onclick="TeacherQuestions.editQuestion('${q.id}')">✏️ Sửa</button>`}
                    <button class="btn btn-ghost btn-sm" style="color: var(--danger);" title="Xóa" onclick="TeacherQuestions.deleteQuestion('${q.id}')">
                      <svg style="width:18px;height:18px" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                  </div>
                </td>
              </tr>
            `}).join('')}
          </tbody>
        </table>
      </div>
      </div>
    `;
  },

  toggleGroup(parentId, btn) {
    const children = document.querySelectorAll(`.child-of-${parentId}`);
    let isHidden = true;
    if (children.length > 0) {
      isHidden = children[0].style.display === 'none';
      children.forEach(c => c.style.display = isHidden ? '' : 'none');
    }
    btn.textContent = isHidden ? '➖' : '➕';
  },

  renderOptionsUI(options) {
    const container = document.getElementById('options-container');
    container.innerHTML = options.map((opt, idx) => {
      const letter = String.fromCharCode(65 + idx);
      return `
      <div class="flex items-center gap-2 option-row animate-fade-in-up">
        <label style="width:28px; height:28px; display:flex; align-items:center; justify-content:center; background:var(--surface-hover); border-radius:50%; cursor:pointer;">
          <input type="radio" name="isCorrect" value="${idx}" ${opt.isCorrect ? 'checked' : ''} style="transform: scale(1.2); cursor: pointer; margin: 0;">
        </label>
        <input type="text" class="form-input flex-1 option-text" style="font-size: 0.9rem;" value="${Utils.escapeHTML(opt.text || '')}" placeholder="Đáp án ${letter}" required>
        <button type="button" class="btn btn-ghost btn-sm text-danger" title="Xóa đáp án" onclick="this.closest('.option-row').remove()">✕</button>
      </div>
      `;
    }).join('');
  },

  renderTrueFalseUI(options) {
    const container = document.getElementById('options-container');
    container.innerHTML = options.map((opt, idx) => `
      <div class="flex flex-col gap-2 p-3 border rounded-xl option-row w-full animate-fade-in-up" style="background: var(--surface); box-shadow: var(--shadow-sm); border-color: var(--border-light); grid-column: span 2;">
        <div class="flex items-center gap-3">
          <input type="text" class="form-input flex-1 option-text border-0 bg-transparent px-2 font-medium" style="box-shadow: none; font-size: var(--font-size-md);" value="${Utils.escapeHTML(opt.text || '')}" placeholder="Nhập mệnh đề (ý) ${idx + 1}" required>
          <div class="flex border rounded-lg overflow-hidden" style="flex-shrink: 0; background: var(--bg-main); border-color: var(--border-light);">
            <label class="flex items-center cursor-pointer transition-colors" style="padding: 6px 16px; background: ${opt.isCorrect === true ? 'var(--success)' : 'transparent'};">
              <input type="radio" class="tf-radio hidden" name="isCorrect_${idx}_${Date.now()}" value="true" ${opt.isCorrect === true ? 'checked' : ''} onchange="this.parentElement.style.background='var(--success)'; this.parentElement.querySelector('span').style.color='white'; this.parentElement.nextElementSibling.nextElementSibling.style.background='transparent'; this.parentElement.nextElementSibling.nextElementSibling.querySelector('span').style.color='var(--text-main)';">
              <span style="color: ${opt.isCorrect === true ? 'white' : 'var(--text-main)'}; font-weight: 500; font-size: 0.875rem;">Đúng</span>
            </label>
            <div style="width: 1px; background: var(--border-light);"></div>
            <label class="flex items-center cursor-pointer transition-colors" style="padding: 6px 16px; background: ${opt.isCorrect === false ? 'var(--danger)' : 'transparent'};">
              <input type="radio" class="tf-radio hidden" name="isCorrect_${idx}_${Date.now()}" value="false" ${opt.isCorrect === false ? 'checked' : ''} onchange="this.parentElement.style.background='var(--danger)'; this.parentElement.querySelector('span').style.color='white'; this.parentElement.previousElementSibling.previousElementSibling.style.background='transparent'; this.parentElement.previousElementSibling.previousElementSibling.querySelector('span').style.color='var(--text-main)';">
              <span style="color: ${opt.isCorrect === false ? 'white' : 'var(--text-main)'}; font-weight: 500; font-size: 0.875rem;">Sai</span>
            </label>
          </div>
          <button type="button" class="btn btn-ghost text-danger flex items-center justify-center rounded-full p-0" style="width: 32px; height: 32px; flex-shrink: 0;" title="Xóa" onclick="this.parentElement.parentElement.remove()">
            <svg style="width:18px;height:18px;" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
          </button>
        </div>
        <div class="mt-1 pl-2 pr-10">
          <input type="text" class="form-input w-full explanation-text text-sm rounded-lg" style="background: var(--bg-main); border-color: var(--border-light); padding: 8px 12px;" value="${Utils.escapeHTML(opt.explanation || '')}" placeholder="Giải thích cho mệnh đề này (tùy chọn)">
        </div>
      </div>
    `).join('');
  },

  renderMatchingUI(pairs) {
    const container = document.getElementById('options-container');
    container.innerHTML = pairs.map((p, idx) => `
      <div class="flex items-center gap-3 p-3 border rounded-xl option-row w-full animate-fade-in-up" style="grid-column: span 2; background: var(--surface); box-shadow: var(--shadow-sm); border-color: var(--border-light);">
        <input type="text" class="form-input flex-1 left-text border-0 bg-surface-hover px-3 rounded-lg" value="${Utils.escapeHTML(p.left || '')}" placeholder="Bắt đầu nhập nội dung bên trái ${idx + 1}" required>
        <div class="flex items-center justify-center bg-primary-light text-primary rounded-full" style="width: 32px; height: 32px; flex-shrink: 0;">
          <svg style="width:16px;height:16px;" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
        </div>
        <input type="text" class="form-input flex-1 right-text border-0 bg-surface-hover px-3 rounded-lg" value="${Utils.escapeHTML(p.right || '')}" placeholder="Kết nối với đáp án bên phải ${idx + 1}" required>
        <button type="button" class="btn btn-ghost text-danger flex items-center justify-center rounded-full p-0" style="width: 32px; height: 32px;" title="Xóa" onclick="this.parentElement.remove()">
          <svg style="width:18px;height:18px;" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
        </button>
      </div>
    `).join('');
  },

  addOption() {
    const type = document.getElementById('question-type').value;
    const container = document.getElementById('options-container');
    if (type === 'matching') {
      const idx = container.querySelectorAll('.option-row').length;
      const div = document.createElement('div');
      div.className = "flex items-center gap-3 p-3 border rounded-xl option-row w-full animate-fade-in-up";
      div.style.gridColumn = "span 2";
      div.style.background = "var(--surface)";
      div.style.boxShadow = "var(--shadow-sm)";
      div.style.borderColor = "var(--border-light)";
      div.innerHTML = `
        <input type="text" class="form-input flex-1 left-text border-0 bg-surface-hover px-3 rounded-lg" placeholder="Bắt đầu nhập nội dung bên trái ${idx + 1}" required>
        <div class="flex items-center justify-center bg-primary-light text-primary rounded-full" style="width: 32px; height: 32px; flex-shrink: 0;">
          <svg style="width:16px;height:16px;" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
        </div>
        <input type="text" class="form-input flex-1 right-text border-0 bg-surface-hover px-3 rounded-lg" placeholder="Kết nối với đáp án bên phải ${idx + 1}" required>
        <button type="button" class="btn btn-ghost text-danger flex items-center justify-center rounded-full p-0" style="width: 32px; height: 32px;" title="Xóa" onclick="this.parentElement.remove()">
          <svg style="width:18px;height:18px;" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
        </button>
      `;
      container.appendChild(div);
    } else if (type === 'true_false') {
      const idx = container.querySelectorAll('.option-row').length;
      const ts = Date.now();
      const div = document.createElement('div');
      div.className = "flex flex-col gap-2 p-3 border rounded-xl option-row w-full animate-fade-in-up";
      div.style.gridColumn = "span 2";
      div.style.background = "var(--surface)";
      div.style.boxShadow = "var(--shadow-sm)";
      div.style.borderColor = "var(--border-light)";
      div.innerHTML = `
        <div class="flex items-center gap-3">
          <input type="text" class="form-input flex-1 option-text border-0 bg-transparent px-2 font-medium" style="box-shadow: none; font-size: var(--font-size-md);" placeholder="Nhập mệnh đề (ý) ${idx + 1}" required>
          <div class="flex border rounded-lg overflow-hidden" style="flex-shrink: 0; background: var(--bg-main); border-color: var(--border-light);">
            <label class="flex items-center cursor-pointer transition-colors" style="padding: 6px 16px; background: transparent;">
              <input type="radio" class="tf-radio hidden" name="isCorrect_${idx}_${ts}" value="true" onchange="this.parentElement.style.background='var(--success)'; this.parentElement.querySelector('span').style.color='white'; this.parentElement.nextElementSibling.nextElementSibling.style.background='transparent'; this.parentElement.nextElementSibling.nextElementSibling.querySelector('span').style.color='var(--text-main)';">
              <span style="color: var(--text-main); font-weight: 500; font-size: 0.875rem;">Đúng</span>
            </label>
            <div style="width: 1px; background: var(--border-light);"></div>
            <label class="flex items-center cursor-pointer transition-colors" style="padding: 6px 16px; background: transparent;">
              <input type="radio" class="tf-radio hidden" name="isCorrect_${idx}_${ts}" value="false" onchange="this.parentElement.style.background='var(--danger)'; this.parentElement.querySelector('span').style.color='white'; this.parentElement.previousElementSibling.previousElementSibling.style.background='transparent'; this.parentElement.previousElementSibling.previousElementSibling.querySelector('span').style.color='var(--text-main)';">
              <span style="color: var(--text-main); font-weight: 500; font-size: 0.875rem;">Sai</span>
            </label>
          </div>
          <button type="button" class="btn btn-ghost text-danger flex items-center justify-center rounded-full p-0" style="width: 32px; height: 32px; flex-shrink: 0;" title="Xóa" onclick="this.parentElement.parentElement.remove()">
            <svg style="width:18px;height:18px;" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
          </button>
        </div>
        <div class="mt-1 pl-2 pr-10">
          <input type="text" class="form-input w-full explanation-text text-sm rounded-lg" style="background: var(--bg-main); border-color: var(--border-light); padding: 8px 12px;" placeholder="Giải thích cho mệnh đề này (tùy chọn)">
        </div>
      `;
      container.appendChild(div);
    } else {
      const idx = container.querySelectorAll('.option-row').length;
      const letter = String.fromCharCode(65 + idx);
      const div = document.createElement('div');
      div.className = "flex items-center gap-2 option-row animate-fade-in-up";
      div.innerHTML = `
        <label style="width:28px; height:28px; display:flex; align-items:center; justify-content:center; background:var(--surface-hover); border-radius:50%; cursor:pointer;">
          <input type="radio" name="isCorrect" value="${idx}" style="transform: scale(1.2); cursor: pointer; margin: 0;">
        </label>
        <input type="text" class="form-input flex-1 option-text" style="font-size: 0.9rem;" placeholder="Đáp án ${letter}" required>
        <button type="button" class="btn btn-ghost btn-sm text-danger" title="Xóa đáp án" onclick="this.closest('.option-row').remove()">✕</button>
      `;
      container.appendChild(div);
    }
  },

  onTypeChange() {
    const type = document.getElementById('question-type').value;
    const btnAdd = document.getElementById('btn-add-option');
    const container = document.getElementById('options-container');
    const title = document.getElementById('options-title');
    
    if (type === 'true_false') {
      btnAdd.style.display = 'inline-block';
      if(title) title.textContent = 'Các mệnh đề (Chọn Đúng hoặc Sai cho mỗi ý)';
      this.renderTrueFalseUI([
        { text: "", isCorrect: null, explanation: "" },
        { text: "", isCorrect: null, explanation: "" },
        { text: "", isCorrect: null, explanation: "" },
        { text: "", isCorrect: null, explanation: "" }
      ]);
    } else if (type === 'multiple_choice') {
      btnAdd.style.display = 'inline-block';
      if(title) title.textContent = 'Tùy chọn trả lời (Đánh dấu ✔ vào đáp án ĐÚNG)';
      this.renderOptionsUI([
        { text: "", isCorrect: true },
        { text: "", isCorrect: false },
        { text: "", isCorrect: false },
        { text: "", isCorrect: false }
      ]);
    } else if (type === 'fill_blank') {
      btnAdd.style.display = 'none';
      if(title) title.textContent = 'Đáp án đúng (Điền từ)';
      container.innerHTML = `
        <div class="form-group w-full" style="grid-column: span 2; opacity: 1; animation: none;">
          <textarea class="form-input" id="question-correct-answer" rows="2" placeholder="Nhập đáp án chính xác... (ví dụ: -15,286)" required></textarea>
        </div>
      `;
    } else if (type === 'matching') {
      btnAdd.style.display = 'inline-block';
      if(title) title.textContent = 'Các cặp ghép nối (Cột trái - Cột phải)';
      this.renderMatchingUI([
        { left: "", right: "" },
        { left: "", right: "" },
        { left: "", right: "" }
      ]);
    }
  },

  showCreateModal() {
    document.getElementById('question-id').value = '';
    document.getElementById('question-form').reset();
    document.getElementById('question-image').value = '';
    this.clearImageFile();
    this.clearMediaFile('question');
    this.switchMediaTab('link', 'question');
    const mediaUrlEl = document.getElementById('question-mediaUrl');
    if (mediaUrlEl) mediaUrlEl.value = '';
    const mediaPreview = document.getElementById('media-preview');
    if (mediaPreview) mediaPreview.innerHTML = '';
    document.getElementById('question-modal-title').textContent = 'Tạo câu hỏi mới';
    this.onTypeChange(); // Initialize defaults for multiple choice
    document.getElementById('question-modal').style.display = 'flex';
  },

  editQuestion(id) {
    const q = this.questions.find(x => x.id === id);
    if (!q) return;
    document.getElementById('question-id').value = q.id;
    document.getElementById('question-subjectId').value = q.subjectId || '';
    document.getElementById('question-examPeriodId').value = q.examPeriodId || '';
    document.getElementById('question-difficulty').value = q.difficulty || 'medium';
    document.getElementById('question-type').value = q.type || 'multiple_choice';
    document.getElementById('question-status').value = q.status || 'active';
    document.getElementById('question-text').value = q.questionText || '';
    document.getElementById('question-image').value = q.questionImage || '';
    this.clearImageFile();
    this.clearMediaFile();
    
    // Show preview if image URL exists
    if (q.questionImage) {
      document.getElementById('image-preview').src = Utils.getDirectImageUrl(q.questionImage);
      document.getElementById('image-preview-container').style.display = 'block';
    }

    // Populate media URL
    const mediaUrlEl = document.getElementById('question-mediaUrl');
    if (mediaUrlEl) mediaUrlEl.value = q.mediaUrl || '';
    // Show media preview if exists
    const mediaPreview = document.getElementById('media-preview');
    if (mediaPreview && q.mediaUrl) {
      mediaPreview.innerHTML = Utils.renderMediaPlayer(q.mediaUrl, q.mediaType);
    }

    document.getElementById('question-explanation').value = q.explanation || '';
    document.getElementById('question-hint').value = q.hint || '';

    const btnAdd = document.getElementById('btn-add-option');
    if (q.type === 'fill_blank') {
      btnAdd.style.display = 'none';
    } else {
      btnAdd.style.display = 'inline-block';
    }
    
    // Call onTypeChange specifically or set up UI specifically
    const container = document.getElementById('options-container');
    const title = document.getElementById('options-title');
    if (q.type === 'true_false') {
      if(title) title.textContent = 'Các mệnh đề (Chọn Đúng hoặc Sai cho mỗi ý)';
      this.renderTrueFalseUI(q.options && q.options.length ? q.options : []);
    } else if (q.type === 'multiple_choice') {
      if(title) title.textContent = 'Tùy chọn trả lời (Đánh dấu ✔ vào đáp án ĐÚNG)';
      this.renderOptionsUI(q.options && q.options.length ? q.options : []);
    } else if (q.type === 'fill_blank') {
      if(title) title.textContent = 'Đáp án đúng (Điền từ)';
      container.innerHTML = `
        <div class="form-group w-full" style="grid-column: span 2; opacity: 1; animation: none;">
          <textarea class="form-input" id="question-correct-answer" rows="2" placeholder="Nhập đáp án chính xác..." required>${Utils.escapeHTML(q.correctAnswer || '')}</textarea>
        </div>
      `;
    } else if (q.type === 'matching') {
      if(title) title.textContent = 'Các cặp ghép nối (Cột trái - Cột phải)';
      this.renderMatchingUI(q.matchingPairs && q.matchingPairs.length ? q.matchingPairs : []);
    }

    document.getElementById('question-modal-title').textContent = 'Sửa câu hỏi';
    document.getElementById('question-modal').style.display = 'flex';
  },

  closeModal() {
    document.getElementById('question-modal').style.display = 'none';
  },

  async saveQuestion() {
    const id = document.getElementById('question-id').value;
    const t = document.getElementById('question-type').value;
    
    let opts = [];
    let matchingPairs = [];
    let correctAnswer = '';

    if (t === 'multiple_choice') {
      const rows = document.querySelectorAll('#options-container .option-row');
      let hasCorrect = false;
      rows.forEach((row) => {
        const isCorrect = row.querySelector('input[type="radio"]').checked;
        const text = row.querySelector('.option-text').value;
        if (isCorrect) hasCorrect = true;
        opts.push({ text, isCorrect });
      });

      if (opts.length === 0) return Toast.error('Vui lòng thêm ít nhất 2 đáp án!', 'Lỗi');
      if (!hasCorrect) return Toast.error('Vui lòng đánh dấu 1 đáp án đúng!', 'Lỗi');
    } else if (t === 'true_false') {
      const rows = document.querySelectorAll('#options-container .option-row');
      let allHasSelection = true;
      rows.forEach((row) => {
        const trueRadio = row.querySelector('input[value="true"]');
        const falseRadio = row.querySelector('input[value="false"]');
        const text = row.querySelector('.option-text').value.trim();
        const explanation = row.querySelector('.explanation-text').value.trim();
        const isCorrect = trueRadio.checked ? true : (falseRadio.checked ? false : null);
        if (isCorrect === null) allHasSelection = false;
        opts.push({ text, isCorrect, explanation });
      });
      if (opts.length === 0) return Toast.error('Vui lòng thêm ít nhất 1 mệnh đề!', 'Lỗi');
      if (!allHasSelection) return Toast.error('Vui lòng chọn Đúng hoặc Sai cho tất cả các ý!', 'Lỗi');
    } else if (t === 'fill_blank') {
      const ans = document.getElementById('question-correct-answer');
      if (!ans || !ans.value.trim()) return Toast.error('Vui lòng nhập đáp án đúng!', 'Lỗi');
      correctAnswer = ans.value.trim();
    } else if (t === 'matching') {
      const rows = document.querySelectorAll('#options-container .option-row');
      rows.forEach((row) => {
        const left = row.querySelector('.left-text').value.trim();
        const right = row.querySelector('.right-text').value.trim();
        if (left && right) matchingPairs.push({ left, right });
      });
      if (matchingPairs.length < 2) return Toast.error('Vui lòng tạo ít nhất 2 cặp ghép nối!', 'Lỗi');
    }

    // Media URL from link field
    const mediaUrl = document.getElementById('question-mediaUrl')?.value?.trim() || '';

    const data = {
      subjectId: document.getElementById('question-subjectId').value,
      examPeriodId: document.getElementById('question-examPeriodId').value,
      teacherId: Auth.getCurrentUser()?.id || '',
      type: t,
      difficulty: document.getElementById('question-difficulty').value,
      status: document.getElementById('question-status').value,
      questionText: document.getElementById('question-text').value.trim(),
      questionImage: document.getElementById('question-image').value.trim(),
      mediaUrl: mediaUrl,
      explanation: document.getElementById('question-explanation').value.trim(),
      hint: document.getElementById('question-hint').value.trim(),
      options: opts,
      matchingPairs: matchingPairs,
      correctAnswer: correctAnswer
    };

    // Auto-detect mediaType from URL
    if (mediaUrl) {
      const parsed = Utils.parseMediaLink(mediaUrl);
      if (parsed.type === 'audio') data.mediaType = 'audio';
      else if (parsed.type === 'video' || parsed.type === 'iframe') data.mediaType = 'video';
    }

    const btn = document.getElementById('question-submit-btn');
    btn.disabled = true;
    btn.textContent = 'Đang lưu...';

    try {
      if (id) {
        data.id = id;
        await Api.post('updateQuestion', data);
      } else {
        const createRes = await Api.post('createQuestion', data);
        data.id = createRes.id;
      }

      // Handle image upload if a file was selected
      const imageFileInput = document.getElementById('question-image-file');
      if (imageFileInput && imageFileInput.files && imageFileInput.files[0]) {
        btn.textContent = 'Đang tải ảnh...';
        const file = imageFileInput.files[0];
        const base64 = await this.readFileAsBase64(file);
        
        await Api.post('uploadMedia', {
          id: data.id,
          filename: file.name,
          mimeType: file.type,
          base64: base64,
          field: 'questionImage'
        });
      }

      // Handle media file upload if selected
      const mediaFileInput = document.getElementById('question-media-file');
      if (mediaFileInput && mediaFileInput.files && mediaFileInput.files[0]) {
        btn.textContent = 'Đang tải media...';
        const file = mediaFileInput.files[0];
        const base64 = await this.readFileAsBase64(file);
        
        await Api.post('uploadMedia', {
          id: data.id,
          filename: file.name,
          mimeType: file.type,
          base64: base64,
          field: 'mediaUrl'
        });
      }

      Toast.success('Đã lưu câu hỏi!');
      this.closeModal();
      this.afterRender();
    } catch (e) {
      Toast.error(e.message, 'Lỗi lưu dữ liệu');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Lưu câu hỏi';
    }
  },

  async deleteQuestion(id) {
    const isConfirmed = await Utils.confirm(
      'Xóa câu hỏi',
      'Cảnh báo: Bạn có chắc chắn muốn xóa vĩnh viễn câu hỏi này cùng hình ảnh đính kèm (nếu có)? Hành động này không thể được hoàn tác.',
      'danger'
    );
    
    if (!isConfirmed) {
      return;
    }

    try {
      await Api.post('deleteQuestion', { id });
      Toast.success('Đã xóa câu hỏi và dữ liệu liên quan thành công!');
      this.afterRender();
    } catch (e) {
      Toast.error(e.message, 'Lỗi xóa câu hỏi');
    }
  },

  onImageSelected(input) {
    if (input.files && input.files[0]) {
      const reader = new FileReader();
      reader.onload = function(e) {
        document.getElementById('image-preview').src = e.target.result;
        document.getElementById('image-preview-container').style.display = 'block';
        document.getElementById('question-image').value = ''; // clear text input
      }
      reader.readAsDataURL(input.files[0]);
    }
  },

  clearImageFile() {
    const input = document.getElementById('question-image-file');
    if (input) input.value = '';
    const container = document.getElementById('image-preview-container');
    if (container) container.style.display = 'none';
  },

  // --- Media Tab & Upload Handlers ---
  switchMediaTab(tab, prefix = 'question') {
    document.querySelectorAll(`#${prefix}-media-source-tabs .media-tab`).forEach(el => el.classList.remove('active'));
    document.querySelector(`#${prefix}-media-source-tabs .media-tab[data-tab="${tab}"]`)?.classList.add('active');
    document.getElementById(`${prefix}-media-link-panel`).style.display = tab === 'link' ? 'block' : 'none';
    document.getElementById(`${prefix}-media-upload-panel`).style.display = tab === 'upload' ? 'block' : 'none';
  },

  onMediaFileSelected(input, prefix = 'question') {
    if (input.files && input.files[0]) {
      const file = input.files[0];
      document.getElementById(`${prefix}-media-file-name`).textContent = `${file.name} (${(file.size / 1024 / 1024).toFixed(1)} MB)`;
      document.getElementById(`${prefix}-media-file-info`).style.display = 'flex';
      // Clear link input since user chose file upload
      document.getElementById(`${prefix}-mediaUrl`).value = '';
    }
  },

  clearMediaFile(prefix = 'question') {
    const input = document.getElementById(`${prefix}-media-file`);
    if (input) input.value = '';
    const info = document.getElementById(`${prefix}-media-file-info`);
    if (info) info.style.display = 'none';
  },

  // --- Group Question Modal ---
  _groupChildCount: 0,

  showGroupModal() {
    this._groupChildCount = 0;
    document.getElementById('group-form')?.reset();
    document.getElementById('group-id').value = '';
    
    this.clearMediaFile('group');
    this.switchMediaTab('link', 'group');
    const groupMediaUrlEl = document.getElementById('group-mediaUrl');
    if (groupMediaUrlEl) groupMediaUrlEl.value = '';
    const groupMediaPreview = document.getElementById('group-media-preview');
    if (groupMediaPreview) groupMediaPreview.innerHTML = '';

    // Populate dropdowns in group modal
    const sjSelect = document.getElementById('group-subjectId');
    const epSelect = document.getElementById('group-examPeriodId');
    if (sjSelect) sjSelect.innerHTML = this.subjects.map(s => `<option value="${s.id}">${Utils.escapeHTML(s.name)} (Khối ${s.gradeLevel})</option>`).join('');
    if (epSelect) epSelect.innerHTML = this.examPeriods.map(e => `<option value="${e.id}">${Utils.escapeHTML(e.name)} (Khối ${e.gradeLevel})</option>`).join('');
    
    // Add 2 default children
    const container = document.getElementById('group-children-container');
    if (container) container.innerHTML = '';
    this.addGroupChild();
    this.addGroupChild();
    
    const header = document.querySelector('#group-modal .modal-header h3');
    if (header) header.textContent = '📋 Tạo nhóm câu hỏi chùm';
    
    document.getElementById('group-modal').style.display = 'flex';
  },

  editGroup(id) {
    const parent = this.questions.find(q => q.id === id);
    if (!parent) return;
    
    const children = this.questions.filter(q => q.parentId === id).sort((a,b) => new Date(a.createdAt) - new Date(b.createdAt));
    
    this.showGroupModal();
    document.getElementById('group-id').value = parent.id;
    document.getElementById('group-subjectId').value = parent.subjectId || '';
    document.getElementById('group-examPeriodId').value = parent.examPeriodId || '';
    document.getElementById('group-difficulty').value = parent.difficulty || 'medium';
    document.getElementById('group-context-text').value = parent.questionText || '';
    
    if (parent.mediaUrl) {
      document.getElementById('group-mediaUrl').value = parent.mediaUrl;
      const mediaPreview = document.getElementById('group-media-preview');
      if (mediaPreview) mediaPreview.innerHTML = Utils.renderMediaPlayer(parent.mediaUrl, parent.mediaType);
      this.switchMediaTab('link', 'group');
    }
    
    const container = document.getElementById('group-children-container');
    container.innerHTML = '';
    this._groupChildCount = 0;
    
    children.forEach(child => {
      this.addGroupChild(child);
    });
    
    const header = document.querySelector('#group-modal .modal-header h3');
    if (header) header.textContent = '✏️ Sửa nhóm câu hỏi chùm';
  },

  closeGroupModal() {
    document.getElementById('group-modal').style.display = 'none';
  },

  addChildOption(btn) {
    const container = btn.closest('.mb-3').querySelector('.child-options-container');
    const idx = container.dataset.childIdx;
    const div = document.createElement('div');
    div.className = 'flex items-center gap-2 option-row animate-fade-in-up';
    div.innerHTML = `
      <label style="width:28px; height:28px; display:flex; align-items:center; justify-content:center; background:var(--surface-hover); border-radius:50%; cursor:pointer;">
        <input type="radio" name="child_correct_${idx}" value="new" style="transform:scale(1.2); cursor:pointer; margin:0;">
      </label>
      <input type="text" class="form-input flex-1 child-option-text" placeholder="Đáp án mới" style="font-size: 0.9rem;">
      <button type="button" class="btn btn-ghost btn-sm text-danger" onclick="this.closest('.option-row').remove()" title="Xóa đáp án">✕</button>
    `;
    container.appendChild(div);
    this.renderChildOptionsUI(div.querySelector('.child-options-container'), type, idx, existingChild ? existingChild.optionsJson : []);
  },

  onChildTypeChange(selectEl, idx) {
    const type = selectEl.value;
    const container = document.querySelector(`.child-options-container[data-child-idx="${idx}"]`);
    this.renderChildOptionsUI(container, type, idx, []);
  },

  renderChildOptionsUI(container, type, idx, options) {
    if (type === 'multiple_choice') {
      if (!options || options.length === 0) {
        options = ['A','B','C','D'].map((letter, optIdx) => ({ text: '', isCorrect: optIdx === 0 }));
      }
      container.innerHTML = options.map((opt, i) => `
        <div class="flex items-center gap-2 option-row">
          <label style="width:28px; height:28px; display:flex; align-items:center; justify-content:center; background:var(--surface-hover); border-radius:50%; cursor:pointer;">
            <input type="radio" name="child_correct_${idx}" value="${i}" ${opt.isCorrect ? 'checked' : ''} style="transform:scale(1.2); cursor:pointer; margin:0;">
          </label>
          <input type="text" class="form-input flex-1 child-option-text" value="${Utils.escapeHTML(opt.text || '')}" placeholder="Đáp án mới" style="font-size: 0.9rem;" required>
          <button type="button" class="btn btn-ghost btn-sm text-danger" onclick="this.closest('.option-row').remove()" title="Xóa đáp án">✕</button>
        </div>
      `).join('');
    } else if (type === 'true_false') {
      if (!options || options.length === 0) {
        options = [
          { text: "", isCorrect: null, explanation: "" },
          { text: "", isCorrect: null, explanation: "" },
          { text: "", isCorrect: null, explanation: "" },
          { text: "", isCorrect: null, explanation: "" }
        ];
      }
      const ts = Date.now();
      container.innerHTML = options.map((opt, i) => `
        <div class="flex flex-col gap-2 p-3 border rounded-xl option-row w-full animate-fade-in-up" style="background: var(--surface); box-shadow: var(--shadow-sm); border-color: var(--border-light);">
          <div class="flex items-center gap-3">
            <input type="text" class="form-input flex-1 option-text border-0 bg-transparent px-2 font-medium" style="box-shadow: none; font-size: var(--font-size-md);" value="${Utils.escapeHTML(opt.text || '')}" placeholder="Nhập mệnh đề (ý) ${i + 1}" required>
            <div class="flex border rounded-lg overflow-hidden" style="flex-shrink: 0; background: var(--bg-main); border-color: var(--border-light);">
              <label class="flex items-center cursor-pointer transition-colors" style="padding: 6px 16px; background: ${opt.isCorrect === true ? 'var(--success)' : 'transparent'};">
                <input type="radio" class="tf-radio hidden" name="child_isCorrect_${idx}_${i}_${ts}" value="true" ${opt.isCorrect === true ? 'checked' : ''} onchange="this.parentElement.style.background='var(--success)'; this.parentElement.querySelector('span').style.color='white'; this.parentElement.nextElementSibling.nextElementSibling.style.background='transparent'; this.parentElement.nextElementSibling.nextElementSibling.querySelector('span').style.color='var(--text-main)';">
                <span style="color: ${opt.isCorrect === true ? 'white' : 'var(--text-main)'}; font-weight: 500; font-size: 0.875rem;">Đúng</span>
              </label>
              <div style="width: 1px; background: var(--border-light);"></div>
              <label class="flex items-center cursor-pointer transition-colors" style="padding: 6px 16px; background: ${opt.isCorrect === false ? 'var(--danger)' : 'transparent'};">
                <input type="radio" class="tf-radio hidden" name="child_isCorrect_${idx}_${i}_${ts}" value="false" ${opt.isCorrect === false ? 'checked' : ''} onchange="this.parentElement.style.background='var(--danger)'; this.parentElement.querySelector('span').style.color='white'; this.parentElement.previousElementSibling.previousElementSibling.style.background='transparent'; this.parentElement.previousElementSibling.previousElementSibling.querySelector('span').style.color='var(--text-main)';">
                <span style="color: ${opt.isCorrect === false ? 'white' : 'var(--text-main)'}; font-weight: 500; font-size: 0.875rem;">Sai</span>
              </label>
            </div>
            <button type="button" class="btn btn-ghost text-danger flex items-center justify-center rounded-full p-0" style="width: 32px; height: 32px; flex-shrink: 0;" title="Xóa" onclick="this.closest('.option-row').remove()">
              <svg style="width:18px;height:18px;" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
            </button>
          </div>
          <div class="mt-1 pl-2 pr-10">
            <input type="text" class="form-input w-full explanation-text text-sm rounded-lg" style="background: var(--bg-main); border-color: var(--border-light); padding: 8px 12px;" value="${Utils.escapeHTML(opt.explanation || '')}" placeholder="Giải thích cho mệnh đề này (tùy chọn)">
          </div>
        </div>
      `).join('');
    }
  },

  addGroupChild(existingChild = null) {
    this._groupChildCount++;
    const idx = this._groupChildCount;
    const container = document.getElementById('group-children-container');
    if (!container) return;
    const div = document.createElement('div');
    div.className = 'card bg-surface mb-3 animate-fade-in-up group-child-card';
    div.dataset.childId = existingChild ? existingChild.id : '';
    div.style.cssText = 'border: 1px solid var(--border-light); padding: var(--space-4); position: relative;';
    
    const type = existingChild ? (existingChild.type || 'multiple_choice') : 'multiple_choice';

    div.innerHTML = `
      <div class="flex justify-between items-center mb-3">
        <div class="flex items-center gap-3">
          <span class="badge" style="background: var(--primary-bg); color: var(--primary); font-weight: 800;">Câu ${idx}</span>
          <select class="form-select child-question-type btn-sm" style="width: auto; padding: 4px 30px 4px 10px; font-size: 0.85rem;" onchange="TeacherQuestions.onChildTypeChange(this, ${idx})">
            <option value="multiple_choice" ${type === 'multiple_choice' ? 'selected' : ''}>Trắc nghiệm nhiều lựa chọn</option>
            <option value="true_false" ${type === 'true_false' ? 'selected' : ''}>Trắc nghiệm Đúng/Sai</option>
          </select>
        </div>
        <button type="button" class="btn btn-ghost btn-sm text-danger" onclick="this.closest('.group-child-card').remove()" title="Xóa câu này">✕</button>
      </div>
      <div class="form-group">
        <textarea class="form-input child-question-text" rows="2" required placeholder="Nội dung câu hỏi ${idx}...">${existingChild ? Utils.escapeHTML(existingChild.questionText) : ''}</textarea>
      </div>
      <div class="mb-3">
        <label class="form-label" style="font-size: 0.8rem;">Đáp án</label>
        <div class="child-options-container flex flex-col gap-2" data-child-idx="${idx}">
        </div>
        <button type="button" class="btn btn-ghost btn-sm mt-2 flex items-center gap-1 text-primary btn-add-child-option" onclick="TeacherQuestions.addChildOption(this)" style="font-weight: 600;">
          <svg style="width:14px;height:14px" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
          Thêm đáp án
        </button>
      </div>
      <div class="form-group" style="margin-bottom:0;">
        <input type="text" class="form-input child-explanation" placeholder="Giải thích đáp án (tùy chọn)" style="font-size: 0.85rem;" value="${existingChild ? Utils.escapeHTML(existingChild.explanation || '') : ''}">
      </div>
    `;
    container.appendChild(div);
  },

  async saveQuestionGroup() {
    const btn = document.getElementById('group-submit-btn');
    const contextText = document.getElementById('group-context-text')?.value?.trim();
    if (!contextText) return Toast.error('Vui lòng nhập nội dung đề bài chung!', 'Lỗi');

    const childCards = document.querySelectorAll('#group-children-container .group-child-card');
    if (childCards.length === 0) return Toast.error('Vui lòng thêm ít nhất 1 câu hỏi con!', 'Lỗi');

    // Build children array
    const children = [];
    for (const card of childCards) {
      const text = card.querySelector('.child-question-text')?.value?.trim();
      if (!text) { Toast.error('Mỗi câu hỏi con phải có nội dung!', 'Lỗi'); return; }
      const type = card.querySelector('.child-question-type')?.value || 'multiple_choice';
      const options = [];

      if (type === 'multiple_choice') {
        const optionInputs = card.querySelectorAll('.child-option-text');
        const correctRadios = card.querySelectorAll('input[type="radio"]');
        optionInputs.forEach((inp, idx) => {
          options.push({ text: inp.value.trim(), isCorrect: correctRadios[idx]?.checked || false });
        });
      } else if (type === 'true_false') {
        const optionRows = card.querySelectorAll('.option-row');
        optionRows.forEach(row => {
          const optText = row.querySelector('.option-text')?.value.trim();
          const radios = row.querySelectorAll('.tf-radio');
          let isCorrect = null;
          if (radios[0]?.checked) isCorrect = true;
          else if (radios[1]?.checked) isCorrect = false;
          
          const explanation = row.querySelector('.explanation-text')?.value.trim();
          options.push({ text: optText, isCorrect, explanation });
        });
      }

      let validOptions = [];
      if (type === 'multiple_choice') {
        validOptions = options.filter(o => o.text);
        if (validOptions.length < 2) { Toast.error('Mỗi câu hỏi trắc nghiệm cần ít nhất 2 đáp án!', 'Lỗi'); return; }
      } else if (type === 'true_false') {
        validOptions = options.filter(o => o.text);
        if (validOptions.length < 2) { Toast.error('Câu hỏi Đúng/Sai cần ít nhất 2 mệnh đề!', 'Lỗi'); return; }
        if (validOptions.some(o => o.isCorrect === null)) { Toast.error('Vui lòng chọn Đúng hoặc Sai cho tất cả mệnh đề!', 'Lỗi'); return; }
      }

      const childData = {
        type: type,
        type: 'multiple_choice',
        questionText: text,
        options: validOptions,
        difficulty: document.getElementById('group-difficulty').value,
        status: 'active',
        explanation: card.querySelector('.child-explanation')?.value?.trim() || '',
      };
      if (card.dataset.childId) childData.id = card.dataset.childId;
      children.push(childData);
    }

    const parent = {
      subjectId: document.getElementById('group-subjectId').value,
      examPeriodId: document.getElementById('group-examPeriodId').value,
      teacherId: Auth.getCurrentUser()?.id || '',
      type: 'group_context',
      questionText: contextText,
      mediaUrl: document.getElementById('group-mediaUrl')?.value?.trim() || '',
      difficulty: document.getElementById('group-difficulty').value,
      status: 'active',
    };

    // Auto-detect mediaType
    if (parent.mediaUrl) {
      const parsed = Utils.parseMediaLink(parent.mediaUrl);
      if (parsed.type === 'audio') parent.mediaType = 'audio';
      else if (parsed.type === 'video' || parsed.type === 'iframe') parent.mediaType = 'video';
    }

    const groupId = document.getElementById('group-id')?.value;
    btn.disabled = true;
    btn.textContent = 'Đang lưu...';
    try {
      let res;
      if (groupId) {
        res = await Api.post('updateQuestionGroup', { parentId: groupId, parent, children });
      } else {
        res = await Api.post('createQuestionGroup', { parent, children });
      }
      
      const groupMediaFileInput = document.getElementById('group-media-file');
      if (groupMediaFileInput && groupMediaFileInput.files && groupMediaFileInput.files[0]) {
        btn.textContent = 'Đang tải media...';
        const file = groupMediaFileInput.files[0];
        const base64 = await this.readFileAsBase64(file);
        
        await Api.post('uploadMedia', {
          id: res.parentId,
          filename: file.name,
          mimeType: file.type,
          base64: base64,
          field: 'mediaUrl'
        });
      }

      Toast.success(groupId ? 'Cập nhật nhóm câu hỏi thành công!' : `Đã tạo nhóm ${children.length} câu hỏi thành công!`);
      this.closeGroupModal();
      this.afterRender();
    } catch (e) {
      Toast.error(e.message, 'Lỗi tạo nhóm');
    } finally {
      btn.disabled = false;
      btn.textContent = '💾 Lưu nhóm câu hỏi';
    }
  },

  readFileAsBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(',')[1]);
      reader.onerror = error => reject(error);
      reader.readAsDataURL(file);
    });
  },
};

// ============================================================
// Teacher Quiz Settings
// ============================================================
const TeacherQuizSettings = {
  async render() {
    return `
      <div class="layout-admin">
        ${TeacherDashboard.renderSidebar('settings')}
        <div class="main-content">
          <div class="page-header flex justify-between items-center">
            <div>
              <h1 class="page-title">⚙️ Thiết lập bài thi</h1>
              <p class="page-subtitle">Cấu hình số câu hỏi cho từng môn</p>
            </div>
            <div class="flex gap-3">
              <button class="sidebar-toggle" onclick="TeacherDashboard.toggleSidebar()">☰</button>
              <button class="btn btn-primary btn-sm" onclick="TeacherQuizSettings.showCreateModal()">+ Thêm thiết lập</button>
            </div>
          </div>

          <div class="card" id="quiz-settings-container">
            <div class="skeleton" style="height: 200px;"></div>
          </div>
        </div>
      </div>

      <!-- Quiz Setting Modal -->
      <div class="modal-overlay" id="quiz-setting-modal" style="display: none;" onclick="TeacherQuizSettings.closeModal()">
        <div class="modal" style="max-width: 500px; width: 90%;" onclick="event.stopPropagation()">
          <div class="modal-header">
            <h3 id="quiz-setting-modal-title">Tạo thiết lập bài thi</h3>
            <button class="modal-close" onclick="TeacherQuizSettings.closeModal()">✕</button>
          </div>
          <div class="modal-body">
            <form id="quiz-setting-form" onsubmit="event.preventDefault(); TeacherQuizSettings.saveSetting();">
              <input type="hidden" id="setting-id">
              
              <div class="form-group">
                <label class="form-label">Môn học *</label>
                <select class="form-select" id="setting-subjectId" required></select>
              </div>
              <div class="form-group">
                <label class="form-label">Kỳ thi *</label>
                <select class="form-select" id="setting-examPeriodId" required></select>
              </div>
              <div class="form-group">
                <label class="form-label">Số câu hỏi mỗi đề *</label>
                <input type="number" class="form-input" id="setting-minQuestions" min="1" max="100" required>
                <p class="text-muted mt-1" style="font-size: 0.8rem;">Hệ thống sẽ lấy ngẫu nhiên số câu này từ Ngân hàng.</p>
              </div>

              <div class="modal-footer mt-6">
                <button type="button" class="btn btn-ghost" onclick="TeacherQuizSettings.closeModal()">Hủy</button>
                <button type="submit" class="btn btn-primary" id="setting-submit-btn">Lưu cấu hình</button>
              </div>
            </form>
          </div>
        </div>
      </div>
      <div class="sidebar-backdrop" id="sidebar-backdrop" onclick="TeacherDashboard.toggleSidebar()"></div>
    `;
  },

  settings: [],
  subjects: [],
  examPeriods: [],

  async afterRender() {
    TeacherDashboard.restoreCollapseState();
    try {
      const [settings, subjects, examPeriods] = await Promise.all([
        Api.get('getQuizSettings'),
        Api.get('getSubjects', {}),
        Api.get('getExamPeriods', {})
      ]);
      this.settings = settings;
      this.subjects = subjects.filter(s => s.status === 'active');
      this.examPeriods = examPeriods.filter(ep => ep.status === 'active');
      this._renderDropdowns();
      this._renderSettings();
    } catch (e) {
      Toast.error('Không thể tải thiết lập', 'Lỗi');
    }
  },

  _renderDropdowns() {
    const sjSelect = document.getElementById('setting-subjectId');
    const epSelect = document.getElementById('setting-examPeriodId');
    if (sjSelect) sjSelect.innerHTML = this.subjects.map(s => `<option value="${s.id}">${Utils.escapeHTML(s.name)}</option>`).join('');
    if (epSelect) epSelect.innerHTML = this.examPeriods.map(e => `<option value="${e.id}">${Utils.escapeHTML(e.name)}</option>`).join('');
  },

  _renderSettings() {
    const container = document.getElementById('quiz-settings-container');
    if (!container) return;

    if (this.settings.length === 0) {
      container.innerHTML = `
        <div class="empty-state p-8">
          <div class="empty-state-icon">⚙️</div>
          <div class="empty-state-title">Chưa có thiết lập nào</div>
          <div class="empty-state-text">Bấm "+ Thêm thiết lập" để cấu hình số lượng câu hỏi thi.</div>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="table-container">
        <table class="table">
          <thead>
            <tr><th>Môn học</th><th>Kỳ thi</th><th>Số câu mỗi đề</th><th>Thao tác</th></tr>
          </thead>
          <tbody>
            ${this.settings.map(s => {
              const subject = this.subjects.find(sub => sub.id === s.subjectId);
              const period = this.examPeriods.find(ep => ep.id === s.examPeriodId);
              return `
                <tr>
                  <td class="font-semibold">${subject ? Utils.escapeHTML(subject.name) : s.subjectId}</td>
                  <td>${period ? Utils.escapeHTML(period.name) : s.examPeriodId}</td>
                  <td><strong style="color: var(--primary);">${s.minQuestions}</strong> câu</td>
                  <td>
                    <button class="btn btn-ghost btn-sm" onclick="TeacherQuizSettings.editSetting('${s.id}')">✏️ Sửa</button>
                    <button class="btn btn-ghost btn-sm text-danger" onclick="TeacherQuizSettings.deleteSetting('${s.id}')">❌ Xóa</button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  },

  showCreateModal() {
    document.getElementById('setting-id').value = '';
    document.getElementById('quiz-setting-form').reset();
    document.getElementById('quiz-setting-modal-title').textContent = 'Tạo thiết lập mới';
    document.getElementById('quiz-setting-modal').style.display = 'flex';
  },

  editSetting(id) {
    const s = this.settings.find(x => x.id === id);
    if (!s) return;
    document.getElementById('setting-id').value = s.id;
    document.getElementById('setting-subjectId').value = s.subjectId;
    document.getElementById('setting-examPeriodId').value = s.examPeriodId;
    document.getElementById('setting-minQuestions').value = s.minQuestions;
    
    document.getElementById('quiz-setting-modal-title').textContent = 'Cập nhật thiết lập';
    document.getElementById('quiz-setting-modal').style.display = 'flex';
  },

  closeModal() {
    document.getElementById('quiz-setting-modal').style.display = 'none';
  },

  async saveSetting() {
    const data = {
      id: document.getElementById('setting-id').value || null,
      subjectId: document.getElementById('setting-subjectId').value,
      examPeriodId: document.getElementById('setting-examPeriodId').value,
      minQuestions: parseInt(document.getElementById('setting-minQuestions').value)
    };

    // Prevent duplicate settings for the same subject and exam period
    const exists = this.settings.find(s => s.subjectId === data.subjectId && s.examPeriodId === data.examPeriodId);
    if (exists && exists.id !== data.id) {
        return Toast.error('Đã tồn tại cấu hình cho Môn học và Kỳ thi này!');
    }

    const btn = document.getElementById('setting-submit-btn');
    btn.disabled = true;
    btn.textContent = 'Đang lưu...';

    try {
      await Api.post('saveQuizSetting', data);
      Toast.success('Đã lưu cấu hình bài thi!');
      this.closeModal();
      this.afterRender();
    } catch (e) {
      Toast.error(e.message || 'Lỗi khi lưu cấu hình');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Lưu cấu hình';
    }
  },

  async deleteSetting(id) {
    if (!confirm('Bạn có chắc chắn muốn xóa cấu hình này?')) return;
    try {
      await Api.post('deleteQuizSetting', { id });
      Toast.success('Đã xóa cấu hình!');
      this.afterRender();
    } catch (e) {
      Toast.error(e.message || 'Lỗi khi xóa cấu hình');
    }
  }
};

// ============================================================
// Teacher Stats
// ============================================================
const TeacherStats = {
  results: [],
  examPeriods: [],
  filters: { subject: '', examPeriodId: '', dateFrom: '', dateTo: '', studentName: '', sortBy: 'date', sortOrder: 'desc' },

  async render() {
    return `
      <div class="layout-admin">
        ${TeacherDashboard.renderSidebar('stats')}
        <div class="main-content">
          <div class="page-header flex justify-between items-center">
            <div>
              <h1 class="page-title">📈 Thống kê học sinh</h1>
              <p class="page-subtitle">Theo dõi tiến bộ ôn tập của toàn bộ học sinh trong lớp</p>
            </div>
            <button class="sidebar-toggle" onclick="TeacherDashboard.toggleSidebar()">☰</button>
          </div>

          <div class="card mb-6" id="class-results" style="padding: var(--space-6);">
            <div class="skeleton" style="height: 300px;"></div>
          </div>
        </div>
      </div>
      <div class="sidebar-backdrop" id="sidebar-backdrop" onclick="TeacherDashboard.toggleSidebar()"></div>
    `;
  },

  async afterRender() {
    TeacherDashboard.restoreCollapseState();
    try {
      const [results, examPeriods] = await Promise.all([
        Api.get('getClassResults', {}),
        Api.get('getExamPeriods', {})
      ]);
      this.results = results || [];
      this.examPeriods = examPeriods || [];
      this._renderHistory();
    } catch (e) {
      Toast.error('Không thể tải thống kê', 'Lỗi');
    }
  },

  onFilterChange() {
    this.filters.subject = document.getElementById('stats-filter-subject')?.value || '';
    this.filters.examPeriodId = document.getElementById('stats-filter-exam')?.value || '';
    this.filters.studentName = document.getElementById('stats-filter-student')?.value.toLowerCase().trim() || '';
    this.filters.dateFrom = document.getElementById('stats-filter-from')?.value || '';
    this.filters.dateTo = document.getElementById('stats-filter-to')?.value || '';
    this._renderHistoryTable();
  },

  onSort(column) {
    if (this.filters.sortBy === column) {
      this.filters.sortOrder = this.filters.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.filters.sortBy = column;
      this.filters.sortOrder = 'desc';
    }
    this._renderHistoryTable();
  },

  _renderHistory() {
    const container = document.getElementById('class-results');
    if (!container) return;

    // Extract unique subjects
    const uniqueSubjects = [...new Set(this.results.map(r => r.subjectName))].filter(Boolean).sort();

    container.innerHTML = `
      <div class="flex justify-between items-center mb-4">
        <h3 style="margin: 0; display: flex; align-items: center; gap: 8px;">
          <span style="font-size: 1.5rem;">📋</span> 
          <span>Lịch sử ôn tập lớp</span>
        </h3>
        <button class="btn btn-ghost btn-sm" onclick="document.getElementById('stats-filters').classList.toggle('hidden')" style="color: var(--primary); font-weight: 600;">
          <svg style="width:16px;height:16px;margin-right:4px;" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"></path></svg>
          Bộ lọc nâng cao
        </button>
      </div>

      <div id="stats-filters" class="card bg-surface mb-6 animate-fade-in-down" style="padding: var(--space-4); border: 1px solid var(--border-light); box-shadow: var(--shadow-sm); display: ${this.results.length === 0 ? 'none' : 'block'};">
        <div class="grid" style="grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: var(--space-4);">
          <div class="form-group mb-0">
            <label class="form-label text-muted" style="font-size: 0.75rem; text-transform: uppercase; font-weight: 700; letter-spacing: 0.05em;">Học sinh</label>
            <input type="text" class="form-input" id="stats-filter-student" oninput="TeacherStats.onFilterChange()" placeholder="Nhập tên học sinh..." style="border-color: var(--border); box-shadow: none;">
          </div>
          <div class="form-group mb-0">
            <label class="form-label text-muted" style="font-size: 0.75rem; text-transform: uppercase; font-weight: 700; letter-spacing: 0.05em;">Môn học</label>
            <select class="form-select" id="stats-filter-subject" onchange="TeacherStats.onFilterChange()" style="border-color: var(--border); box-shadow: none;">
              <option value="">Tất cả môn học</option>
              ${uniqueSubjects.map(s => `<option value="${s}">${Utils.escapeHTML(s)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group mb-0">
            <label class="form-label text-muted" style="font-size: 0.75rem; text-transform: uppercase; font-weight: 700; letter-spacing: 0.05em;">Kỳ thi</label>
            <select class="form-select" id="stats-filter-exam" onchange="TeacherStats.onFilterChange()" style="border-color: var(--border); box-shadow: none;">
              <option value="">Tất cả kỳ thi</option>
              ${this.examPeriods.map(e => `<option value="${e.id}">${Utils.escapeHTML(e.name)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group mb-0">
            <label class="form-label text-muted" style="font-size: 0.75rem; text-transform: uppercase; font-weight: 700; letter-spacing: 0.05em;">Từ ngày</label>
            <input type="date" class="form-input" id="stats-filter-from" onchange="TeacherStats.onFilterChange()" style="border-color: var(--border); box-shadow: none;">
          </div>
          <div class="form-group mb-0">
            <label class="form-label text-muted" style="font-size: 0.75rem; text-transform: uppercase; font-weight: 700; letter-spacing: 0.05em;">Đến ngày</label>
            <input type="date" class="form-input" id="stats-filter-to" onchange="TeacherStats.onFilterChange()" style="border-color: var(--border); box-shadow: none;">
          </div>
        </div>
      </div>

      <div id="stats-history-table-container"></div>
    `;
    this._renderHistoryTable();
  },

  _renderHistoryTable() {
    const container = document.getElementById('stats-history-table-container');
    if (!container) return;

    if (this.results.length === 0) {
      container.innerHTML = `
        <div class="empty-state p-8" style="background: var(--bg-surface); border-radius: var(--radius-lg); border: 1px dashed var(--border);">
          <div class="empty-state-icon" style="font-size: 2.5rem; opacity: 0.8;">📭</div>
          <div class="empty-state-title" style="margin-top: 16px;">Chưa có lịch sử làm bài</div>
          <div class="empty-state-text" style="max-width: 300px; margin: 0 auto;">Các bài tập của học sinh sẽ hiển thị tại đây sau khi hoàn thành.</div>
        </div>
      `;
      return;
    }

    // Apply Filters
    let filtered = this.results.filter(r => {
      if (this.filters.subject && r.subjectName !== this.filters.subject) return false;
      if (this.filters.examPeriodId && r.examPeriodId !== this.filters.examPeriodId) return false;
      if (this.filters.studentName && !(r.studentName || '').toLowerCase().includes(this.filters.studentName)) return false;
      
      const rDate = new Date(r.endTime || r.createdAt || r.date);
      rDate.setHours(0,0,0,0);
      if (this.filters.dateFrom) {
        const from = new Date(this.filters.dateFrom);
        from.setHours(0,0,0,0);
        if (rDate < from) return false;
      }
      if (this.filters.dateTo) {
        const to = new Date(this.filters.dateTo);
        to.setHours(23,59,59,999);
        if (rDate > to) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-state p-8" style="background: var(--bg-surface); border-radius: var(--radius-lg); border: 1px dashed var(--border);">
          <div class="empty-state-icon" style="font-size: 2.5rem; opacity: 0.5;">🔍</div>
          <div class="empty-state-text">Không tìm thấy kết quả nào phù hợp với bộ lọc.</div>
          <button class="btn btn-outline btn-sm mt-4" onclick="document.getElementById('stats-filter-student').value=''; document.getElementById('stats-filter-subject').value=''; document.getElementById('stats-filter-exam').value=''; document.getElementById('stats-filter-from').value=''; document.getElementById('stats-filter-to').value=''; TeacherStats.onFilterChange();">Xóa bộ lọc</button>
        </div>
      `;
      return;
    }

    // Apply Sorting
    filtered.sort((a, b) => {
      let valA, valB;
      if (this.filters.sortBy === 'date') {
        valA = new Date(a.endTime || a.createdAt || a.date).getTime();
        valB = new Date(b.endTime || b.createdAt || b.date).getTime();
      } else if (this.filters.sortBy === 'student') {
        valA = a.studentName || '';
        valB = b.studentName || '';
      } else if (this.filters.sortBy === 'score') {
        valA = parseFloat(a.score);
        valB = parseFloat(b.score);
      } else if (this.filters.sortBy === 'duration') {
        valA = a.durationSeconds || 0;
        valB = b.durationSeconds || 0;
      } else if (this.filters.sortBy === 'subject') {
        valA = a.subjectName || '';
        valB = b.subjectName || '';
      }

      if (valA < valB) return this.filters.sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return this.filters.sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    const sortIcon = (col) => {
      if (this.filters.sortBy !== col) return '<span style="opacity:0.2; font-size: 0.8em; margin-left: 4px;">↕</span>';
      return this.filters.sortOrder === 'asc' ? '<span style="color: var(--primary); font-size: 0.8em; margin-left: 4px;">↑</span>' : '<span style="color: var(--primary); font-size: 0.8em; margin-left: 4px;">↓</span>';
    };

    container.innerHTML = `
      <div class="table-container animate-fade-in" style="border: 1px solid var(--border-light); border-radius: var(--radius-lg); overflow: hidden; box-shadow: var(--shadow-sm);">
        <table class="table" style="width: 100%; border-collapse: separate; border-spacing: 0;">
          <thead style="background: var(--bg-surface); position: sticky; top: 0; z-index: 10;">
            <tr>
              <th style="cursor: pointer; padding: var(--space-4) var(--space-5); user-select: none; border-bottom: 1px solid var(--border-light);" onclick="TeacherStats.onSort('date')">
                <div class="flex items-center hover:text-primary transition-colors font-bold uppercase tracking-wider text-xs">Ngày nộp ${sortIcon('date')}</div>
              </th>
              <th style="cursor: pointer; padding: var(--space-4) var(--space-5); user-select: none; border-bottom: 1px solid var(--border-light);" onclick="TeacherStats.onSort('student')">
                <div class="flex items-center hover:text-primary transition-colors font-bold uppercase tracking-wider text-xs">Học sinh ${sortIcon('student')}</div>
              </th>
              <th style="cursor: pointer; padding: var(--space-4) var(--space-5); user-select: none; border-bottom: 1px solid var(--border-light);" onclick="TeacherStats.onSort('subject')">
                <div class="flex items-center hover:text-primary transition-colors font-bold uppercase tracking-wider text-xs">Môn học ${sortIcon('subject')}</div>
              </th>
              <th style="padding: var(--space-4) var(--space-5); text-align: center; border-bottom: 1px solid var(--border-light); font-bold uppercase tracking-wider text-xs">Kết quả</th>
              <th style="cursor: pointer; padding: var(--space-4) var(--space-5); text-align: center; user-select: none; border-bottom: 1px solid var(--border-light);" onclick="TeacherStats.onSort('score')">
                <div class="flex justify-center items-center hover:text-primary transition-colors font-bold uppercase tracking-wider text-xs">Điểm ${sortIcon('score')}</div>
              </th>
              <th style="cursor: pointer; padding: var(--space-4) var(--space-5); text-align: right; user-select: none; border-bottom: 1px solid var(--border-light);" onclick="TeacherStats.onSort('duration')">
                <div class="flex justify-end items-center hover:text-primary transition-colors font-bold uppercase tracking-wider text-xs">Thời gian ${sortIcon('duration')}</div>
              </th>
            </tr>
          </thead>
          <tbody style="background: white;">
            ${filtered.map((r, index) => {
              const rawDuration = Utils.formatDuration(r.durationSeconds || 0);
              const durationParts = rawDuration.split(':');
              const displayDuration = durationParts.length === 3 
                ? durationParts[0] + 'h ' + durationParts[1] + 'p ' + durationParts[2] + 's' 
                : durationParts[0] + 'p ' + durationParts[1] + 's';
              
              const subjectStyle = Utils.getSubjectStyle(r.subjectName);
              
              return `
              <tr style="transition: background-color 0.2s; border-bottom: ${index === filtered.length - 1 ? 'none' : '1px solid var(--border-light)'};" onmouseover="this.style.backgroundColor='var(--surface-hover)'" onmouseout="this.style.backgroundColor='transparent'">
                <td style="padding: var(--space-4) var(--space-5); border-bottom: ${index === filtered.length - 1 ? 'none' : '1px solid var(--border-light)'};">
                  <div class="font-medium" style="color: var(--text-primary); font-size: 0.95rem;">${Utils.formatDateTime(r.endTime || r.createdAt || r.date)}</div>
                </td>
                <td style="padding: var(--space-4) var(--space-5); border-bottom: ${index === filtered.length - 1 ? 'none' : '1px solid var(--border-light)'};">
                  <div class="flex items-center gap-2">
                    <div style="width:28px;height:28px;border-radius:50%;background:var(--primary-light);color:var(--primary);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:0.8rem;">
                       ${(r.studentName || 'U').charAt(0).toUpperCase()}
                    </div>
                    <span class="font-semibold text-main">${Utils.escapeHTML(r.studentName)}</span>
                  </div>
                </td>
                <td style="padding: var(--space-4) var(--space-5); border-bottom: ${index === filtered.length - 1 ? 'none' : '1px solid var(--border-light)'};">
                  <span class="badge" style="background: ${subjectStyle.color}15; color: ${subjectStyle.color}; font-weight: 700; border: 1px solid ${subjectStyle.color}30; padding: 4px 10px; border-radius: 6px;">
                    <span style="margin-right: 4px;">${subjectStyle.icon}</span> ${Utils.escapeHTML(r.subjectName)}
                  </span>
                </td>
                <td style="padding: var(--space-4) var(--space-5); text-align: center; border-bottom: ${index === filtered.length - 1 ? 'none' : '1px solid var(--border-light)'};">
                  <div class="flex items-center justify-center gap-1" style="background: var(--bg-surface); padding: 4px 10px; border-radius: 20px; border: 1px solid var(--border-light); display: inline-flex;">
                    <span class="text-success font-bold" style="font-size: 0.95rem;">${r.correctCount}</span>
                    <span class="text-muted" style="font-size: 0.8rem; margin: 0 2px;">/</span>
                    <span class="text-secondary font-medium" style="font-size: 0.9rem;">${r.totalQuestions}</span>
                  </div>
                </td>
                <td style="padding: var(--space-4) var(--space-5); text-align: center; border-bottom: ${index === filtered.length - 1 ? 'none' : '1px solid var(--border-light)'};">
                  <span class="badge ${r.score >= 8 ? 'badge-success' : r.score >= 5 ? 'badge-warning' : 'badge-danger'}" style="font-weight: 900; font-size: 1.1rem; padding: 6px 14px; border-radius: 10px; box-shadow: 0 2px 5px rgba(0,0,0,0.05);">
                    ${parseFloat(r.score).toFixed(1)}
                  </span>
                </td>
                <td style="padding: var(--space-4) var(--space-5); text-align: right; border-bottom: ${index === filtered.length - 1 ? 'none' : '1px solid var(--border-light)'};">
                  <span class="font-medium" style="color: var(--text-secondary); font-size: 0.9rem; background: var(--bg-main); padding: 6px 12px; border-radius: 8px; border: 1px solid var(--border-light); display: inline-flex; align-items: center; gap: 6px;">
                    <span style="opacity: 0.6; font-size: 1rem;">⏱️</span> ${displayDuration}
                  </span>
                </td>
              </tr>
            `}).join('')}
          </tbody>
        </table>
      </div>
    `;
  }
};

// ============================================================
// Teacher Students Management
// ============================================================
const TeacherStudents = {
  async render() {
    return `
      <div class="layout-admin">
        ${TeacherDashboard.renderSidebar('students')}
        <div class="main-content">
          <div class="page-header flex justify-between items-center">
            <div>
              <h1 class="page-title">👤 Quản lý học sinh</h1>
              <p class="page-subtitle">Quản lý các học sinh đang theo học trong lớp của bạn</p>
            </div>
            <div class="flex gap-3">
              <button class="sidebar-toggle" onclick="TeacherDashboard.toggleSidebar()">☰</button>
              <button class="btn btn-outline btn-sm flex items-center gap-2" onclick="TeacherStudents.exportToExcel()" title="Xuất dữ liệu Excel để dễ dàng xem mã đăng nhập">
                <svg style="width:16px;height:16px" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                Xuất Excel
              </button>
              <button class="btn btn-primary btn-sm flex items-center gap-2" onclick="TeacherStudents.showCreateModal()">
                <svg style="width:16px;height:16px" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
                Thêm học sinh
              </button>
            </div>
          </div>

          <!-- Students Table -->
          <div class="card" id="teacher-students-table">
            <div class="skeleton" style="height: 300px;"></div>
          </div>
        </div>
      </div>
      <div class="sidebar-backdrop" id="sidebar-backdrop" onclick="TeacherDashboard.toggleSidebar()"></div>

      <!-- Student Form Modal -->
      <div id="student-modal" class="modal-overlay" style="display: none; align-items: center; justify-content: center;" onclick="TeacherStudents.closeModal()">
        <div class="modal animate-scale" style="max-width: 500px; width: 100%;" onclick="event.stopPropagation()">
          <div class="modal-header">
            <h3 class="modal-title" id="student-modal-title">Thêm học sinh</h3>
            <button class="modal-close" onclick="TeacherStudents.closeModal()">×</button>
          </div>
          <div class="modal-body">
            <form id="student-form" onsubmit="TeacherStudents.saveStudent(event)">
              <input type="hidden" id="student-id" value="">
              <div class="form-group">
                <label class="form-label">Họ tên học sinh *</label>
                <input type="text" class="form-input" id="student-name" required placeholder="Nguyễn Văn A">
              </div>
              <div class="form-group">
                <label class="form-label">Email phụ huynh (Không bắt buộc)</label>
                <input type="email" class="form-input" id="student-email" placeholder="phuhuynh@example.com">
                <small class="form-hint">Dùng để khôi phục hoặc gửi kết quả báo cáo</small>
              </div>
              <div class="form-group">
                <label class="form-label">Trạng thái *</label>
                <select class="form-select" id="student-status" required>
                  <option value="active">Đang học</option>
                  <option value="inactive">Đã nghỉ</option>
                </select>
              </div>
              <div class="modal-footer" style="margin-top: var(--space-6);">
                <button type="button" class="btn btn-ghost" onclick="TeacherStudents.closeModal()">Hủy</button>
                <button type="submit" class="btn btn-primary" id="student-submit-btn">Lưu thông tin</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;
  },

  students: [],

  async afterRender() {
    TeacherDashboard.restoreCollapseState();
    try {
      const users = await Api.get('getUsers');
      const currentUser = Auth.getCurrentUser();
      
      this.students = users.filter(u => u.role === 'student' && (u.classId === currentUser.classId || u.teacherId === currentUser.id));
      this._renderTable();
    } catch (e) {
      Toast.error('Không thể tải danh sách học sinh', 'Lỗi');
    }
  },

  _renderTable() {
    const container = document.getElementById('teacher-students-table');
    if (!container) return;

    if (this.students.length === 0) {
      container.innerHTML = `
        <div class="empty-state p-8">
          <div class="empty-state-icon">👤</div>
          <div class="empty-state-title">Chưa có học sinh nào</div>
          <div class="empty-state-text">Bấm "Thêm học sinh" ở góc phải để đưa danh sách học sinh vào lớp.</div>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="table-container card pb-0 mb-0" style="border: 1px solid var(--border-light); overflow: visible; position: relative;">
        <table class="table" style="width: 100%; border-collapse: separate; border-spacing: 0;">
          <thead style="position: sticky; top: -1px; z-index: 15; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
              <th style="background: var(--bg-surface, #ffffff); border-bottom: 2px solid var(--border-light); width: 140px; font-weight: 800; font-size: 0.85rem; padding: var(--space-4);">Mã Đăng Nhập</th>
              <th style="background: var(--bg-surface, #ffffff); border-bottom: 2px solid var(--border-light); font-weight: 800; font-size: 0.85rem; padding: var(--space-4);">Họ & Tên</th>
              <th style="background: var(--bg-surface, #ffffff); border-bottom: 2px solid var(--border-light); font-weight: 800; font-size: 0.85rem; padding: var(--space-4);">Email (PH)</th>
              <th style="background: var(--bg-surface, #ffffff); border-bottom: 2px solid var(--border-light); width: 120px; font-weight: 800; font-size: 0.85rem; padding: var(--space-4); text-align: center;">Trạng thái</th>
              <th style="background: var(--bg-surface, #ffffff); border-bottom: 2px solid var(--border-light); width: 130px; font-weight: 800; font-size: 0.85rem; padding: var(--space-4); text-align: center;">Thao tác</th>
            </tr>
          </thead>
          <tbody style="background: var(--bg-surface, #ffffff);">
            ${this.students.map(u => `
              <tr>
                <td style="padding: var(--space-4);"><code style="background: var(--primary-bg); padding: 4px 8px; border-radius: 4px; font-weight: 700; color: var(--primary); font-size: 1.1em; letter-spacing: 2px;">${u.code}</code></td>
                <td class="font-bold" style="padding: var(--space-4); color: var(--text-primary);">${Utils.escapeHTML(u.name)}</td>
                <td class="text-muted" style="padding: var(--space-4); font-size: var(--font-size-sm);"><a href="mailto:${u.email || ''}">${u.email || '—'}</a></td>
                <td style="padding: var(--space-4); text-align: center;"><span class="badge ${u.status === 'active' ? 'badge-success' : 'badge-danger'}" style="font-weight: 800; font-size: 0.75rem;">${u.status === 'active' ? 'Đang học' : 'Nghỉ'}</span></td>
                <td style="padding: var(--space-4); text-align: center;">
                  <div class="flex gap-2 justify-center">
                    <button class="btn btn-ghost btn-sm" style="color: var(--info); padding: 4px 8px;" onclick="TeacherStudents.editStudent('${u.id}')" title="Sửa thông tin học sinh">
                      ✏️
                    </button>
                    <button class="btn btn-ghost btn-sm" style="color: var(--warning); padding: 4px 8px;" onclick="TeacherStudents.resetCode('${u.id}')" title="Cấp lại mã đăng nhập tự động">
                      🔄
                    </button>
                    <button class="btn btn-ghost btn-sm" style="color: var(--danger); padding: 4px 8px;" onclick="TeacherStudents.deleteStudent('${u.id}', '${Utils.escapeHTML(u.name)}')" title="Xóa học sinh">
                      <svg style="width:18px;height:18px" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  },

  showCreateModal() {
    document.getElementById('student-id').value = '';
    document.getElementById('student-form').reset();
    document.getElementById('student-modal-title').textContent = 'Thêm Học sinh mới';
    document.getElementById('student-modal').style.display = 'flex';
  },

  editStudent(id) {
    const s = this.students.find(u => u.id === id);
    if (!s) return;
    
    document.getElementById('student-id').value = s.id;
    document.getElementById('student-name').value = s.name || '';
    document.getElementById('student-email').value = s.email || '';
    document.getElementById('student-status').value = s.status || 'active';
    
    document.getElementById('student-modal-title').textContent = 'Sửa thông tin Học sinh';
    document.getElementById('student-modal').style.display = 'flex';
  },

  closeModal() {
    document.getElementById('student-modal').style.display = 'none';
  },

  async saveStudent(event) {
    event.preventDefault();
    const btn = document.getElementById('student-submit-btn');
    btn.disabled = true;
    btn.textContent = 'Đang đồng bộ...';

    const userId = document.getElementById('student-id').value;
    const currentUser = Auth.getCurrentUser();

    const data = {
      name: document.getElementById('student-name').value,
      email: document.getElementById('student-email').value,
      role: 'student',
      classId: currentUser.classId,
      teacherId: currentUser.id,
      status: document.getElementById('student-status').value
    };

    try {
      if (userId) {
        data.id = userId;
        await Api.post('updateUser', data);
        Toast.success('Đã cập nhật thông tin học sinh!');
      } else {
        const result = await Api.post('createUser', data);
        await Utils.confirm('Tạo mới thành công!', 'Vui lòng cung cấp mã đăng nhập này cho học sinh: ' + result.code, 'success');
      }
      this.closeModal();
      this.afterRender();
    } catch (e) {
      Toast.error(e.message, 'Lỗi');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Lưu thông tin';
    }
  },

  async resetCode(userId) {
    const confirmAsk = await Utils.confirm('Đặt lại mã?', 'Bạn có chắc chắn muốn cấp lại mã Đăng Nhập cho học sinh này? Mã cũ sẽ không còn dùng được nữa.', 'warning');
    if (!confirmAsk) return;
    
    try {
      const result = await Api.post('resetCode', { userId });
      await Utils.confirm('Reset thành công!', 'Mã đăng nhập MỚI của học sinh là: ' + result.newCode, 'success');
      this.afterRender();
    } catch (e) {
      Toast.error(e.message, 'Lỗi');
    }
  },

  async deleteStudent(userId, userName) {
    const isConfirmed = await Utils.confirm(
      'Xóa học sinh', 
      `Cảnh báo: Bạn có chắc muốn xóa học sinh "${userName}"? Hành động này không thể hoàn tác!`, 
      'danger'
    );
    if (!isConfirmed) return;

    try {
      // Logic to check if student already has results
      const results = await Api.get('getClassResults', {});
      const hasResults = results.some(r => r.studentId === userId);

      if (hasResults) {
        return Toast.error('Không thể xóa! Học sinh này đã có lịch sử làm bài thi. Xin hãy đổi trạng thái sang "Đã nghỉ" thay vì xóa.', 'Xóa bị từ chối');
      }

      await Api.post('deleteUser', { id: userId });
      Toast.success('Đã xóa học sinh thành công!');
      this.afterRender();
    } catch (e) {
      Toast.error(e.message, 'Lỗi');
    }
  },

  exportToExcel() {
    if (this.students.length === 0) {
      return Toast.error('Không có dữ liệu học sinh để xuất!', 'Lỗi');
    }

    // Prepare CSV data
    // Add BOM for Excel UTF-8 display compatibility
    let csvContent = "\uFEFFMã Đăng Nhập,Họ và Tên,Email Phụ huynh,Trạng thái\n";
    
    this.students.forEach(u => {
      // Escape for CSV (wrap in quotes if there are commas)
      const name = `"${u.name || ''}"`;
      const email = `"${u.email || ''}"`;
      const status = `"${u.status === 'active' ? 'Đang học' : 'Nghỉ'}"`;
      const code = `"${u.code || ''}"`;
      
      csvContent += `${code},${name},${email},${status}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    
    // YYYYMMDD format for naming
    const d = new Date();
    const dateStr = d.getFullYear() + String(d.getMonth() + 1).padStart(2,'0') + String(d.getDate()).padStart(2,'0');
    
    link.setAttribute("href", url);
    link.setAttribute("download", `DanhSachHocSinh_${dateStr}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

// ============================================================
// Teacher Guide — Full Page (replaces popup modal)
// ============================================================
const TeacherGuide = {
  async render() {
    return `
      <div class="layout-admin">
        ${TeacherDashboard.renderSidebar('guide')}
        <div class="main-content">
          <div class="page-header flex justify-between items-center">
            <div>
              <h1 class="page-title">📖 Hướng dẫn sử dụng</h1>
              <p class="page-subtitle">Cẩm nang vận hành ${CONFIG.APP_NAME} dành cho giáo viên</p>
            </div>
            <button class="sidebar-toggle" onclick="TeacherDashboard.toggleSidebar()">☰</button>
          </div>

          <div class="card" id="guide-page-content" style="padding: var(--space-6) var(--space-8); overflow-x: hidden;">
            <div class="flex justify-center items-center p-8"><div class="spinner"></div></div>
          </div>
        </div>
      </div>
      <div class="sidebar-backdrop" id="sidebar-backdrop" onclick="TeacherDashboard.toggleSidebar()"></div>
    `;
  },

  async afterRender() {
    TeacherDashboard.restoreCollapseState();
    const container = document.getElementById('guide-page-content');
    if (!container) return;

    try {
      let text = window.TEACHER_GUIDE_CONTENT || '';
      if (!text) {
        const response = await fetch('Docs/HUONG_DAN_GIAO_VIEN.md');
        if (!response.ok) throw new Error('Network response was not ok');
        text = await response.text();
      }

      let html = marked.parse(text);
      html = html.replace(/src="\.\/images\//g, 'src="/Docs/images/');

      container.innerHTML = html;

      // Apply Pro Max UI styling
      container.style.lineHeight = '1.8';
      container.style.fontSize = '1.05rem';
      container.style.color = 'var(--text-primary)';

      container.querySelectorAll('img').forEach(img => {
        img.style.maxWidth = '100%';
        img.style.height = 'auto';
        img.style.borderRadius = 'var(--radius-lg)';
        img.style.boxShadow = 'var(--shadow-md)';
        img.style.border = '1px solid var(--border-light)';
        img.style.marginTop = 'var(--space-4)';
        img.style.marginBottom = 'var(--space-4)';
        img.style.display = 'block';
      });
      container.querySelectorAll('h1, h2').forEach(h => {
        h.style.marginTop = 'var(--space-8)';
        h.style.marginBottom = 'var(--space-3)';
        h.style.paddingBottom = 'var(--space-2)';
        if (h.tagName === 'H2') h.style.borderBottom = '2px dashed var(--border-light)';
        h.style.color = 'var(--primary)';
      });
      container.querySelectorAll('h3, h4').forEach(h => {
        h.style.marginTop = 'var(--space-5)';
        h.style.marginBottom = 'var(--space-2)';
        h.style.color = 'var(--text-main)';
      });
      container.querySelectorAll('ul, ol').forEach(list => {
        list.style.paddingLeft = 'var(--space-6)';
        list.style.marginBottom = 'var(--space-4)';
      });
      container.querySelectorAll('li').forEach(li => {
        li.style.marginBottom = 'var(--space-2)';
      });
      container.querySelectorAll('blockquote').forEach(bq => {
        bq.style.borderLeft = '4px solid var(--accent-purple)';
        bq.style.paddingLeft = 'var(--space-4)';
        bq.style.marginLeft = '0';
        bq.style.color = 'var(--text-secondary)';
        bq.style.background = 'linear-gradient(90deg, var(--primary-light), transparent)';
        bq.style.padding = 'var(--space-4)';
        bq.style.borderRadius = '0 var(--radius-md) var(--radius-md) 0';
      });
      container.querySelectorAll('a').forEach(a => {
        a.style.color = 'var(--primary)';
        a.style.textDecoration = 'none';
        a.style.fontWeight = '600';
        a.addEventListener('mouseenter', () => a.style.textDecoration = 'underline');
        a.addEventListener('mouseleave', () => a.style.textDecoration = 'none');
      });
    } catch (error) {
      container.innerHTML = '<div class="text-danger text-center p-8 font-bold">Không thể tải hướng dẫn sử dụng. Vui lòng thử lại sau.</div>';
      console.error('Error loading guide:', error);
    }
  }
};
