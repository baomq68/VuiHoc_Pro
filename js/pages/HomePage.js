// ============================================================
// VuiHoc Pro — Home Page (Pro Max Redesign v1.1.2)
// Premium Landing with cross-browser compatibility
// ============================================================

const HomePage = {
  clickCount: 0,
  clickTimer: null,

  render() {
    return `
      <div class="hp-root">
        <!-- ── Navbar ── -->
        <nav class="hp-nav" id="hp-nav">
          <div class="hp-nav-inner">
            <a class="hp-brand" onclick="Router.navigate('/')">
              <span class="hp-brand-icon">${CONFIG.APP_ICON}</span>
              <span class="hp-brand-text">${CONFIG.APP_NAME}</span>
            </a>
            <button onclick="Router.navigate('/login?role=admin')" class="hp-admin-btn" aria-label="Admin Login">
              <span>🔐</span> <span class="hp-hide-sm">Quản trị</span>
            </button>
          </div>
        </nav>

        <!-- ── Hero Section ── -->
        <header class="hp-hero">
          <!-- Animated Background Elements -->
          <div class="hp-hero-bg" aria-hidden="true">
            <div class="hp-orb hp-orb--1"></div>
            <div class="hp-orb hp-orb--2"></div>
            <div class="hp-orb hp-orb--3"></div>
            <div class="hp-grid-overlay"></div>
          </div>

          <div class="hp-hero-content">
            <div class="hp-hero-badge animate-fade-in-down">
              <span class="hp-badge-dot"></span>
              Phiên bản ${CONFIG.APP_VERSION} — Mới nhất
            </div>

            <h1 class="hp-hero-title animate-fade-in-up">
              Ôn tập <span class="hp-gradient-text">thật vui</span>,<br>
              thi cử <span class="hp-gradient-text-alt">thật tự tin!</span>
            </h1>

            <p class="hp-hero-desc animate-fade-in-up" style="animation-delay:.15s">
              Nền tảng luyện thi trực tuyến với câu hỏi trắc nghiệm thông minh,
              chấm điểm tức thì và giải thích chi tiết.
            </p>

            <div class="hp-hero-cta animate-fade-in-up" style="animation-delay:.25s">
              <button class="hp-btn hp-btn--primary" onclick="HomePage.selectRole('student')">
                <span>🎒</span> Bắt đầu ôn tập
              </button>
              <button class="hp-btn hp-btn--ghost" onclick="HomePage.selectRole('teacher')">
                <span>👩‍🏫</span> Dành cho Giáo viên
              </button>
            </div>

            <!-- Trust indicators -->
            <div class="hp-trust animate-fade-in-up" style="animation-delay:.35s">
              <div class="hp-trust-item">
                <span class="hp-trust-num">50+</span>
                <span class="hp-trust-label">Học sinh</span>
              </div>
              <div class="hp-trust-divider"></div>
              <div class="hp-trust-item">
                <span class="hp-trust-num">200+</span>
                <span class="hp-trust-label">Câu hỏi</span>
              </div>
              <div class="hp-trust-divider"></div>
              <div class="hp-trust-item">
                <span class="hp-trust-num">10+</span>
                <span class="hp-trust-label">Môn học</span>
              </div>
            </div>
          </div>
        </header>

        <!-- ── Features Section ── -->
        <section class="hp-features">
          <div class="hp-section-inner">
            <h2 class="hp-section-title">Tại sao chọn <span class="hp-gradient-text">VuiHọc Pro</span>?</h2>
            <p class="hp-section-subtitle">Được thiết kế riêng cho học sinh FPTSchool Long Vân</p>

            <div class="hp-features-grid">
              <div class="hp-feature-card">
                <div class="hp-feature-icon" style="background: linear-gradient(135deg, #667eea, #764ba2);">🎯</div>
                <h3>4 dạng bài tập</h3>
                <p>Trắc nghiệm, Đúng/Sai, Ghép từ và Nối đáp án — đa dạng hình thức ôn luyện</p>
              </div>
              <div class="hp-feature-card">
                <div class="hp-feature-icon" style="background: linear-gradient(135deg, #11998e, #38ef7d);">⚡</div>
                <h3>Chấm điểm tức thì</h3>
                <p>Biết ngay kết quả sau mỗi câu, kèm giải thích chi tiết giúp hiểu sâu hơn</p>
              </div>
              <div class="hp-feature-card">
                <div class="hp-feature-icon" style="background: linear-gradient(135deg, #f093fb, #f5576c);">📊</div>
                <h3>Thống kê thông minh</h3>
                <p>Theo dõi tiến độ, điểm mạnh, điểm yếu qua biểu đồ trực quan</p>
              </div>
              <div class="hp-feature-card">
                <div class="hp-feature-icon" style="background: linear-gradient(135deg, #4facfe, #00f2fe);">📱</div>
                <h3>Mọi lúc, mọi nơi</h3>
                <p>Giao diện responsive hoàn hảo trên điện thoại, máy tính bảng và PC</p>
              </div>
            </div>
          </div>
        </section>

        <!-- ── Role Selection ── -->
        <section class="hp-roles">
          <div class="hp-section-inner">
            <h2 class="hp-section-title">Bạn là ai nào? 🤔</h2>
            <p class="hp-section-subtitle">Chọn vai trò để bắt đầu hành trình học tập</p>

            <div class="hp-roles-grid">
              <!-- Teacher Card -->
              <div class="hp-role-card hp-role--teacher" onclick="HomePage.selectRole('teacher')">
                <div class="hp-role-glow"></div>
                <div class="hp-role-icon">👩‍🏫</div>
                <h3 class="hp-role-title">Giáo Viên</h3>
                <p class="hp-role-desc">Quản lý ngân hàng câu hỏi, theo dõi kết quả học sinh và thiết lập bài kiểm tra</p>
                <div class="hp-role-features">
                  <span>📝 Tạo câu hỏi</span>
                  <span>📈 Thống kê</span>
                  <span>👤 Quản lý HS</span>
                </div>
                <div class="hp-role-arrow">→</div>
              </div>

              <!-- Student Card -->
              <div class="hp-role-card hp-role--student" onclick="HomePage.selectRole('student')">
                <div class="hp-role-glow"></div>
                <div class="hp-role-icon">🎒</div>
                <h3 class="hp-role-title">Học Sinh</h3>
                <p class="hp-role-desc">Ôn tập theo môn, luyện đề thi thử và xem lại kết quả chi tiết</p>
                <div class="hp-role-features">
                  <span>🎯 Ôn tập vui</span>
                  <span>🏆 Xếp hạng</span>
                  <span>📊 Lịch sử</span>
                </div>
                <div class="hp-role-arrow">→</div>
              </div>
            </div>
          </div>
        </section>

        <!-- ── Footer ── -->
        <footer class="hp-footer">
          <div class="hp-footer-inner">
            <span id="footer-brand" class="hp-footer-brand">
              ${CONFIG.APP_ICON} ${CONFIG.APP_NAME} v${CONFIG.APP_VERSION}
            </span>
            <span class="hp-footer-sep">·</span>
            <span>Được tạo với tình yêu cho các con của ba</span>
          </div>
        </footer>
      </div>

      <style>
        /* ============================================================
         * HomePage Pro Max — Scoped Styles
         * Clean, Minimalist, High Contrast, Cross-browser
         * ============================================================ */

        /* ── Root Container ── */
        .hp-root {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          background: var(--bg-main);
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        /* ── Navigation ── */
        .hp-nav {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 100;
          background: hsla(0, 0%, 100%, 0.8);
          -webkit-backdrop-filter: saturate(180%) blur(20px);
          backdrop-filter: saturate(180%) blur(20px);
          border-bottom: 1px solid hsla(240, 15%, 90%, 0.6);
          transition: background 0.3s, box-shadow 0.3s;
        }
        .hp-nav.scrolled {
          background: hsla(0, 0%, 100%, 0.95);
          box-shadow: 0 1px 20px hsla(240, 20%, 15%, 0.08);
        }
        .hp-nav-inner {
          max-width: var(--container-max);
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 64px;
          padding: 0 var(--space-6);
        }
        .hp-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          text-decoration: none;
        }
        .hp-brand-icon {
          font-size: 1.6rem;
          line-height: 1;
        }
        .hp-brand-text {
          font-size: 1.35rem;
          font-weight: 800;
          color: var(--primary);
          letter-spacing: -0.02em;
        }
        .hp-admin-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 18px;
          border: 1.5px solid var(--border-light);
          border-radius: var(--radius-pill);
          background: transparent;
          color: var(--text-secondary);
          font-size: var(--font-size-sm);
          font-weight: 600;
          font-family: var(--font-family);
          cursor: pointer;
          transition: all 0.25s ease;
        }
        .hp-admin-btn:hover {
          border-color: var(--primary);
          color: var(--primary);
          background: var(--primary-bg);
        }

        /* ── Hero Section ── */
        .hp-hero {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 90vh;
          padding: calc(64px + var(--space-12)) var(--space-6) var(--space-12);
          overflow: hidden;
          background: linear-gradient(160deg, hsl(250, 60%, 12%) 0%, hsl(260, 50%, 20%) 40%, hsl(280, 45%, 25%) 100%);
        }

        /* Hero BG elements */
        .hp-hero-bg {
          position: absolute;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
        }
        .hp-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          -webkit-filter: blur(80px);
          opacity: 0.4;
        }
        .hp-orb--1 {
          width: 500px; height: 500px;
          background: hsl(250, 84%, 54%);
          top: -15%; left: -10%;
          animation: float 8s ease-in-out infinite;
        }
        .hp-orb--2 {
          width: 400px; height: 400px;
          background: hsl(330, 85%, 55%);
          bottom: -10%; right: -5%;
          animation: float 10s ease-in-out infinite reverse;
        }
        .hp-orb--3 {
          width: 300px; height: 300px;
          background: hsl(190, 85%, 50%);
          top: 30%; right: 15%;
          animation: float 12s ease-in-out infinite 2s;
        }
        .hp-grid-overlay {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(hsla(0,0%,100%,0.03) 1px, transparent 1px),
            linear-gradient(90deg, hsla(0,0%,100%,0.03) 1px, transparent 1px);
          background-size: 60px 60px;
        }

        /* Hero Content */
        .hp-hero-content {
          position: relative;
          z-index: 2;
          text-align: center;
          max-width: 720px;
          margin: 0 auto;
        }

        /* Version Badge */
        .hp-hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 16px;
          border-radius: var(--radius-pill);
          background: hsla(0, 0%, 100%, 0.1);
          border: 1px solid hsla(0, 0%, 100%, 0.15);
          color: hsla(0, 0%, 100%, 0.85);
          font-size: 0.8rem;
          font-weight: 600;
          letter-spacing: 0.02em;
          margin-bottom: var(--space-8);
        }
        .hp-badge-dot {
          display: inline-block;
          width: 7px; height: 7px;
          border-radius: 50%;
          background: hsl(142, 76%, 56%);
          animation: pulse 2s infinite;
        }

        /* Title */
        .hp-hero-title {
          font-size: clamp(2.2rem, 6vw, 3.8rem);
          font-weight: 900;
          color: white;
          line-height: 1.15;
          margin-bottom: var(--space-6);
          letter-spacing: -0.03em;
        }
        .hp-gradient-text {
          background: linear-gradient(135deg, hsl(45, 95%, 65%), hsl(25, 95%, 65%));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .hp-gradient-text-alt {
          background: linear-gradient(135deg, hsl(170, 80%, 55%), hsl(190, 85%, 60%));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        /* Hero Description */
        .hp-hero-desc {
          font-size: clamp(1rem, 2.5vw, 1.2rem);
          color: hsla(0, 0%, 100%, 0.7);
          line-height: 1.7;
          margin-bottom: var(--space-8);
          max-width: 560px;
          margin-left: auto;
          margin-right: auto;
        }

        /* CTA Buttons */
        .hp-hero-cta {
          display: flex;
          gap: var(--space-4);
          justify-content: center;
          flex-wrap: wrap;
          margin-bottom: var(--space-10);
        }
        .hp-btn {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 14px 32px;
          border-radius: var(--radius-pill);
          font-size: 1rem;
          font-weight: 700;
          font-family: var(--font-family);
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          border: none;
          line-height: 1.4;
        }
        .hp-btn--primary {
          background: linear-gradient(135deg, hsl(250, 84%, 58%), hsl(280, 70%, 55%));
          color: white;
          box-shadow: 0 4px 20px hsla(250, 84%, 54%, 0.4), inset 0 1px 0 hsla(0,0%,100%,0.15);
        }
        .hp-btn--primary:hover {
          transform: translateY(-3px) scale(1.02);
          box-shadow: 0 8px 32px hsla(250, 84%, 54%, 0.5), inset 0 1px 0 hsla(0,0%,100%,0.2);
        }
        .hp-btn--primary:active {
          transform: translateY(0) scale(0.98);
        }
        .hp-btn--ghost {
          background: hsla(0, 0%, 100%, 0.08);
          color: hsla(0, 0%, 100%, 0.9);
          border: 1.5px solid hsla(0, 0%, 100%, 0.2);
        }
        .hp-btn--ghost:hover {
          background: hsla(0, 0%, 100%, 0.15);
          border-color: hsla(0, 0%, 100%, 0.35);
          transform: translateY(-2px);
        }

        /* Trust Indicators */
        .hp-trust {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: var(--space-6);
        }
        .hp-trust-item {
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .hp-trust-num {
          font-size: 1.5rem;
          font-weight: 900;
          color: white;
        }
        .hp-trust-label {
          font-size: 0.8rem;
          color: hsla(0, 0%, 100%, 0.5);
          font-weight: 500;
          margin-top: 2px;
        }
        .hp-trust-divider {
          width: 1px;
          height: 32px;
          background: hsla(0, 0%, 100%, 0.15);
        }

        /* ── Features Section ── */
        .hp-features {
          padding: var(--space-16) var(--space-6);
          background: var(--bg-main);
        }
        .hp-section-inner {
          max-width: var(--container-max);
          margin: 0 auto;
        }
        .hp-section-title {
          text-align: center;
          font-size: clamp(1.6rem, 4vw, 2.2rem);
          font-weight: 900;
          color: var(--text-primary);
          margin-bottom: var(--space-3);
          letter-spacing: -0.02em;
        }
        .hp-section-subtitle {
          text-align: center;
          color: var(--text-secondary);
          font-size: clamp(0.95rem, 2vw, 1.1rem);
          margin-bottom: var(--space-12);
          max-width: 520px;
          margin-left: auto;
          margin-right: auto;
          line-height: 1.6;
        }
        .hp-features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: var(--space-6);
        }
        .hp-feature-card {
          background: white;
          border-radius: var(--radius-lg);
          padding: var(--space-8);
          border: 1px solid var(--border-light);
          transition: all 0.3s ease;
          text-align: center;
        }
        .hp-feature-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 12px 40px hsla(240, 20%, 15%, 0.1);
          border-color: transparent;
        }
        .hp-feature-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 56px; height: 56px;
          border-radius: var(--radius-md);
          font-size: 1.5rem;
          margin-bottom: var(--space-5);
          color: white;
        }
        .hp-feature-card h3 {
          font-size: 1.1rem;
          font-weight: 800;
          color: var(--text-primary);
          margin-bottom: var(--space-2);
        }
        .hp-feature-card p {
          font-size: 0.9rem;
          color: var(--text-secondary);
          line-height: 1.6;
          margin: 0;
        }

        /* ── Role Selection ── */
        .hp-roles {
          padding: var(--space-16) var(--space-6);
          background: linear-gradient(180deg, var(--bg-main) 0%, hsl(240, 30%, 95%) 100%);
        }
        .hp-roles-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
          gap: var(--space-8);
          max-width: 800px;
          margin: 0 auto;
        }
        .hp-role-card {
          position: relative;
          background: white;
          border-radius: var(--radius-xl);
          padding: var(--space-10) var(--space-8);
          text-align: center;
          cursor: pointer;
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          border: 2px solid transparent;
          overflow: hidden;
        }
        .hp-role-card:hover {
          transform: translateY(-8px) scale(1.02);
          box-shadow: 0 20px 60px hsla(250, 84%, 54%, 0.15);
        }
        .hp-role--teacher:hover { border-color: hsl(250, 84%, 70%); }
        .hp-role--student:hover { border-color: hsl(170, 80%, 50%); }

        .hp-role-glow {
          position: absolute;
          top: -80px; left: 50%;
          transform: translateX(-50%);
          width: 200px; height: 200px;
          border-radius: 50%;
          opacity: 0;
          transition: opacity 0.4s;
          pointer-events: none;
        }
        .hp-role--teacher .hp-role-glow { background: hsla(250, 84%, 54%, 0.12); }
        .hp-role--student .hp-role-glow { background: hsla(170, 80%, 45%, 0.12); }
        .hp-role-card:hover .hp-role-glow { opacity: 1; }

        .hp-role-icon {
          font-size: 3.5rem;
          margin-bottom: var(--space-4);
          line-height: 1;
        }
        .hp-role-title {
          font-size: 1.4rem;
          font-weight: 900;
          color: var(--text-primary);
          margin-bottom: var(--space-3);
        }
        .hp-role-desc {
          font-size: 0.9rem;
          color: var(--text-secondary);
          line-height: 1.6;
          margin-bottom: var(--space-6);
        }
        .hp-role-features {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          justify-content: center;
          margin-bottom: var(--space-4);
        }
        .hp-role-features span {
          font-size: 0.78rem;
          background: hsl(240, 30%, 96%);
          color: var(--text-secondary);
          padding: 4px 12px;
          border-radius: var(--radius-pill);
          font-weight: 600;
        }
        .hp-role-arrow {
          font-size: 1.4rem;
          color: var(--text-muted);
          transition: all 0.3s;
          margin-top: var(--space-2);
        }
        .hp-role-card:hover .hp-role-arrow {
          transform: translateX(6px);
        }
        .hp-role--teacher:hover .hp-role-arrow { color: var(--primary); }
        .hp-role--student:hover .hp-role-arrow { color: var(--secondary); }

        /* ── Footer ── */
        .hp-footer {
          padding: var(--space-8) var(--space-6);
          background: hsl(240, 30%, 95%);
          border-top: 1px solid var(--border-light);
        }
        .hp-footer-inner {
          text-align: center;
          font-size: var(--font-size-sm);
          color: var(--text-muted);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .hp-footer-brand {
          font-weight: 800;
          color: var(--text-secondary);
        }
        .hp-footer-sep {
          color: var(--border-medium);
        }

        /* ── Responsive ── */
        @media (max-width: 768px) {
          .hp-hero {
            min-height: 80vh;
            padding: calc(64px + var(--space-8)) var(--space-4) var(--space-8);
          }
          .hp-hero-title {
            font-size: clamp(1.8rem, 7vw, 2.8rem);
          }
          .hp-hero-cta {
            flex-direction: column;
            align-items: center;
          }
          .hp-btn {
            width: 100%;
            max-width: 300px;
            justify-content: center;
          }
          .hp-trust {
            gap: var(--space-4);
          }
          .hp-trust-num { font-size: 1.2rem; }
          .hp-features, .hp-roles {
            padding: var(--space-12) var(--space-4);
          }
          .hp-roles-grid {
            grid-template-columns: 1fr;
          }
          .hp-feature-card { padding: var(--space-6); }
          .hp-role-card { padding: var(--space-8) var(--space-6); }
          .hp-hide-sm { display: none; }
          .hp-orb--1 { width: 300px; height: 300px; }
          .hp-orb--2 { width: 250px; height: 250px; }
          .hp-orb--3 { width: 200px; height: 200px; }
        }

        @media (max-width: 480px) {
          .hp-hero { min-height: 85vh; }
          .hp-hero-badge { font-size: 0.72rem; padding: 5px 12px; }
          .hp-section-title { font-size: 1.4rem; }
          .hp-features-grid { grid-template-columns: 1fr; }
        }

        /* ── Cross-browser fixes ── */
        @supports not (backdrop-filter: blur(20px)) {
          .hp-nav { background: hsla(0, 0%, 100%, 0.97); }
        }
      </style>
    `;
  },

  afterRender() {
    // Navbar scroll effect
    const nav = document.getElementById('hp-nav');
    if (nav) {
      const onScroll = () => {
        if (window.scrollY > 40) {
          nav.classList.add('scrolled');
        } else {
          nav.classList.remove('scrolled');
        }
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll(); // run once on load
    }
  },

  selectRole(role) {
    Router.navigate(`/login?role=${role}`);
  }
};
