// ============================================================
// VuiHoc Pro — Utility Functions
// ============================================================

const Utils = {
  /**
   * Generate a random code of specified length (A-Z, a-z, 0-9)
   */
  generateCode(length = 6) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let code = '';
    for (let i = 0; i < length; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  },

  /**
   * Generate a UUID v4
   */
  uuid() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  },

  /**
   * Custom Confirm Dialog that works in all environments (bypassing window.confirm blocks)
   */
  confirm(title, message, type = 'warning') {
    return new Promise((resolve) => {
      const modalHtml = `
        <div class="modal-overlay fade-in" id="custom-confirm-modal" style="z-index: 99999;">
          <div class="modal animate-scale" style="max-width: 400px; padding: var(--space-6);">
            <div class="modal-header" style="margin-bottom: var(--space-4);">
              <h2 class="modal-title m-0" style="color: ${type === 'danger' || type === 'warning' ? 'var(--danger)' : 'var(--text)'}; font-size: 1.25rem;">
                ${type === 'danger' ? '⚠️ ' : ''}${Utils.escapeHTML(title)}
              </h2>
            </div>
            <div class="modal-body">
              <p class="text-muted m-0" style="line-height: 1.5;">${Utils.escapeHTML(message)}</p>
            </div>
            <div class="modal-footer flex justify-end gap-3 mt-6">
              <button class="btn btn-ghost" id="btn-confirm-cancel">Hủy</button>
              <button class="btn btn-${type === 'warning' || type === 'danger' ? 'danger' : 'primary'}" id="btn-confirm-ok">Xác nhận</button>
            </div>
          </div>
        </div>
      `;
      
      // Cleanup previous standard confirm if exists
      const old = document.getElementById('custom-confirm-modal');
      if (old) old.remove();

      document.body.insertAdjacentHTML('beforeend', modalHtml);
      const modal = document.getElementById('custom-confirm-modal');

      const cleanup = () => modal.remove();

      document.getElementById('btn-confirm-cancel').onclick = () => {
        cleanup();
        resolve(false);
      };

      document.getElementById('btn-confirm-ok').onclick = () => {
        cleanup();
        resolve(true);
      };
    });
  },

  /**
   * Shuffle an array using Fisher-Yates algorithm
   */
  shuffleArray(arr) {
    const shuffled = [...arr];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  },

  /**
   * Format date to Vietnamese locale
   */
  formatDate(date) {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  },

  /**
   * Format date and time
   */
  formatDateTime(date) {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  },

  /**
   * Format duration in seconds to mm:ss or hh:mm:ss
   */
  formatDuration(seconds) {
    if (!seconds || seconds < 0) return '00:00';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (h > 0) {
      return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  },

  /**
   * Sanitize HTML to prevent XSS
   */
  sanitizeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  },

  /**
   * Escape HTML for safe rendering
   */
  escapeHTML(str) {
    if (!str) return '';
    return str.toString()
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  },

  /**
   * Convert Google Drive links to direct image source URL.
   * Uses lh3.googleusercontent.com CDN which reliably serves images
   * without CORS issues or download confirmation pages.
   */
  getDirectImageUrl(url) {
    if (!url) return '';
    const str = String(url);

    // Pattern 1: https://drive.google.com/file/d/FILE_ID/...
    const fileMatch = str.match(/drive\.google\.com\/file\/d\/([-\w]{25,})/);
    if (fileMatch) return `https://lh3.googleusercontent.com/d/${fileMatch[1]}`;

    // Pattern 2: https://drive.google.com/open?id=FILE_ID
    const openMatch = str.match(/drive\.google\.com\/open\?id=([-\w]{25,})/);
    if (openMatch) return `https://lh3.googleusercontent.com/d/${openMatch[1]}`;

    // Pattern 3: https://drive.google.com/uc?...id=FILE_ID
    const ucMatch = str.match(/drive\.google\.com\/uc\?.*id=([-\w]{25,})/);
    if (ucMatch) return `https://lh3.googleusercontent.com/d/${ucMatch[1]}`;

    // Pattern 4: Any drive.google.com URL with a file ID somewhere
    const genericMatch = str.match(/drive\.google\.com\/.*?([-\w]{25,})/);
    if (genericMatch) return `https://lh3.googleusercontent.com/d/${genericMatch[1]}`;

    // Not a Drive link — return as-is (external CDN, data URI, etc.)
    return str;
  },

  /**
   * Debounce function calls
   */
  debounce(fn, delay = 300) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  },

  /**
   * Simple hash for passwords (SHA-256 via Web Crypto API)
   */
  async hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  },

  /**
   * Get initials from a name
   */
  getInitials(name) {
    if (!name) return '?';
    return name
      .split(' ')
      .filter(Boolean)
      .map(w => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  },

  /**
   * Get subject icon and color
   */
  getSubjectStyle(subjectName) {
    return CONFIG.SUBJECT_DEFAULTS[subjectName] || { icon: '📚', color: 'var(--primary)' };
  },

  /**
   * Get result message based on percentage
   */
  getResultMessage(percentage) {
    return CONFIG.RESULT_MESSAGES.find(m => percentage >= m.min) || CONFIG.RESULT_MESSAGES[CONFIG.RESULT_MESSAGES.length - 1];
  },

  /**
   * Calculate score on scale of 10
   */
  calculateScore(correct, total) {
    if (total === 0) return 0;
    return Math.round((correct / total) * 10 * 10) / 10;
  },

  /**
   * Parse JSON safely
   */
  parseJSON(str, fallback = null) {
    try {
      return JSON.parse(str);
    } catch {
      return fallback;
    }
  },

  /**
   * Wait for a specified time
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  },

  /**
   * Create confetti animation
   */
  createConfetti(container, count = 50) {
    const colors = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#11998e', '#38ef7d', '#f6d365', '#fda085'];
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < count; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = Math.random() * 100 + '%';
      piece.style.background = colors[Math.floor(Math.random() * colors.length)];
      piece.style.width = Math.random() * 8 + 6 + 'px';
      piece.style.height = Math.random() * 8 + 6 + 'px';
      piece.style.animationDelay = Math.random() * 2 + 's';
      piece.style.animationDuration = Math.random() * 2 + 2 + 's';
      piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      piece.style.transform = `rotate(${Math.random() * 360}deg)`;
      fragment.appendChild(piece);
    }

    container.appendChild(fragment);
    setTimeout(() => container.innerHTML = '', 4000);
  },

  /**
   * Show/hide element with animation
   */
  showElement(el, animClass = 'animate-fade-in') {
    el.classList.remove('hidden');
    el.classList.add(animClass);
  },

  hideElement(el) {
    el.classList.add('hidden');
  },
};
