// ============================================================
// VuiHoc Pro — Authentication Module
// ============================================================

const Auth = {
  /**
   * Login with 6-char code (for teachers/students)
   */
  async loginWithCode(code) {
    const user = await Api.get('login', { code });
    this._saveSession(user);
    return user;
  },

  /**
   * Login as admin
   */
  async loginAsAdmin(username, password) {
    const user = await Api.post('adminLogin', { username, password });
    this._saveSession(user);
    return user;
  },

  /**
   * Logout
   */
  logout() {
    sessionStorage.removeItem(CONFIG.SESSION_KEY);
    Router.navigate('/');
  },

  /**
   * Get current logged-in user
   */
  getCurrentUser() {
    const data = sessionStorage.getItem(CONFIG.SESSION_KEY);
    return data ? JSON.parse(data) : null;
  },

  /**
   * Check if user is logged in
   */
  isLoggedIn() {
    return !!this.getCurrentUser();
  },

  /**
   * Check if current user has a specific role
   */
  hasRole(role) {
    const user = this.getCurrentUser();
    return user && user.role === role;
  },

  /**
   * Save session
   */
  _saveSession(user) {
    sessionStorage.setItem(CONFIG.SESSION_KEY, JSON.stringify(user));
  },
};
