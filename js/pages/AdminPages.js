// ============================================================
// VuiHoc Pro — Admin Dashboard
// ============================================================

const AdminDashboard = {
  async render() {
    return `
      <div class="layout-admin">
        ${AdminDashboard.renderSidebar('dashboard')}
        <div class="main-content">
          <div class="page-header">
            <div class="flex justify-between items-center">
              <div>
                <h1 class="page-title">Bảng điều khiển</h1>
                <p class="page-subtitle">Tổng quan hệ thống VuiHọc Pro</p>
              </div>
              <button class="sidebar-toggle" onclick="AdminDashboard.toggleSidebar()">☰</button>
            </div>
          </div>

          <!-- Stats Cards -->
          <div class="grid-4 mb-8 stagger-children" id="admin-stats">
            <div class="card skeleton" style="height: 130px;"></div>
            <div class="card skeleton" style="height: 130px;"></div>
            <div class="card skeleton" style="height: 130px;"></div>
            <div class="card skeleton" style="height: 130px;"></div>
          </div>

          <!-- Quick Actions Bento -->
          <div class="mb-8">
            <h3 class="font-bold mb-4" style="font-size: 1.25rem;">⚡ Lối tắt quản trị</h3>
            <div class="grid-4" style="gap: var(--space-4);">
              <div class="card p-0 animate-fade-in-up" style="overflow: hidden; cursor: pointer; transition: transform 0.2s; animation-delay: 0.1s;" onclick="Router.navigate('/admin/users')" onmouseover="this.style.transform='translateY(-4px)'" onmouseout="this.style.transform='translateY(0)'">
                <div style="padding: var(--space-4); background: linear-gradient(135deg, var(--primary) 0%, hsl(250, 60%, 40%) 100%); color: white; border-bottom: 1px solid var(--border-light);">
                  <div class="font-bold flex items-center gap-2"><span style="font-size: 1.2rem;">👤</span> Quản lý User</div>
                </div>
                <div style="padding: var(--space-3); background: var(--bg-surface); font-size: 0.85rem; color: var(--text-secondary);">
                  Tạo cấp mã giáo viên, học sinh...
                </div>
              </div>

              <div class="card p-0 animate-fade-in-up" style="overflow: hidden; cursor: pointer; transition: transform 0.2s; animation-delay: 0.2s;" onclick="Router.navigate('/admin/subjects')" onmouseover="this.style.transform='translateY(-4px)'" onmouseout="this.style.transform='translateY(0)'">
                <div style="padding: var(--space-4); background: linear-gradient(135deg, var(--accent-pink) 0%, hsl(330, 70%, 50%) 100%); color: white; border-bottom: 1px solid var(--border-light);">
                  <div class="font-bold flex items-center gap-2"><span style="font-size: 1.2rem;">📚</span> Quản lý Môn học</div>
                </div>
                <div style="padding: var(--space-3); background: var(--bg-surface); font-size: 0.85rem; color: var(--text-secondary);">
                  Cấu hình các môn học hệ thống...
                </div>
              </div>

              <div class="card p-0 animate-fade-in-up" style="overflow: hidden; cursor: pointer; transition: transform 0.2s; animation-delay: 0.3s;" onclick="Router.navigate('/admin/classes')" onmouseover="this.style.transform='translateY(-4px)'" onmouseout="this.style.transform='translateY(0)'">
                <div style="padding: var(--space-4); background: linear-gradient(135deg, var(--info) 0%, hsl(200, 80%, 40%) 100%); color: white; border-bottom: 1px solid var(--border-light);">
                  <div class="font-bold flex items-center gap-2"><span style="font-size: 1.2rem;">🏫</span> Quản lý Lớp học</div>
                </div>
                <div style="padding: var(--space-3); background: var(--bg-surface); font-size: 0.85rem; color: var(--text-secondary);">
                  Phân chia giáo viên chủ nhiệm...
                </div>
              </div>

              <div class="card p-0 animate-fade-in-up" style="overflow: hidden; cursor: pointer; transition: transform 0.2s; animation-delay: 0.4s;" onclick="Router.navigate('/admin/exams')" onmouseover="this.style.transform='translateY(-4px)'" onmouseout="this.style.transform='translateY(0)'">
                <div style="padding: var(--space-4); background: linear-gradient(135deg, var(--accent-orange) 0%, hsl(20, 90%, 50%) 100%); color: white; border-bottom: 1px solid var(--border-light);">
                  <div class="font-bold flex items-center gap-2"><span style="font-size: 1.2rem;">📝</span> Quản lý Kỳ thi</div>
                </div>
                <div style="padding: var(--space-3); background: var(--bg-surface); font-size: 0.85rem; color: var(--text-secondary);">
                  Mốc thời gian thi cuối kỳ, giữa kỳ...
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="sidebar-backdrop" id="sidebar-backdrop" onclick="AdminDashboard.toggleSidebar()"></div>
    `;
  },

  async afterRender() {
    try {
      const stats = await Api.get('getAdminStats');
      const container = document.getElementById('admin-stats');
      if (!container) return;

      const items = [
        { icon: '👩‍🏫', value: stats.totalTeachers, label: 'Giáo viên', color: 'var(--primary)' },
        { icon: '🎒', value: stats.totalStudents, label: 'Học sinh', color: 'var(--secondary)' },
        { icon: '❓', value: stats.totalQuestions, label: 'Câu hỏi', color: 'var(--accent-orange)' },
        { icon: '📚', value: stats.totalSubjects, label: 'Môn học', color: 'var(--accent-pink)' },
      ];

      container.innerHTML = items.map((item, i) => `
        <div class="card animate-fade-in-up" style="animation-delay: ${i * 0.1}s; display: flex; flex-direction: column; justify-content: space-between; padding: var(--space-5); border: 1px solid var(--border-light); background: var(--bg-surface);">
          <div class="flex justify-between items-center mb-4">
            <div style="width: 48px; height: 48px; border-radius: 12px; background: ${item.color}15; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; color: ${item.color}; border: 1px solid ${item.color}30;">
              ${item.icon}
            </div>
          </div>
          <div>
            <div style="font-size: 2.5rem; font-weight: 800; line-height: 1; margin-bottom: 8px; color: ${item.color}; letter-spacing: -1px;">${item.value}</div>
            <div style="font-size: 0.85rem; font-weight: 700; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.05em;">${item.label}</div>
          </div>
        </div>
      `).join('');
    } catch (e) {
      console.error(e);
    }
  },

  renderSidebar(activePage = '') {
    const links = [
      { id: 'dashboard', icon: '📊', label: 'Bảng điều khiển', path: '/admin' },
      { id: 'users', icon: '👤', label: 'Người dùng', path: '/admin/users' },
      { id: 'classes', icon: '🏫', label: 'Lớp học', path: '/admin/classes' },
      { id: 'subjects', icon: '📚', label: 'Môn học', path: '/admin/subjects' },
      { id: 'exams', icon: '📝', label: 'Kỳ thi', path: '/admin/exams' },
      { id: 'settings', icon: '⚙️', label: 'Cài đặt', path: '/admin/settings' },
    ];

    return `
      <aside class="sidebar" id="admin-sidebar">
        <div class="sidebar-header">
          <div class="sidebar-brand">
            <span class="sidebar-brand-icon">${CONFIG.APP_ICON}</span>
            <span>${CONFIG.APP_NAME}</span>
          </div>
          <div class="sidebar-role">Quản trị viên</div>
        </div>
        <nav class="sidebar-nav">
          <div class="sidebar-section">
            <div class="sidebar-section-title">Quản lý</div>
            ${links.map(l => `
              <button class="sidebar-link ${activePage === l.id ? 'active' : ''}" onclick="Router.navigate('${l.path}')">
                <span class="sidebar-link-icon">${l.icon}</span>
                <span>${l.label}</span>
              </button>
            `).join('')}
          </div>
        </nav>
        <div class="sidebar-footer">
          <button class="sidebar-link" onclick="Auth.logout()">
            <span class="sidebar-link-icon">🚪</span>
            <span>Đăng xuất</span>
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
};

// ============================================================
// Admin Users Page (simplified)
// ============================================================
const AdminUsers = {
  async render() {
    return `
      <div class="layout-admin">
        ${AdminDashboard.renderSidebar('users')}
        <div class="main-content">
          <div class="page-header">
            <div class="flex justify-between items-center">
              <div>
                <h1 class="page-title">👤 Quản lý người dùng</h1>
                <p class="page-subtitle">Tạo và quản lý tài khoản giáo viên, học sinh</p>
              </div>
              <div class="flex gap-3">
                <button class="sidebar-toggle" onclick="AdminDashboard.toggleSidebar()">☰</button>
                <button class="btn btn-primary btn-sm" onclick="AdminUsers.showCreateModal()">+ Tạo mới</button>
              </div>
            </div>
          </div>

          <!-- Filter Tabs -->
          <div class="tabs mb-6">
            <button class="tab active" onclick="AdminUsers.filterRole('all', this)">Tất cả</button>
            <button class="tab" onclick="AdminUsers.filterRole('teacher', this)">👩‍🏫 Giáo viên</button>
            <button class="tab" onclick="AdminUsers.filterRole('student', this)">🎒 Học sinh</button>
          </div>

          <!-- Users Table -->
          <div class="card" id="users-table-container">
            <div class="skeleton" style="height: 300px;"></div>
          </div>
        </div>
      </div>
      <div class="sidebar-backdrop" id="sidebar-backdrop" onclick="AdminDashboard.toggleSidebar()"></div>

      <!-- User Form Modal -->
      <div id="user-modal" class="modal-overlay" style="display: none; align-items: center; justify-content: center;" onclick="AdminUsers.closeModal()">
        <div class="modal" style="max-width: 500px; width: 100%;" onclick="event.stopPropagation()">
          <div class="modal-header">
            <h3 class="modal-title" id="user-modal-title">Tạo người dùng mới</h3>
            <button class="modal-close" onclick="AdminUsers.closeModal()">×</button>
          </div>
          <div class="modal-body">
            <form id="user-form" onsubmit="AdminUsers.saveUser(event)">
              <input type="hidden" id="user-id" value="">
              <div class="form-group">
                <label class="form-label">Họ tên *</label>
                <input type="text" class="form-input" id="user-name" required placeholder="Nguyễn Văn A">
              </div>
              <div class="form-group">
                <label class="form-label">Email</label>
                <input type="email" class="form-input" id="user-email" placeholder="email@example.com">
                <small class="form-hint">Dùng để gửi thông báo mã đăng nhập tự động</small>
              </div>
              <div class="grid-2">
                <div class="form-group">
                  <label class="form-label">Vai trò *</label>
                  <select class="form-select" id="user-role" required>
                    <option value="student">Học sinh</option>
                    <option value="teacher">Giáo viên</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Lớp học</label>
                  <select class="form-select" id="user-classId">
                    <option value="">-- Chọn lớp (Tùy chọn) --</option>
                  </select>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Trạng thái *</label>
                <select class="form-select" id="user-status" required>
                  <option value="active">Hoạt động</option>
                  <option value="inactive">Khóa (Inactive)</option>
                </select>
              </div>
              <div class="modal-footer" style="margin-top: var(--space-6);">
                <button type="button" class="btn btn-ghost" onclick="AdminUsers.closeModal()">Hủy</button>
                <button type="submit" class="btn btn-primary" id="user-submit-btn">Lưu người dùng</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;
  },

  users: [],
  classes: [],
  currentFilter: 'all',

  async afterRender() {
    try {
      const [users, classes] = await Promise.all([
        Api.get('getUsers'),
        Api.get('getClasses')
      ]);
      this.users = users;
      this.classes = classes.filter(c => c.status === 'active');
      this._renderDropdowns();
      this._renderTable();
    } catch (e) {
      Toast.error('Không thể tải danh sách người dùng', 'Lỗi');
    }
  },

  _renderDropdowns() {
    const classSelect = document.getElementById('user-classId');
    if (!classSelect) return;
    classSelect.innerHTML = '<option value="">-- Chọn lớp (Tùy chọn) --</option>' + 
      this.classes.map(c => `<option value="${c.id}">${Utils.escapeHTML(c.name)} (Khối ${c.gradeLevel})</option>`).join('');
  },

  filterRole(role, btn) {
    this.currentFilter = role;
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    if (btn) btn.classList.add('active');
    this._renderTable();
  },

  _renderTable() {
    const container = document.getElementById('users-table-container');
    if (!container) return;

    let filtered = this.users;
    if (this.currentFilter !== 'all') {
      filtered = this.users.filter(u => u.role === this.currentFilter);
    }

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-state p-8">
          <div class="empty-state-icon">👤</div>
          <div class="empty-state-title">Chưa có người dùng</div>
          <div class="empty-state-text">Bấm "Tạo mới" để thêm giáo viên hoặc học sinh.</div>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="table-container card pb-0 mb-0" style="border: 1px solid var(--border-light); overflow: visible; position: relative;">
        <table class="table" style="width: 100%; border-collapse: separate; border-spacing: 0;">
          <thead style="position: sticky; top: -1px; z-index: 15; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
            <tr>
              <th style="background: var(--bg-surface, #ffffff); border-bottom: 2px solid var(--border-light); width: 120px; font-weight: 800; font-size: 0.85rem; padding: var(--space-4);">Mã Đăng Nhập</th>
              <th style="background: var(--bg-surface, #ffffff); border-bottom: 2px solid var(--border-light); font-weight: 800; font-size: 0.85rem; padding: var(--space-4);">Họ Tên</th>
              <th style="background: var(--bg-surface, #ffffff); border-bottom: 2px solid var(--border-light); width: 140px; font-weight: 800; font-size: 0.85rem; padding: var(--space-4);">Vai trò</th>
              <th style="background: var(--bg-surface, #ffffff); border-bottom: 2px solid var(--border-light); width: 140px; font-weight: 800; font-size: 0.85rem; padding: var(--space-4);">Lớp</th>
              <th style="background: var(--bg-surface, #ffffff); border-bottom: 2px solid var(--border-light); font-weight: 800; font-size: 0.85rem; padding: var(--space-4);">Email</th>
              <th style="background: var(--bg-surface, #ffffff); border-bottom: 2px solid var(--border-light); width: 120px; font-weight: 800; font-size: 0.85rem; padding: var(--space-4); text-align: center;">Trạng thái</th>
              <th style="background: var(--bg-surface, #ffffff); border-bottom: 2px solid var(--border-light); width: 130px; font-weight: 800; font-size: 0.85rem; padding: var(--space-4); text-align: center;">Thao tác</th>
            </tr>
          </thead>
          <tbody style="background: var(--bg-surface, #ffffff);">
            ${filtered.map(u => {
              const uClass = this.classes.find(c => c.id === u.classId);
              return `
              <tr>
                <td style="padding: var(--space-4);"><code style="background: var(--primary-bg); padding: 4px 8px; border-radius: 4px; font-weight: 700; color: var(--primary); font-size: 1.1em; letter-spacing: 2px;">${u.code}</code></td>
                <td class="font-bold" style="padding: var(--space-4); color: var(--text-primary);">${Utils.escapeHTML(u.name)}</td>
                <td style="padding: var(--space-4);"><span class="badge ${u.role === 'teacher' ? 'badge-primary' : 'badge-info'}" style="font-weight: 700; font-size: 0.75rem;">${u.role === 'teacher' ? '👩‍🏫 Giáo viên' : '🎒 Học sinh'}</span></td>
                <td style="padding: var(--space-4);">${uClass ? Utils.escapeHTML(uClass.name) : '—'}</td>
                <td class="text-muted" style="padding: var(--space-4); font-size: var(--font-size-sm);"><a href="mailto:${u.email || ''}">${u.email || '—'}</a></td>
                <td style="padding: var(--space-4); text-align: center;"><span class="badge ${u.status === 'active' ? 'badge-success' : 'badge-danger'}" style="font-weight: 800; font-size: 0.75rem;">${u.status === 'active' ? 'Hoạt động' : 'Khóa'}</span></td>
                <td style="padding: var(--space-4); text-align: center;">
                  <div class="flex gap-2 justify-center">
                    <button class="btn btn-ghost btn-sm" style="color: var(--info); padding: 4px 8px;" onclick="AdminUsers.editUser('${u.id}')" title="Sửa thông tin">
                      ✏️
                    </button>
                    <button class="btn btn-ghost btn-sm" style="color: var(--warning); padding: 4px 8px;" onclick="AdminUsers.resetCode('${u.id}')" title="Cấp lại mã đăng nhập tự động">
                      🔄
                    </button>
                    <button class="btn btn-ghost btn-sm" style="color: var(--danger); padding: 4px 8px;" onclick="AdminUsers.deleteUser('${u.id}', '${Utils.escapeHTML(u.name)}')" title="Xóa người dùng">
                      <svg style="width:18px;height:18px" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                  </div>
                </td>
              </tr>
            `}).join('')}
          </tbody>
        </table>
      </div>
    `;
  },

  showCreateModal() {
    document.getElementById('user-id').value = '';
    document.getElementById('user-form').reset();
    document.getElementById('user-modal-title').textContent = 'Tạo người dùng mới';
    document.getElementById('user-modal').style.display = 'flex';
  },

  editUser(userId) {
    const user = this.users.find(u => u.id === userId);
    if (!user) return;
    
    document.getElementById('user-id').value = user.id;
    document.getElementById('user-name').value = user.name || '';
    document.getElementById('user-email').value = user.email || '';
    document.getElementById('user-role').value = user.role || 'student';
    document.getElementById('user-classId').value = user.classId || '';
    document.getElementById('user-status').value = user.status || 'active';
    
    document.getElementById('user-modal-title').textContent = 'Sửa thông tin người dùng';
    document.getElementById('user-modal').style.display = 'flex';
  },

  closeModal() {
    document.getElementById('user-modal').style.display = 'none';
  },

  async saveUser(event) {
    event.preventDefault();
    const btn = document.getElementById('user-submit-btn');
    btn.disabled = true;
    btn.textContent = 'Đang lưu...';

    const userId = document.getElementById('user-id').value;
    const data = {
      name: document.getElementById('user-name').value,
      email: document.getElementById('user-email').value,
      role: document.getElementById('user-role').value,
      classId: document.getElementById('user-classId').value,
      status: document.getElementById('user-status').value
    };

    try {
      if (userId) {
        // Edit existing
        data.id = userId;
        await Api.post('updateUser', data);
        Toast.success('Cập nhật người dùng thành công!', 'Thành công');
      } else {
        // Create new
        const result = await Api.post('createUser', data);
        Toast.success(`Tạo mới thành công! Mã đăng nhập: ${result.code}`, 'Thành công');
        if (data.email) {
          Api.post('sendEmail', {
            type: data.role === 'teacher' ? 'create_teacher' : 'create_student',
            name: data.name,
            email: data.email,
            code: result.code
          }).catch(console.error);
        }
      }
      this.closeModal();
      this.afterRender(); // Reload table
    } catch (e) {
      Toast.error(e.message, 'Lỗi lưu người dùng');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Lưu người dùng';
    }
  },

  async resetCode(userId) {
    const isConfirmed = await Utils.confirm('Đặt lại mã?', 'Xác nhận reset mã đăng nhập? Mã mới sẽ được gửi qua email (nếu có).', 'warning');
    if (!isConfirmed) return;
    try {
      const user = this.users.find(u => u.id === userId);
      const result = await Api.post('resetCode', { userId });
      
      await Utils.confirm('Reset thành công!', 'Mã đăng nhập MỚI của tài khoản này là:\n\n' + result.newCode, 'success');
      
      if (user && user.email) {
         Api.post('sendEmail', {
           type: 'reset_code',
           name: user.name,
           email: user.email,
           code: result.newCode
         }).catch(console.error);
      }
      
      this.afterRender(); // reload
    } catch (e) {
      Toast.error(e.message, 'Lỗi');
    }
  },

  async deleteUser(userId, userName) {
    const isConfirmed = await Utils.confirm('Xóa tài khoản?', `Bạn có chắc chắn muốn xóa hệ thống người dùng "${userName}" không?\nHành động này không thể hoàn tác.`, 'danger');
    if (!isConfirmed) return;
    try {
      await Api.post('deleteUser', { id: userId });
      Toast.success(`Đã xóa người dùng ${userName}`);
      this.afterRender();
    } catch (e) {
      Toast.error(e.message, 'Lỗi xóa người dùng');
    }
  },
};

// ============================================================
// Admin Subjects Page (simplified)
// ============================================================
const AdminSubjects = {
  async render() {
    return `
      <div class="layout-admin">
        ${AdminDashboard.renderSidebar('subjects')}
        <div class="main-content">
          <div class="page-header flex justify-between items-center">
            <div>
              <h1 class="page-title">📚 Quản lý môn học</h1>
              <p class="page-subtitle">Cấu hình các môn học theo khối lớp</p>
            </div>
            <div class="flex gap-3">
              <button class="sidebar-toggle" onclick="AdminDashboard.toggleSidebar()">☰</button>
              <button class="btn btn-primary btn-sm" onclick="AdminSubjects.showCreateModal()">+ Tạo mới</button>
            </div>
          </div>
          <div class="grid-auto" id="subjects-grid">
            <div class="card skeleton" style="height: 150px;"></div>
          </div>
        </div>
      </div>
      <div class="sidebar-backdrop" id="sidebar-backdrop" onclick="AdminDashboard.toggleSidebar()"></div>

      <!-- Subject Form Modal -->
      <div id="subject-modal" class="modal-overlay" style="display: none; align-items: center; justify-content: center;" onclick="AdminSubjects.closeModal()">
        <div class="modal" style="max-width: 500px; width: 100%;" onclick="event.stopPropagation()">
          <div class="modal-header">
            <h3 class="modal-title" id="subject-modal-title">Tạo môn học</h3>
            <button class="modal-close" onclick="AdminSubjects.closeModal()">×</button>
          </div>
          <div class="modal-body">
            <form id="subject-form" onsubmit="AdminSubjects.saveSubject(event)">
              <input type="hidden" id="subject-id" value="">
              <div class="form-group">
                <label class="form-label">Tên môn học *</label>
                <input type="text" class="form-input" id="subject-name" required placeholder="Toán học">
              </div>
              <div class="grid-2">
                <div class="form-group">
                  <label class="form-label">Khối lớp *</label>
                  <select class="form-select" id="subject-gradeLevel" required>
                    <option value="Tiểu học">Khối Tiểu học</option>
                    <option value="THCS">Khối THCS</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Trạng thái *</label>
                  <select class="form-select" id="subject-status" required>
                    <option value="active">Hoạt động</option>
                    <option value="inactive">Tắt</option>
                  </select>
                </div>
              </div>
              <div class="grid-2">
                <div class="form-group">
                  <label class="form-label">Biểu tượng (Icon)</label>
                  <input type="text" class="form-input" id="subject-icon" placeholder="📚">
                </div>
                <div class="form-group">
                  <label class="form-label">Màu sắc (Color/Hex)</label>
                  <input type="text" class="form-input" id="subject-color" placeholder="var(--primary)">
                </div>
              </div>
              <div class="modal-footer" style="margin-top: var(--space-6);">
                <button type="button" class="btn btn-ghost" onclick="AdminSubjects.closeModal()">Hủy</button>
                <button type="submit" class="btn btn-primary" id="subject-submit-btn">Lưu môn học</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;
  },

  subjects: [],

  async afterRender() {
    try {
      this.subjects = await Api.get('getSubjects', {});
      const container = document.getElementById('subjects-grid');
      if (!container) return;

      container.innerHTML = this.subjects.map(s => {
        const style = Utils.getSubjectStyle(s.name);
        return `
          <div class="card card-hover" style="border-top: 4px solid ${s.color || style.color}; position: relative;">
            <button class="btn btn-ghost btn-sm" style="position: absolute; top: 10px; right: 10px;" onclick="AdminSubjects.editSubject('${s.id}')">✏️</button>
            <div style="font-size: 2.5rem; margin-bottom: var(--space-3);">${s.icon || style.icon}</div>
            <h4>${Utils.escapeHTML(s.name)}</h4>
            <p class="text-muted" style="font-size: var(--font-size-sm);">${String(s.gradeLevel || '').includes('Khối') ? s.gradeLevel : 'Khối ' + (s.gradeLevel || 'N/A')}</p>
            <span class="badge ${s.status === 'active' ? 'badge-success' : 'badge-danger'} mt-2">
              ${s.status === 'active' ? 'Hoạt động' : 'Tắt'}
            </span>
          </div>
        `;
      }).join('');
    } catch (e) {
      Toast.error('Không thể tải danh sách môn học', 'Lỗi');
    }
  },

  showCreateModal() {
    document.getElementById('subject-id').value = '';
    document.getElementById('subject-form').reset();
    document.getElementById('subject-modal-title').textContent = 'Tạo môn học';
    document.getElementById('subject-modal').style.display = 'flex';
  },

  editSubject(id) {
    const s = this.subjects.find(x => x.id === id);
    if (!s) return;
    document.getElementById('subject-id').value = s.id;
    document.getElementById('subject-name').value = s.name || '';
    document.getElementById('subject-gradeLevel').value = s.gradeLevel || 'Tiểu học';
    document.getElementById('subject-status').value = s.status || 'active';
    document.getElementById('subject-icon').value = s.icon || '';
    document.getElementById('subject-color').value = s.color || '';

    document.getElementById('subject-modal-title').textContent = 'Sửa môn học';
    document.getElementById('subject-modal').style.display = 'flex';
  },

  closeModal() {
    document.getElementById('subject-modal').style.display = 'none';
  },

  async saveSubject(event) {
    event.preventDefault();
    const btn = document.getElementById('subject-submit-btn');
    btn.disabled = true;
    btn.textContent = 'Đang lưu...';

    const id = document.getElementById('subject-id').value;
    const data = {
      name: document.getElementById('subject-name').value,
      gradeLevel: document.getElementById('subject-gradeLevel').value,
      status: document.getElementById('subject-status').value,
      icon: document.getElementById('subject-icon').value,
      color: document.getElementById('subject-color').value
    };

    try {
      if (id) {
        data.id = id;
        await Api.post('updateSubject', data);
        Toast.success('Đã cập nhật môn học!');
      } else {
        await Api.post('createSubject', data);
        Toast.success('Đã tạo môn học mới!');
      }
      this.closeModal();
      this.afterRender();
    } catch (e) {
      Toast.error(e.message, 'Lỗi lưu dữ liệu');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Lưu môn học';
    }
  }
};

