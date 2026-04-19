// ============================================================
// VuiHoc Pro — Student Stats Page
// ============================================================

const StudentStats = {
  results: [],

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
      this.results = await Api.get('getStudentResults', { studentId: user?.id });
      this._renderSummary();
      this._renderBySubject();
      this._renderHistory();
    } catch (error) {
      Toast.error('Không thể tải dữ liệu thống kê', 'Lỗi');
      console.error(error);
    }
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

    if (this.results.length === 0) {
      container.innerHTML = `
        <h3 class="mb-4">📋 Lịch sử làm bài</h3>
        <div class="empty-state p-8">
          <div class="empty-state-text">Chưa có lịch sử ôn tập.</div>
        </div>
      `;
      return;
    }

    // Sort by endTime (precise) or date descending
    const sorted = [...this.results].sort((a, b) => {
      const timeA = new Date(a.endTime || a.createdAt || a.date).getTime();
      const timeB = new Date(b.endTime || b.createdAt || b.date).getTime();
      return timeB - timeA;
    });

    container.innerHTML = `
      <h3 class="mb-4">📋 Lịch sử làm bài</h3>
      <div class="table-container">
        <table class="table">
          <thead>
            <tr>
              <th>Ngày nộp bài</th>
              <th>Môn</th>
              <th>Đúng/Tổng</th>
              <th>Điểm</th>
              <th>Làm bài trong</th>
            </tr>
          </thead>
          <tbody>
            ${sorted.map(r => {
              // Convert 04:20 to 04m 20s for clarity
              const rawDuration = Utils.formatDuration(r.durationSeconds || 0);
              const durationParts = rawDuration.split(':');
              const displayDuration = durationParts.length === 3 
                 ? \`\${durationParts[0]}h \${durationParts[1]}p \${durationParts[2]}s\` 
                 : \`\${durationParts[0]}p \${durationParts[1]}s\`;
                 
              return `
              <tr>
                <td>${Utils.formatDateTime(r.endTime || r.createdAt || r.date)}</td>
                <td><span class="font-semibold">${Utils.escapeHTML(r.subjectName)}</span></td>
                <td>
                  <span class="text-success font-bold">${r.correctCount}</span>
                  <span class="text-muted">/${r.totalQuestions}</span>
                </td>
                <td>
                  <span class="badge ${r.score >= 7 ? 'badge-success' : r.score >= 5 ? 'badge-warning' : 'badge-danger'}">
                    ${parseFloat(r.score).toFixed(1)}
                  </span>
                </td>
                <td class="text-muted">${displayDuration}</td>
              </tr>
            `}).join('')}
          </tbody>
        </table>
      </div>
    `;
  },
};
