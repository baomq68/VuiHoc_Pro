// ============================================================
// VuiHoc Pro — Configuration
// ============================================================

const CONFIG = {
  // Google Apps Script Web App URL (Deprecated)
  API_URL: '',

  // Supabase Configuration
  SUPABASE_URL: 'https://epvjceaqapqvbfldwyml.supabase.co',
  SUPABASE_KEY: 'sb_publishable_DKjdTmvVH3JmY_y9ldNJiQ_C67kh_cv',


  // App Info
  APP_NAME: 'VuiHọc Pro',
  APP_VERSION: '1.2.1',
  APP_ICON: '🎮',

  // DeepSeek API (for AI extraction)
  DEEPSEEK_API_URL: 'https://api.deepseek.com',

  // Roles
  ROLES: {
    ADMIN: 'admin',
    TEACHER: 'teacher',
    STUDENT: 'student',
  },

  // Question Types
  QUESTION_TYPES: {
    MULTIPLE_CHOICE: 'multiple_choice',
    FILL_BLANK: 'fill_blank',
    MATCHING: 'matching',
    GROUP_CONTEXT: 'group_context',
  },

  // Question Type Labels (Vietnamese)
  QUESTION_TYPE_LABELS: {
    multiple_choice: 'Trắc nghiệm',
    fill_blank: 'Ghép từ vào chỗ trống',
    matching: 'Nối đáp án',
    group_context: 'Đề bài chùm (nhóm)',
  },

  // Difficulty Labels
  DIFFICULTY_LABELS: {
    easy: 'Dễ',
    medium: 'Trung bình',
    hard: 'Khó',
  },

  // Default admin credentials
  DEFAULT_ADMIN: {
    username: 'admin',
    password: 'admin@123',
  },

  // Login code length
  CODE_LENGTH: 6,

  // Subject icons & colors mapping
  SUBJECT_DEFAULTS: {
    'Toán': { icon: '🔢', color: 'var(--subject-math)' },
    'Tiếng Anh': { icon: '🌍', color: 'var(--subject-english)' },
    'Khoa học Tự nhiên': { icon: '🔬', color: 'var(--subject-science)' },
    'Lịch sử và Địa lí': { icon: '🗺️', color: 'var(--subject-history)' },
    'Ngữ văn': { icon: '📖', color: 'var(--subject-literature)' },
    'GDCD': { icon: '⚖️', color: 'var(--subject-civics)' },
    'Công nghệ': { icon: '⚙️', color: 'var(--subject-technology)' },
    'Tin học': { icon: '💻', color: 'var(--info)' },
    'Âm nhạc': { icon: '🎵', color: 'var(--accent-pink)' },
    'Mỹ thuật': { icon: '🎨', color: 'var(--accent-orange)' },
  },

  // Result messages based on percentage
  RESULT_MESSAGES: [
    { min: 90, emoji: '🌟', title: 'Xuất sắc!', subtitle: 'Con giỏi quá! Tuyệt vời lắm!' },
    { min: 70, emoji: '👏', title: 'Rất tốt!', subtitle: 'Cố gắng thêm một chút nữa nhé!' },
    { min: 50, emoji: '💪', title: 'Khá rồi!', subtitle: 'Ôn thêm sẽ giỏi hơn!' },
    { min: 0, emoji: '🤗', title: 'Không sao!', subtitle: 'Hãy thử lại nhé con, con làm được mà!' },
  ],

  // Toast duration (ms)
  TOAST_DURATION: 3000,

  // Session storage key
  SESSION_KEY: 'vuihoc_session',
};

// Prevent modification
Object.freeze(CONFIG);
Object.freeze(CONFIG.ROLES);
Object.freeze(CONFIG.QUESTION_TYPES);