// ============================================================
// Admin Exam Periods (simplified)
// ============================================================
const AdminExamPeriods = {
  async render() {
    return `
      <div class="layout-admin">
        ${AdminDashboard.renderSidebar('exams')}
        <div class="main-content">
          <div class="page-header flex justify-between items-center">
            <div>
              <h1 class="page-title">📝 Quản lý kỳ thi</h1>
              <p class="page-subtitle">Thiết lập các kỳ kiểm tra</p>
            </div>
            <div class="flex gap-3">
              <button class="sidebar-toggle" onclick="AdminDashboard.toggleSidebar()">☰</button>
              <button class="btn btn-primary btn-sm" onclick="AdminExamPeriods.showCreateModal()">+ Tạo mới</button>
            </div>
          </div>
          <div class="grid-auto" id="exams-grid">
            <div class="card skeleton" style="height: 100px;"></div>
          </div>
        </div>
      </div>
      <div class="sidebar-backdrop" id="sidebar-backdrop" onclick="AdminDashboard.toggleSidebar()"></div>

      <!-- Exam Period Form Modal -->
      <div id="exam-modal" class="modal-overlay" style="display: none; align-items: center; justify-content: center;" onclick="AdminExamPeriods.closeModal()">
        <div class="modal" style="max-width: 500px; width: 100%;" onclick="event.stopPropagation()">
          <div class="modal-header">
            <h3 class="modal-title" id="exam-modal-title">Tạo kỳ thi</h3>
            <button class="modal-close" onclick="AdminExamPeriods.closeModal()">×</button>
          </div>
          <div class="modal-body">
            <form id="exam-form" onsubmit="AdminExamPeriods.saveExam(event)">
              <input type="hidden" id="exam-id" value="">
              <div class="form-group">
                <label class="form-label">Tên kỳ thi *</label>
                <input type="text" class="form-input" id="exam-name" required placeholder="Giữa Kỳ 1">
              </div>
              <div class="grid-2">
                <div class="form-group">
                  <label class="form-label">Khối lớp *</label>
                  <select class="form-select" id="exam-gradeLevel" required>
                    <option value="Tiểu học">Khối Tiểu học</option>
                    <option value="THCS">Khối THCS</option>
                    <option value="all">Tất cả</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Trạng thái *</label>
                  <select class="form-select" id="exam-status" required>
                    <option value="active">Hoạt động</option>
                    <option value="inactive">Tắt</option>
                  </select>
                </div>
              </div>
              <div class="modal-footer" style="margin-top: var(--space-6);">
                <button type="button" class="btn btn-ghost" onclick="AdminExamPeriods.closeModal()">Hủy</button>
                <button type="submit" class="btn btn-primary" id="exam-submit-btn">Lưu kỳ thi</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;
  },

  periods: [],

  async afterRender() {
    try {
      this.periods = await Api.get('getExamPeriods');
      const container = document.getElementById('exams-grid');
      if (!container) return;

      container.innerHTML = this.periods.map(ep => `
        <div class="card card-hover" style="text-align: center; position: relative;">
          <button class="btn btn-ghost btn-sm" style="position: absolute; top: 10px; right: 10px;" onclick="AdminExamPeriods.editExam('${ep.id}')">✏️</button>
          <div style="font-size: 2rem; margin-bottom: var(--space-2);">📝</div>
          <h4>${Utils.escapeHTML(ep.name)}</h4>
          <p class="text-muted" style="font-size: var(--font-size-sm);">${ep.gradeLevel === 'all' ? 'Tất cả các khối' : (String(ep.gradeLevel).includes('Khối') ? ep.gradeLevel : 'Khối ' + ep.gradeLevel)}</p>
          <span class="badge ${ep.status === 'active' ? 'badge-success' : 'badge-danger'} mt-2">
            ${ep.status === 'active' ? 'Hoạt động' : 'Tắt'}
          </span>
        </div>
      `).join('');
    } catch (e) {
      Toast.error('Không thể tải kỳ thi', 'Lỗi');
    }
  },

  showCreateModal() {
    document.getElementById('exam-id').value = '';
    document.getElementById('exam-form').reset();
    document.getElementById('exam-modal-title').textContent = 'Tạo kỳ thi mới';
    document.getElementById('exam-modal').style.display = 'flex';
  },

  editExam(id) {
    const ep = this.periods.find(x => x.id === id);
    if (!ep) return;
    document.getElementById('exam-id').value = ep.id;
    document.getElementById('exam-name').value = ep.name || '';
    document.getElementById('exam-gradeLevel').value = ep.gradeLevel || 'THCS';
    document.getElementById('exam-status').value = ep.status || 'active';

    document.getElementById('exam-modal-title').textContent = 'Sửa kỳ thi';
    document.getElementById('exam-modal').style.display = 'flex';
  },

  closeModal() {
    document.getElementById('exam-modal').style.display = 'none';
  },

  async saveExam(event) {
    event.preventDefault();
    const btn = document.getElementById('exam-submit-btn');
    btn.disabled = true;
    btn.textContent = 'Đang lưu...';

    const id = document.getElementById('exam-id').value;
    const data = {
      name: document.getElementById('exam-name').value,
      gradeLevel: document.getElementById('exam-gradeLevel').value,
      status: document.getElementById('exam-status').value
    };

    try {
      if (id) {
        data.id = id;
        await Api.post('updateExamPeriod', data);
        Toast.success('Đã cập nhật kỳ thi!');
      } else {
        await Api.post('createExamPeriod', data);
        Toast.success('Đã tạo kỳ thi mới!');
      }
      this.closeModal();
      this.afterRender();
    } catch (e) {
      Toast.error(e.message, 'Lỗi lưu kỳ thi');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Lưu kỳ thi';
    }
  }
};

// ============================================================
// Admin Classes (simplified)
// ============================================================
const AdminClasses = {
  async render() {
    return `
      <div class="layout-admin">
        ${AdminDashboard.renderSidebar('classes')}
        <div class="main-content">
          <div class="page-header flex justify-between items-center">
            <div>
              <h1 class="page-title">🏫 Quản lý lớp học</h1>
              <p class="page-subtitle">Cấu hình lớp và phân công giáo viên</p>
            </div>
            <div class="flex gap-3">
              <button class="sidebar-toggle" onclick="AdminDashboard.toggleSidebar()">☰</button>
              <button class="btn btn-primary btn-sm" onclick="AdminClasses.showCreateModal()">+ Tạo mới</button>
            </div>
          </div>
          <div class="grid-auto" id="classes-grid">
            <div class="card skeleton" style="height: 120px;"></div>
          </div>
        </div>
      </div>
      <div class="sidebar-backdrop" id="sidebar-backdrop" onclick="AdminDashboard.toggleSidebar()"></div>

      <!-- Class Form Modal -->
      <div id="class-modal" class="modal-overlay" style="display: none; align-items: center; justify-content: center;" onclick="AdminClasses.closeModal()">
        <div class="modal" style="max-width: 500px; width: 100%;" onclick="event.stopPropagation()">
          <div class="modal-header">
            <h3 class="modal-title" id="class-modal-title">Tạo lớp học</h3>
            <button class="modal-close" onclick="AdminClasses.closeModal()">×</button>
          </div>
          <div class="modal-body">
            <form id="class-form" onsubmit="AdminClasses.saveClass(event)">
              <input type="hidden" id="class-id" value="">
              <div class="form-group">
                <label class="form-label">Tên lớp *</label>
                <input type="text" class="form-input" id="class-name" required placeholder="6A1">
              </div>
              <div class="grid-2">
                <div class="form-group">
                  <label class="form-label">Khối lớp *</label>
                  <select class="form-select" id="class-gradeLevel" required>
                    <option value="1">Khối 1</option>
                    <option value="2">Khối 2</option>
                    <option value="3">Khối 3</option>
                    <option value="4">Khối 4</option>
                    <option value="5">Khối 5</option>
                    <option value="6">Khối 6</option>
                    <option value="7">Khối 7</option>
                    <option value="8">Khối 8</option>
                    <option value="9">Khối 9</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Giáo viên chủ nhiệm</label>
                  <select class="form-select" id="class-teacherId">
                    <option value="">-- Chưa phân công --</option>
                  </select>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Trạng thái *</label>
                <select class="form-select" id="class-status" required>
                  <option value="active">Hoạt động</option>
                  <option value="inactive">Tắt</option>
                </select>
              </div>
              <div class="modal-footer" style="margin-top: var(--space-6);">
                <button type="button" class="btn btn-ghost" onclick="AdminClasses.closeModal()">Hủy</button>
                <button type="submit" class="btn btn-primary" id="class-submit-btn">Lưu lớp học</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;
  },

  classes: [],
  teachers: [],

  async afterRender() {
    try {
      const [classes, users] = await Promise.all([
        Api.get('getClasses'),
        Api.get('getUsers'),
      ]);
      this.classes = classes;

      const container = document.getElementById('classes-grid');
      if (!container) return;
      
      const teacherSelect = document.getElementById('class-teacherId');
      if (teacherSelect) {
        const activeTeachers = users.filter(u => u.role === 'teacher' && u.status === 'active');
        teacherSelect.innerHTML = '<option value="">-- Chưa phân công --</option>' + 
          activeTeachers.map(t => `<option value="${t.id}">${Utils.escapeHTML(t.name)}</option>`).join('');
      }

      container.innerHTML = this.classes.map(c => {
        // Teacher is defined by c.teacherId
        const teacher = users.find(u => u.id === c.teacherId);
        const studentCount = users.filter(u => u.classId === c.id && u.role === 'student').length;
        return `
          <div class="card card-hover" style="position: relative;">
            <button class="btn btn-ghost btn-sm" style="position: absolute; top: 10px; right: 10px;" onclick="AdminClasses.editClass('${c.id}')">✏️</button>
            <div style="font-size: 2rem; margin-bottom: var(--space-2);">🏫</div>
            <h4>${Utils.escapeHTML(c.name)}</h4>
            <p class="text-secondary" style="font-size: var(--font-size-sm);">Khối ${c.gradeLevel}</p>
            <p class="text-muted mt-2" style="font-size: var(--font-size-xs);">
              👩‍🏫 ${teacher ? Utils.escapeHTML(teacher.name) : 'Chưa phân công'}<br>
              🎒 ${studentCount} học sinh
            </p>
            <span class="badge ${c.status === 'active' ? 'badge-success' : 'badge-danger'} mt-2">
              ${c.status === 'active' ? 'Hoạt động' : 'Tắt'}
            </span>
          </div>
        `;
      }).join('');
    } catch (e) {
      Toast.error('Không thể tải lớp học', 'Lỗi');
    }
  },

  showCreateModal() {
    document.getElementById('class-id').value = '';
    document.getElementById('class-form').reset();
    document.getElementById('class-modal-title').textContent = 'Tạo lớp học mới';
    document.getElementById('class-modal').style.display = 'flex';
  },

  editClass(id) {
    const c = this.classes.find(x => x.id === id);
    if (!c) return;
    document.getElementById('class-id').value = c.id;
    document.getElementById('class-name').value = c.name || '';
    document.getElementById('class-gradeLevel').value = c.gradeLevel || '1';
    document.getElementById('class-teacherId').value = c.teacherId || '';
    document.getElementById('class-status').value = c.status || 'active';

    document.getElementById('class-modal-title').textContent = 'Sửa lớp học';
    document.getElementById('class-modal').style.display = 'flex';
  },

  closeModal() {
    document.getElementById('class-modal').style.display = 'none';
  },

  async saveClass(event) {
    event.preventDefault();
    const btn = document.getElementById('class-submit-btn');
    btn.disabled = true;
    btn.textContent = 'Đang lưu...';

    const id = document.getElementById('class-id').value;
    const data = {
      name: document.getElementById('class-name').value,
      gradeLevel: parseInt(document.getElementById('class-gradeLevel').value, 10),
      teacherId: document.getElementById('class-teacherId').value || null,
      status: document.getElementById('class-status').value
    };

    try {
      if (id) {
        data.id = id;
        await Api.post('updateClass', data);
        Toast.success('Đã cập nhật lớp học!');
      } else {
        await Api.post('createClass', data);
        Toast.success('Đã tạo lớp học mới!');
      }
      this.closeModal();
      this.afterRender();
    } catch (e) {
      Toast.error(e.message, 'Lỗi lưu dữ liệu');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Lưu lớp';
    }
  }
};

