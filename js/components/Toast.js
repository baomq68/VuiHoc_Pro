// ============================================================
// VuiHoc Pro — Toast Notification Component
// ============================================================

const Toast = {
  container: null,

  init() {
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.className = 'toast-container';
      this.container.id = 'toast-container';
      document.body.appendChild(this.container);
    }
  },

  show(message, type = 'info', title = '', duration = CONFIG.TOAST_DURATION) {
    this.init();

    const icons = {
      success: '✅',
      error: '❌',
      warning: '⚠️',
      info: 'ℹ️',
    };

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <span class="toast-icon">${icons[type] || icons.info}</span>
      <div class="toast-content">
        ${title ? `<div class="toast-title">${Utils.escapeHTML(title)}</div>` : ''}
        <div class="toast-message">${Utils.escapeHTML(message)}</div>
      </div>
    `;

    this.container.appendChild(toast);

    // Auto dismiss
    setTimeout(() => {
      toast.classList.add('toast-out');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },

  success(message, title = '') { this.show(message, 'success', title); },
  error(message, title = '') { this.show(message, 'error', title); },
  warning(message, title = '') { this.show(message, 'warning', title); },
  info(message, title = '') { this.show(message, 'info', title); },
};
