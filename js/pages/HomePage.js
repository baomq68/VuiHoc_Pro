// ============================================================
// VuiHoc Pro — Home Page
// ============================================================

const HomePage = {
  clickCount: 0,
  clickTimer: null,

  render() {
    return `
      <div class="page-container" style="background: var(--bg-main); min-height: 100vh; display: flex; flex-direction: column;">
        <!-- Navbar -->
        <nav class="navbar" style="position: fixed; width: 100%; top: 0; z-index: 100; background: hsla(0, 0%, 100%, 0.85); backdrop-filter: blur(12px); border-bottom: 1px solid var(--border-light); padding: 0 var(--space-4);">
          <div class="navbar-inner" style="max-width: var(--container-max); margin: 0 auto; display: flex; align-items: center; justify-content: space-between; height: 64px;">
            <a class="navbar-brand" onclick="Router.navigate('/')" style="display: flex; align-items: center; gap: var(--space-2); cursor: pointer; text-decoration: none;">
              <span class="navbar-brand-icon" style="font-size: 1.8rem;">${CONFIG.APP_ICON}</span>
              <span style="font-size: var(--font-size-xl); font-weight: var(--font-weight-extrabold); color: var(--primary);">${CONFIG.APP_NAME}</span>
            </a>
            
            <div class="navbar-actions">
              <button onclick="Router.navigate('/login?role=admin')" class="btn btn-outline btn-sm" style="border-radius: var(--radius-pill); font-weight: var(--font-weight-bold); display: flex; align-items: center; gap: 4px;">
                <span>🔐</span> <span class="hide-mobile">Admin</span>
              </button>
            </div>
          </div>
        </nav>

        <!-- Hero Section -->
        <section class="hero" id="hero-section" style="margin-top: 64px; flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; padding: var(--space-12) var(--space-6); background: var(--gradient-hero); color: white; position: relative; overflow: hidden; min-height: 50vh;">
          <div class="hero-shape hero-shape-1"></div>
          <div class="hero-shape hero-shape-2"></div>
          <div class="hero-shape hero-shape-3"></div>
          <div class="hero-content animate-fade-in-up" style="position: relative; z-index: 1; text-align: center; max-width: 600px;">
            <div class="hero-mascot animate-float" style="font-size: clamp(3rem, 8vw, 4rem); margin-bottom: var(--space-4);">🎮</div>
            <h1 style="font-size: clamp(1.8rem, 5vw, 3.5rem); margin-bottom: var(--space-4); text-shadow: 0 2px 10px hsla(0,0%,0%,0.15);">Chào mừng đến VuiHọc Pro!</h1>
            <p style="font-size: clamp(1rem, 3vw, 1.25rem); opacity: 0.9;">Ôn tập thật vui, thi cử thật tự tin! 🌟</p>
          </div>
        </section>

        <!-- Role Selection -->
        <section style="padding: var(--space-12) var(--space-4); background: var(--bg-main); width: 100%; flex: 1;">
          <div style="max-width: 900px; margin: 0 auto;">
            <h2 class="text-center mb-8" style="font-size: clamp(1.5rem, 4vw, 2rem); font-weight: var(--font-weight-extrabold); color: var(--text-primary);">
              Bạn là ai nào? 🤔
            </h2>
            <div class="role-cards stagger-children" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: var(--space-6);">
              <div class="role-card card role-card-teacher animate-fade-in-up" onclick="HomePage.selectRole('teacher')" style="display: flex; flex-direction: column; align-items: center; padding: var(--space-8); cursor: pointer; transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275), box-shadow 0.3s; background: white; border-radius: var(--radius-xl); box-shadow: var(--shadow-sm);">
                <span class="role-card-icon" style="font-size: 4rem; margin-bottom: var(--space-4);">👩‍🏫</span>
                <h3 class="role-card-title" style="font-size: var(--font-size-xl); font-weight: 800; margin-bottom: 8px;">Giáo Viên</h3>
                <p class="role-card-desc" style="color: var(--text-secondary); text-align: center;">Quản lý câu hỏi & xem thống kê</p>
              </div>
              <div class="role-card card role-card-student animate-fade-in-up" onclick="HomePage.selectRole('student')" style="display: flex; flex-direction: column; align-items: center; padding: var(--space-8); cursor: pointer; transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275), box-shadow 0.3s; background: white; border-radius: var(--radius-xl); box-shadow: var(--shadow-sm);">
                <span class="role-card-icon" style="font-size: 4rem; margin-bottom: var(--space-4);">🎒</span>
                <h3 class="role-card-title" style="font-size: var(--font-size-xl); font-weight: 800; margin-bottom: 8px;">Học Sinh</h3>
                <p class="role-card-desc" style="color: var(--text-secondary); text-align: center;">Ôn tập & luyện bài thật vui</p>
              </div>
            </div>
          </div>
        </section>

        <!-- Footer -->
        <footer style="text-align: center; padding: var(--space-8) var(--space-4); color: var(--text-muted); font-size: var(--font-size-sm); background: var(--bg-main);">
          <span id="footer-brand" style="font-weight: var(--font-weight-bold);">
            ${CONFIG.APP_ICON} ${CONFIG.APP_NAME} v${CONFIG.APP_VERSION}
          </span>
           | Được tạo với ❤️ cho học sinh
        </footer>
      </div>
    `;
  },

  afterRender() {
    // Component mounted
  },

  selectRole(role) {
    Router.navigate(`/login?role=${role}`);
  }
};