// ============================================================
// Admin Settings
// ============================================================
const AdminSettings = {
  settings: {},

  render() {
    return `
      <div class="layout-admin">
        ${AdminDashboard.renderSidebar('settings')}
        <div class="main-content">
          <div class="page-header flex justify-between items-center">
            <div>
              <h1 class="page-title">⚙️ Cài đặt</h1>
              <p class="page-subtitle">Cấu hình hệ thống và Email</p>
            </div>
            <button class="sidebar-toggle" onclick="AdminDashboard.toggleSidebar()">☰</button>
          </div>

          <div class="card mb-6">
            <h3 class="mb-4">🔑 Đổi mật khẩu Admin</h3>
            <form id="form-change-password" onsubmit="AdminSettings.changePassword(event)">
              <div class="form-group">
                <label class="form-label">Mật khẩu hiện tại *</label>
                <input type="password" class="form-input" id="current-password" required />
              </div>
              <div class="form-group">
                <label class="form-label">Mật khẩu mới *</label>
                <input type="password" class="form-input" id="new-password" required minlength="6" />
              </div>
              <div class="form-group">
                <label class="form-label">Xác nhận mật khẩu mới *</label>
                <input type="password" class="form-input" id="confirm-password" required />
              </div>
              <button type="submit" class="btn btn-primary" id="btn-change-pwd">Đổi mật khẩu</button>
            </form>
          </div>

          <div class="card mb-6">
            <h3 class="mb-4">📧 Cấu hình EmailJS (Thay thế SmtpJS)</h3>
            <p class="text-secondary mb-4">Đăng ký tài khoản miễn phí tại <a href="https://www.emailjs.com/" target="_blank" style="color: var(--primary);">EmailJS.com</a>. Cấu hình Email Template chứa biến <code>{{subject}}</code> ở tiêu đề và <code>{{{html_body}}}</code> ở nội dung.</p>
            <form id="form-email-config" onsubmit="AdminSettings.saveEmailConfig(event)">
              <div class="grid-2">
                <div class="form-group">
                  <label class="form-label">Service ID *</label>
                  <input type="text" class="form-input" id="emailjs-service-id" placeholder="service_xxxxxxxx" required />
                </div>
                <div class="form-group">
                  <label class="form-label">Template ID *</label>
                  <input type="text" class="form-input" id="emailjs-template-id" placeholder="template_xxxxxxxx" required />
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Public Key (User ID) *</label>
                <input type="text" class="form-input" id="emailjs-public-key" placeholder="xxxx_xxxxxxxxxxxx" required />
              </div>
              <button type="submit" class="btn btn-primary" id="btn-save-email">Lưu cấu hình EmailJS</button>
            </form>
          </div>

          <div class="card">
            <h3 class="mb-4">📝 Cấu hình Mẫu Email (Email Templates)</h3>
            <p class="text-secondary mb-4">Sử dụng các biến động: <code>{name}</code> (Tên người dùng), <code>{code}</code> (Mã đăng nhập), <code>{email}</code> (Email người dùng).</p>
            
            <form id="form-email-templates" onsubmit="AdminSettings.saveTemplates(event)">
              <div class="form-group">
                <label class="form-label">1. Email tạo tài khoản Giáo viên mới</label>
                <input type="text" class="form-input mb-2" id="tpl-teacher-subject" placeholder="Tiêu đề email" />
                <textarea class="form-input" id="tpl-teacher-body" rows="4" placeholder="Nội dung email..."></textarea>
              </div>

              <div class="form-group" style="margin-top: 1.5rem;">
                <label class="form-label">2. Email tạo tài khoản Học sinh mới</label>
                <input type="text" class="form-input mb-2" id="tpl-student-subject" placeholder="Tiêu đề email" />
                <textarea class="form-input" id="tpl-student-body" rows="4" placeholder="Nội dung email..."></textarea>
              </div>

              <div class="form-group" style="margin-top: 1.5rem;">
                <label class="form-label">3. Email thông báo Reset mã đăng nhập</label>
                <input type="text" class="form-input mb-2" id="tpl-reset-subject" placeholder="Tiêu đề email" />
                <textarea class="form-input" id="tpl-reset-body" rows="4" placeholder="Nội dung email..."></textarea>
              </div>

              <button type="submit" class="btn btn-primary" id="btn-save-templates">Lưu Mẫu Email</button>
            </form>
          </div>

        </div>
      </div>
      <div class="sidebar-backdrop" id="sidebar-backdrop" onclick="AdminDashboard.toggleSidebar()"></div>
    `;
  },

  async afterRender() {
    try {
      this.settings = await Api.get('getSettings');
      
      // Load Email Config
      if (this.settings['emailjs_service_id']) document.getElementById('emailjs-service-id').value = this.settings['emailjs_service_id'];
      if (this.settings['emailjs_template_id']) document.getElementById('emailjs-template-id').value = this.settings['emailjs_template_id'];
      if (this.settings['emailjs_public_key']) document.getElementById('emailjs-public-key').value = this.settings['emailjs_public_key'];

      // Load Templates
      if (this.settings['tpl_teacher_subject']) document.getElementById('tpl-teacher-subject').value = this.settings['tpl_teacher_subject'];
      if (this.settings['tpl_teacher_body']) document.getElementById('tpl-teacher-body').value = this.settings['tpl_teacher_body'];
      
      if (this.settings['tpl_student_subject']) document.getElementById('tpl-student-subject').value = this.settings['tpl_student_subject'];
      if (this.settings['tpl_student_body']) document.getElementById('tpl-student-body').value = this.settings['tpl_student_body'];
      
      if (this.settings['tpl_reset_subject']) document.getElementById('tpl-reset-subject').value = this.settings['tpl_reset_subject'];
      if (this.settings['tpl_reset_body']) document.getElementById('tpl-reset-body').value = this.settings['tpl_reset_body'];
      
    } catch (e) {
      console.error(e);
      Toast.error('Không thể tải cài đặt. Vui lòng thử lại.');
    }
  },

  async changePassword(event) {
    event.preventDefault();
    const currentPass = document.getElementById('current-password').value;
    const newPass = document.getElementById('new-password').value;
    const confirm = document.getElementById('confirm-password').value;

    if (newPass !== confirm) {
      Toast.error('Mật khẩu xác nhận không khớp!', 'Lỗi');
      return;
    }

    const btn = document.getElementById('btn-change-pwd');
    btn.disabled = true;
    btn.textContent = 'Đang đổi...';

    try {
      await Api.post('changeAdminPassword', {
        currentPassword: currentPass,
        newPassword: newPass
      });
      Toast.success('Đổi mật khẩu thành công!', 'Thành công');
      document.getElementById('form-change-password').reset();
    } catch (e) {
      Toast.error(e.message || 'Có lỗi xảy ra', 'Lỗi');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Đổi mật khẩu';
    }
  },

  async saveEmailConfig(event) {
    event.preventDefault();
    const btn = document.getElementById('btn-save-email');
    btn.disabled = true;
    btn.textContent = 'Đang lưu...';

    try {
      const payload = {
        emailjs_service_id: document.getElementById('emailjs-service-id').value,
        emailjs_template_id: document.getElementById('emailjs-template-id').value,
        emailjs_public_key: document.getElementById('emailjs-public-key').value
      };
      await Api.post('saveSettings', payload);
      Toast.success('Cấu hình Email đã được lưu!');
    } catch (e) {
      Toast.error(e.message, 'Lỗi');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Lưu cấu hình Email';
    }
  },

  async saveTemplates(event) {
    event.preventDefault();
    const btn = document.getElementById('btn-save-templates');
    btn.disabled = true;
    btn.textContent = 'Đang lưu...';

    try {
      const payload = {
        tpl_teacher_subject: document.getElementById('tpl-teacher-subject').value,
        tpl_teacher_body: document.getElementById('tpl-teacher-body').value,
        tpl_student_subject: document.getElementById('tpl-student-subject').value,
        tpl_student_body: document.getElementById('tpl-student-body').value,
        tpl_reset_subject: document.getElementById('tpl-reset-subject').value,
        tpl_reset_body: document.getElementById('tpl-reset-body').value,
      };
      await Api.post('saveSettings', payload);
      Toast.success('Cấu hình Email Mẫu đã được lưu!');
    } catch (e) {
      Toast.error(e.message, 'Lỗi');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Lưu Mẫu Email';
    }
  }
};

// Expose admin components to the global window object for inline HTML event handlers
window.AdminDashboard = AdminDashboard;
window.AdminUsers = AdminUsers;
window.AdminSubjects = AdminSubjects;
window.AdminClasses = AdminClasses;
window.AdminExamPeriods = AdminExamPeriods;
window.AdminSettings = AdminSettings;
