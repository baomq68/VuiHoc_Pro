// ============================================================
// VuiHoc Pro — Student Stats Page
// ============================================================

const StudentStats = {
  results: [],
  examPeriods: [],
  filters: { subject: '', examPeriodId: '', dateFrom: '', dateTo: '', sortBy: 'date', sortOrder: 'desc' },

  async render() {
    const user = Auth.getCurrentUser();
    return `
      <div class="page-container" style="min-height: 100vh;">
        <nav class="navbar">
          <div class="navbar-inner">
            <a class="navbar-brand" onclick="Router.navigate('/student')">
              <span class="navbar-brand-icon">${CONFIG.APP_ICON}</span>
              <span>${CONFIG.APP_NAME}</span>
            </a>
            <div class="navbar-actions">
              <button class="btn btn-ghost btn-sm" onclick="Router.navigate('/student')">← Quay lại</button>
            </div>
          </div>
        </nav>

        <div class="container" style="padding: var(--space-8) var(--space-6);">
          <div class="page-header text-center">
            <h1 class="page-title">📊 Bảng Thống Kê</h1>
            <p class="page-subtitle">Tiến bộ học tập của ${Utils.escapeHTML(user?.name || 'con')}</p>
          </div>

          <!-- Summary Cards -->
          <div class="grid-3 mb-8" id="stats-summary">
            <div class="card text-center p-6 skeleton" style="height: 120px;"></div>
            <div class="card text-center p-6 skeleton" style="height: 120px;"></div>
            <div class="card text-center p-6 skeleton" style="height: 120px;"></div>
          </div>

          <!-- Results by Subject -->
          <div class="card mb-6" id="stats-by-subject">
            <h3 class="mb-4">📚 Kết quả theo môn</h3>
            <div class="skeleton" style="height: 200px;"></div>
          </div>

          <!-- History Table -->
          <div class="card" id="stats-history">
            <h3 class="mb-4">📋 Lịch sử làm bài</h3>
            <div class="skeleton" style="height: 200px;"></div>
          </div>
        </div>
      </div>
    `;
  },

  async afterRender() {
    try {
      const user = Auth.getCurrentUser();
      const [results, examPeriods] = await Promise.all([
        Api.get('getStudentResults', { studentId: user?.id }),
        Api.get('getExamPeriods', {})
      ]);
      this.results = results || [];
      this.examPeriods = examPeriods || [];
      this._renderSummary();
      this._renderBySubject();
      this._renderHistory();
    } catch (error) {
      Toast.error('Không thể tải dữ liệu thống kê', 'Lỗi');
      console.error(error);
    }
  },

  onFilterChange() {
    this.filters.subject = document.getElementById('stats-filter-subject')?.value || '';
    this.filters.examPeriodId = document.getElementById('stats-filter-exam')?.value || '';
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

  _renderSummary() {
    const container = document.getElementById('stats-summary');
    if (!container) return;

    const totalAttempts = this.results.length;
    const avgScore = totalAttempts > 0
      ? (this.results.reduce((s, r) => s + r.score, 0) / totalAttempts).toFixed(1)
      : '0.0';
    const totalTime = this.results.reduce((s, r) => s + (r.durationSeconds || 0), 0);

    container.innerHTML = `
      <div class="card card-stat animate-fade-in-up" style="text-align: center;">
        <div class="stat-value" style="color: var(--primary);">${totalAttempts}</div>
        <div class="stat-label">Lần ôn tập</div>
      </div>
      <div class="card card-stat animate-fade-in-up" style="text-align: center; animation-delay: 0.1s;">
        <div class="stat-value" style="color: var(--success);">${avgScore}</div>
        <div class="stat-label">Điểm TB</div>
      </div>
      <div class="card card-stat animate-fade-in-up" style="text-align: center; animation-delay: 0.2s;">
        <div class="stat-value" style="color: var(--accent-orange);">${Utils.formatDuration(totalTime)}</div>
        <div class="stat-label">Tổng thời gian</div>
      </div>
    `;
  },

  _renderBySubject() {
    const container = document.getElementById('stats-by-subject');
    if (!container) return;

    // Group by subject
    const bySubject = {};
    this.results.forEach(r => {
      if (!bySubject[r.subjectName]) {
        bySubject[r.subjectName] = { attempts: 0, totalScore: 0, bestScore: 0 };
      }
      bySubject[r.subjectName].attempts++;
      bySubject[r.subjectName].totalScore += r.score;
      bySubject[r.subjectName].bestScore = Math.max(bySubject[r.subjectName].bestScore, r.score);
    });

    const rows = Object.entries(bySubject);
    if (rows.length === 0) {
      container.innerHTML = `
        <h3 class="mb-4">📚 Kết quả theo môn</h3>
        <div class="empty-state p-8">
          <div class="empty-state-icon">📝</div>
          <div class="empty-state-text">Chưa có dữ liệu. Hãy bắt đầu ôn tập nhé!</div>
        </div>
      `;
      return;
    }

    // Render as bar chart (CSS-only)
    const maxAttempts = Math.max(...rows.map(([, d]) => d.attempts));
    container.innerHTML = `
      <h3 class="mb-4">📚 Kết quả theo môn</h3>
      <div style="display: flex; flex-direction: column; gap: var(--space-4);">
        ${rows.map(([name, data]) => {
          const style = Utils.getSubjectStyle(name);
          const avg = (data.totalScore / data.attempts).toFixed(1);
          const barWidth = (data.attempts / maxAttempts) * 100;
          return `
            <div>
              <div class="flex justify-between items-center mb-1">
                <span class="font-semibold">${style.icon} ${Utils.escapeHTML(name)}</span>
                <span class="text-secondary" style="font-size: var(--font-size-sm);">
                  ${data.attempts} lần | TB: <strong>${avg}</strong> | Cao nhất: <strong class="text-success">${data.bestScore}</strong>
                </span>
              </div>
              <div class="progress-bar" style="height: 8px;">
                <div class="progress-fill" style="width: ${barWidth}%; background: ${style.color};"></div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  },

  _renderHistory() {
    const container = document.getElementById('stats-history');
    if (!container) return;

    // Extract unique subjects for the filter
    const uniqueSubjects = [...new Set(this.results.map(r => r.subjectName))].filter(Boolean).sort();

    container.innerHTML = `
      <div class="flex justify-between items-center mb-4">
        <h3 style="margin: 0;">📋 Lịch sử làm bài</h3>
        <button class="btn btn-ghost btn-sm" onclick="document.getElementById('stats-filters').classList.toggle('hidden')" style="color: var(--primary); font-weight: 600;">
          <svg style="width:16px;height:16px;margin-right:4px;" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"></path></svg>
          Bộ lọc nâng cao
        </button>
      </div>

      <div id="stats-filters" class="card bg-surface mb-4 animate-fade-in-down" style="padding: var(--space-4); border: 1px solid var(--border-light); box-shadow: var(--shadow-sm); display: ${this.results.length === 0 ? 'none' : 'block'};">
        <div class="grid" style="grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: var(--space-4);">
          <div class="form-group mb-0">
            <label class="form-label text-muted" style="font-size: 0.75rem; text-transform: uppercase; font-weight: 700; letter-spacing: 0.05em;">Môn học</label>
            <select class="form-select" id="stats-filter-subject" onchange="StudentStats.onFilterChange()" style="border-color: var(--border); box-shadow: none;">
              <option value="">Tất cả môn học</option>
              ${uniqueSubjects.map(s => `<option value="${s}">${Utils.escapeHTML(s)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group mb-0">
            <label class="form-label text-muted" style="font-size: 0.75rem; text-transform: uppercase; font-weight: 700; letter-spacing: 0.05em;">Kỳ thi</label>
            <select class="form-select" id="stats-filter-exam" onchange="StudentStats.onFilterChange()" style="border-color: var(--border); box-shadow: none;">
              <option value="">Tất cả kỳ thi</option>
              ${this.examPeriods.map(e => `<option value="${e.id}">${Utils.escapeHTML(e.name)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group mb-0">
            <label class="form-label text-muted" style="font-size: 0.75rem; text-transform: uppercase; font-weight: 700; letter-spacing: 0.05em;">Từ ngày</label>
            <input type="date" class="form-input" id="stats-filter-from" onchange="StudentStats.onFilterChange()" style="border-color: var(--border); box-shadow: none;">
          </div>
          <div class="form-group mb-0">
            <label class="form-label text-muted" style="font-size: 0.75rem; text-transform: uppercase; font-weight: 700; letter-spacing: 0.05em;">Đến ngày</label>
            <input type="date" class="form-input" id="stats-filter-to" onchange="StudentStats.onFilterChange()" style="border-color: var(--border); box-shadow: none;">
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
          <div class="empty-state-text" style="max-width: 300px; margin: 0 auto;">Các bài tập hoàn thành sẽ được thống kê và hiển thị tại đây.</div>
        </div>
      `;
      return;
    }

    // Apply Filters
    let filtered = this.results.filter(r => {
      if (this.filters.subject && r.subjectName !== this.filters.subject) return false;
      if (this.filters.examPeriodId && r.examPeriodId !== this.filters.examPeriodId) return false;
      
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
          <button class="btn btn-outline btn-sm mt-4" onclick="document.getElementById('stats-filter-subject').value=''; document.getElementById('stats-filter-exam').value=''; document.getElementById('stats-filter-from').value=''; document.getElementById('stats-filter-to').value=''; StudentStats.onFilterChange();">Xóa bộ lọc</button>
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
      } else if (this.filters.sortBy === 'score') {
        valA = parseFloat(a.score);
        valB = parseFloat(b.score);
      } else if (this.filters.sortBy === 'duration') {
        valA = a.durationSeconds || 0;
        valB = b.durationSeconds || 0;
      } else if (this.filters.sortBy === 'subject') {
        valA = a.subjectName;
        valB = b.subjectName;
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
              <th style="cursor: pointer; padding: var(--space-4) var(--space-5); user-select: none; border-bottom: 1px solid var(--border-light);" onclick="StudentStats.onSort('date')">
                <div class="flex items-center hover:text-primary transition-colors font-bold uppercase tracking-wider text-xs">Ngày nộp bài ${sortIcon('date')}</div>
              </th>
              <th style="cursor: pointer; padding: var(--space-4) var(--space-5); user-select: none; border-bottom: 1px solid var(--border-light);" onclick="StudentStats.onSort('subject')">
                <div class="flex items-center hover:text-primary transition-colors font-bold uppercase tracking-wider text-xs">Môn học ${sortIcon('subject')}</div>
              </th>
              <th style="padding: var(--space-4) var(--space-5); border-bottom: 1px solid var(--border-light); font-bold uppercase tracking-wider text-xs">Kỳ thi</th>
              <th style="padding: var(--space-4) var(--space-5); text-align: center; border-bottom: 1px solid var(--border-light); font-bold uppercase tracking-wider text-xs">Kết quả</th>
              <th style="cursor: pointer; padding: var(--space-4) var(--space-5); text-align: center; user-select: none; border-bottom: 1px solid var(--border-light);" onclick="StudentStats.onSort('score')">
                <div class="flex justify-center items-center hover:text-primary transition-colors font-bold uppercase tracking-wider text-xs">Điểm ${sortIcon('score')}</div>
              </th>
              <th style="cursor: pointer; padding: var(--space-4) var(--space-5); text-align: right; user-select: none; border-bottom: 1px solid var(--border-light);" onclick="StudentStats.onSort('duration')">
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
              
              const epName = this.examPeriods.find(e => e.id === r.examPeriodId)?.name || '-';
              const subjectStyle = Utils.getSubjectStyle(r.subjectName);
              
              return `
              <tr style="transition: background-color 0.2s; border-bottom: ${index === filtered.length - 1 ? 'none' : '1px solid var(--border-light)'};" onmouseover="this.style.backgroundColor='var(--surface-hover)'" onmouseout="this.style.backgroundColor='transparent'">
                <td style="padding: var(--space-4) var(--space-5); border-bottom: ${index === filtered.length - 1 ? 'none' : '1px solid var(--border-light)'};">
                  <div class="font-medium" style="color: var(--text-primary); font-size: 0.95rem;">${Utils.formatDateTime(r.endTime || r.createdAt || r.date)}</div>
                </td>
                <td style="padding: var(--space-4) var(--space-5); border-bottom: ${index === filtered.length - 1 ? 'none' : '1px solid var(--border-light)'};">
                  <span class="badge" style="background: ${subjectStyle.color}15; color: ${subjectStyle.color}; font-weight: 700; border: 1px solid ${subjectStyle.color}30; padding: 6px 12px; border-radius: 8px;">
                    <span style="margin-right: 4px;">${subjectStyle.icon}</span> ${Utils.escapeHTML(r.subjectName)}
                  </span>
                </td>
                <td style="padding: var(--space-4) var(--space-5); font-size: 0.9rem; color: var(--text-secondary); border-bottom: ${index === filtered.length - 1 ? 'none' : '1px solid var(--border-light)'};">
                  ${Utils.escapeHTML(epName)}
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
