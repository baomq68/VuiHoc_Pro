// ============================================================
// VuiHoc Pro — Simple SPA Router (Hash-based)
// ============================================================

const Router = {
  routes: {},
  currentRoute: null,
  container: null,
  beforeEach: null,

  /**
   * Initialize the router
   */
  init(containerId = 'app') {
    this.container = document.getElementById(containerId);
    window.addEventListener('hashchange', () => this.handleRoute());
    window.addEventListener('load', () => this.handleRoute());
  },

  /**
   * Register a route
   */
  on(path, config) {
    // config can be: { handler, afterRender, requiresAuth, roles }
    // or a function (handler only)
    if (typeof config === 'function') {
      this.routes[path] = { handler: config };
    } else {
      this.routes[path] = config;
    }
    return this;
  },

  /**
   * Navigate to a route
   */
  navigate(path) {
    if (window.location.hash === `#${path}`) {
      // Force re-render if same route
      this.handleRoute();
    } else {
      window.location.hash = path;
    }
  },

  /**
   * Get the current hash path
   */
  getPath() {
    return window.location.hash.slice(1) || '/';
  },

  /**
   * Get query parameters from hash
   */
  getParams() {
    const hash = window.location.hash.slice(1);
    const [, queryString] = hash.split('?');
    if (!queryString) return {};
    return Object.fromEntries(new URLSearchParams(queryString));
  },

  /**
   * Handle route changes
   */
  async handleRoute() {
    const fullPath = this.getPath();
    const [path] = fullPath.split('?');

    // Find matching route
    let matchedRoute = this.routes[path];
    let params = this.getParams();

    // Check for dynamic routes (e.g., /student/quiz/:id)
    if (!matchedRoute) {
      for (const [routePath, route] of Object.entries(this.routes)) {
        const routeParts = routePath.split('/');
        const pathParts = path.split('/');
        if (routeParts.length === pathParts.length) {
          let match = true;
          const dynamicParams = {};
          for (let i = 0; i < routeParts.length; i++) {
            if (routeParts[i].startsWith(':')) {
              dynamicParams[routeParts[i].slice(1)] = pathParts[i];
            } else if (routeParts[i] !== pathParts[i]) {
              match = false;
              break;
            }
          }
          if (match) {
            matchedRoute = route;
            params = { ...params, ...dynamicParams };
            break;
          }
        }
      }
    }

    // 404 fallback
    if (!matchedRoute) {
      matchedRoute = this.routes['/404'] || this.routes['/'];
    }

    // Before each guard
    if (this.beforeEach) {
      const allowed = await this.beforeEach(path, matchedRoute);
      if (!allowed) return;
    }

    // Guard: check if route requires auth
    if (matchedRoute.requiresAuth) {
      const user = Auth.getCurrentUser();
      if (!user) {
        this.navigate('/login');
        return;
      }
      if (matchedRoute.roles && !matchedRoute.roles.includes(user.role)) {
        this.navigate('/');
        return;
      }
    }

    // Render the page
    this.currentRoute = path;
    if (matchedRoute.handler) {
      try {
        const content = await matchedRoute.handler(params);
        if (typeof content === 'string') {
          this.container.innerHTML = content;
        }
        // Trigger page-specific init after render
        if (matchedRoute.afterRender) {
          await matchedRoute.afterRender(params);
        }
      } catch (error) {
        console.error('Router error:', error);
        this.container.innerHTML = `
          <div class="empty-state" style="min-height: 100vh;">
            <div class="empty-state-icon">😵</div>
            <div class="empty-state-title">Oops! Có lỗi xảy ra</div>
            <div class="empty-state-text">${Utils.escapeHTML(error.message)}</div>
            <button class="btn btn-primary mt-6" onclick="Router.navigate('/')">Về trang chủ</button>
          </div>
        `;
      }
    }
  },
};
