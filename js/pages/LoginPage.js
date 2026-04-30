// ============================================================
// VuiHoc Pro — Login Page
// ============================================================

const LoginPage = {
  role: 'student',
  codeValue: '',
  isLoading: false,

  render(params) {
    this.role = params.role || 'student';
    const isAdmin = this.role === 'admin';

    const roleInfo = {
      teacher: { icon: `<div id="monkey-avatar" style="font-size: 4.5rem; transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); display: inline-block;">🐵</div>`, title: 'Đăng nhập Giáo Viên', desc: 'Nhập mã 6 ký tự được cấp' },
      student: { icon: `<div id="monkey-avatar" style="font-size: 4.5rem; transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); display: inline-block;">🐵</div>`, title: 'Đăng nhập Học Sinh', desc: 'Nhập mã 6 ký tự của con' },
      admin: { icon: '🔐', title: 'Quản Trị Viên', desc: 'Đăng nhập tài khoản admin' },
    };
    const info = roleInfo[this.role] || roleInfo.student;

    return `
      <div class="page-container" style="min-height: 100vh; display: flex; flex-direction: column;">
        <!-- Navbar -->
        <nav class="navbar">
          <div class="navbar-inner">
            <a class="navbar-brand" onclick="Router.navigate('/')">
              <span class="navbar-brand-icon">${CONFIG.APP_ICON}</span>
              <span>${CONFIG.APP_NAME}</span>
            </a>
          </div>
        </nav>

        <!-- Login Form -->
        <div style="flex: 1; display: flex; align-items: center; justify-content: center; padding: var(--space-6);">
          <div class="card animate-fade-in-scale" style="max-width: 440px; width: 100%; padding: var(--space-10);">
            <div class="text-center mb-8">
              <div style="font-size: 3.5rem; margin-bottom: var(--space-4);">${info.icon}</div>
              <h2 style="font-size: var(--font-size-2xl); margin-bottom: var(--space-2);">${info.title}</h2>
              <p class="text-secondary">${info.desc}</p>
            </div>

            ${isAdmin ? this._renderAdminForm() : this._renderCodeForm()}

            <div class="text-center mt-6">
              <button class="btn btn-ghost btn-sm" onclick="Router.navigate('/')">
                ← Quay lại trang chủ
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  _renderCodeForm() {
    return `
      <form id="code-form" onsubmit="LoginPage.handleCodeSubmit(event)">
        <div class="code-input-group mb-6" id="code-inputs">
          ${Array.from({ length: 6 }, (_, i) => `
            <input type="text" class="code-input" id="code-${i}"
              oninput="LoginPage.handleCodeInput(event, ${i})"
              onkeydown="LoginPage.handleCodeKeydown(event, ${i})"
              onpaste="LoginPage.handleCodePaste(event)"
              autocomplete="one-time-code" autocapitalize="off" spellcheck="false"
            />
          `).join('')}
        </div>
        <button type="submit" class="btn btn-gradient btn-lg w-full btn-pill" id="login-btn" disabled>
          <span id="login-btn-text">Đăng nhập</span>
          <div class="spinner spinner-sm hidden" id="login-spinner" style="border-top-color: white;"></div>
        </button>
      </form>
      <p class="text-center text-muted mt-4" style="font-size: var(--font-size-xs);">
        Mã đăng nhập gồm 6 ký tự (chữ và số) được giáo viên hoặc quản trị viên cấp.
      </p>
    `;
  },

  _renderAdminForm() {
    return `
      <form id="admin-form" onsubmit="LoginPage.handleAdminSubmit(event)">
        <div class="form-group">
          <label class="form-label">Tên đăng nhập</label>
          <input type="text" class="form-input" id="admin-username" placeholder="admin" autocomplete="username" required />
        </div>
        <div class="form-group">
          <label class="form-label">Mật khẩu</label>
          <input type="password" class="form-input" id="admin-password" placeholder="••••••••" autocomplete="current-password" required />
        </div>
        <button type="submit" class="btn btn-gradient btn-lg w-full btn-pill" id="login-btn">
          <span id="login-btn-text">Đăng nhập</span>
          <div class="spinner spinner-sm hidden" id="login-spinner" style="border-top-color: white;"></div>
        </button>
      </form>
    `;
  },

  afterRender() {
    this.codeValue = '';
    // Auto-focus first input
    const firstInput = document.getElementById('code-0');
    if (firstInput) {
      setTimeout(() => firstInput.focus(), 300);
    }

    // Interactive Monkey (for both Teacher and Student)
    const monkey = document.getElementById('monkey-avatar');
    if (monkey) {
      for (let i = 0; i < 6; i++) {
        const input = document.getElementById(`code-${i}`);
        if (input) {
          input.addEventListener('focus', () => {
             monkey.textContent = '🙈';
             monkey.classList.remove('animate-shake-head');
          });
          input.addEventListener('blur', () => {
             setTimeout(() => {
               if (!document.activeElement || !document.activeElement.id.startsWith('code-')) {
                 monkey.textContent = '🐵';
               }
             }, 10);
          });
        }
      }
    }
  },

  handleCodeInput(event, index) {
    const input = event.target;
    let value = input.value.replace(/[^A-Za-z0-9]/g, '');

    if (!value) {
      input.value = '';
      this._updateCode();
      return;
    }

    // Handle OTP Autofill (Safari) or Safari Word Repetition Bug
    if (value.length > 1) {
      if (value.length === 6) {
        // 1. OTP Autofill normally fills 6 characters at once
        for (let i = 0; i < 6; i++) {
          const targetInput = document.getElementById(`code-${i}`);
          if (targetInput) targetInput.value = value[i];
        }
        const nextInput = document.getElementById(`code-5`);
        if (nextInput) nextInput.focus();
        this._updateCode();
        return;
      } else {
        // 2. Safari Bug (composition/predictive text repeats previous characters)
        // Or fast typing multiple chars: Just take the last inserted character
        value = value.slice(-1);
      }
    }

    // Assign the sanitized 1-character value
    input.value = value;

    // Move to next input automatically
    if (value && index < 5) {
      const nextInput = document.getElementById(`code-${index + 1}`);
      if (nextInput) nextInput.focus();
    }

    this._updateCode();
  },

  handleCodeKeydown(event, index) {
    if (event.key === 'Backspace' && !event.target.value && index > 0) {
      document.getElementById(`code-${index - 1}`).focus();
    }
  },

  handleCodePaste(event) {
    event.preventDefault();
    const text = (event.clipboardData || window.clipboardData).getData('text');
    const clean = text.replace(/[^A-Za-z0-9]/g, '').slice(0, 6);

    for (let i = 0; i < 6; i++) {
      const input = document.getElementById(`code-${i}`);
      if (input) input.value = clean[i] || '';
    }

    this._updateCode();
    const nextIndex = Math.min(5, clean.length);
    const nextInput = document.getElementById(`code-${nextIndex}`);
    if (nextInput) nextInput.focus();
  },

  _updateCode() {
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += document.getElementById(`code-${i}`).value;
    }
    this.codeValue = code;
    const btn = document.getElementById('login-btn');
    if (btn) btn.disabled = code.length < 6;
  },

  async handleCodeSubmit(event) {
    event.preventDefault();
    if (this.isLoading || this.codeValue.length < 6) return;

    this._setLoading(true);
    try {
      const user = await Auth.loginWithCode(this.codeValue);
      Toast.success(`Chào mừng ${user.name}!`, 'Đăng nhập thành công');

      if (user.role === CONFIG.ROLES.TEACHER) {
        Router.navigate('/teacher');
      } else {
        Router.navigate('/student');
      }
    } catch (error) {
      Toast.error(error.message, 'Đăng nhập thất bại');
      // Shake animation on inputs
      const inputs = document.getElementById('code-inputs');
      if (inputs) {
        inputs.classList.add('animate-shake');
        setTimeout(() => inputs.classList.remove('animate-shake'), 500);
      }
      
      // Error monkey animation
      const monkey = document.getElementById('monkey-avatar');
      if (monkey) {
        monkey.textContent = '🙊';
        monkey.classList.add('animate-shake-head');
        setTimeout(() => {
          monkey.classList.remove('animate-shake-head');
          if (document.activeElement && document.activeElement.id.startsWith('code-')) {
             monkey.textContent = '🙈';
          } else {
             monkey.textContent = '🐵';
          }
        }, 1000);
      }

      // Clear and refocus
      for (let i = 0; i < 6; i++) {
        document.getElementById(`code-${i}`).value = '';
      }
      this.codeValue = '';
      document.getElementById('code-0').focus();
    } finally {
      this._setLoading(false);
    }
  },

  async handleAdminSubmit(event) {
    event.preventDefault();
    if (this.isLoading) return;

    const username = document.getElementById('admin-username').value;
    const password = document.getElementById('admin-password').value;

    this._setLoading(true);
    try {
      await Auth.loginAsAdmin(username, password);
      Toast.success('Chào mừng Quản trị viên!', 'Đăng nhập thành công');
      Router.navigate('/admin');
    } catch (error) {
      Toast.error(error.message, 'Đăng nhập thất bại');
    } finally {
      this._setLoading(false);
    }
  },

  _setLoading(loading) {
    this.isLoading = loading;
    const btn = document.getElementById('login-btn');
    const text = document.getElementById('login-btn-text');
    const spinner = document.getElementById('login-spinner');

    if (btn) btn.disabled = loading;
    if (text) text.textContent = loading ? 'Đang đăng nhập...' : 'Đăng nhập';
    if (spinner) spinner.classList.toggle('hidden', !loading);
  },
};
