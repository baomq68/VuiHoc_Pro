// ============================================================
// VuiHoc Pro — Main Application
// ============================================================

const App = {
  init() {
    // Initialize router
    Router.init('app');

    // ── Public Routes ──
    Router.on('/', {
      handler: () => HomePage.render(),
      afterRender: () => HomePage.afterRender(),
    });

    Router.on('/login', {
      handler: (params) => LoginPage.render(params),
      afterRender: () => LoginPage.afterRender(),
    });

    // ── Admin Routes ──
    Router.on('/admin', {
      handler: () => AdminDashboard.render(),
      afterRender: () => AdminDashboard.afterRender(),
      requiresAuth: true,
      roles: ['admin'],
    });

    Router.on('/admin/users', {
      handler: () => AdminUsers.render(),
      afterRender: () => AdminUsers.afterRender(),
      requiresAuth: true,
      roles: ['admin'],
    });

    Router.on('/admin/subjects', {
      handler: () => AdminSubjects.render(),
      afterRender: () => AdminSubjects.afterRender(),
      requiresAuth: true,
      roles: ['admin'],
    });

    Router.on('/admin/exams', {
      handler: () => AdminExamPeriods.render(),
      afterRender: () => AdminExamPeriods.afterRender(),
      requiresAuth: true,
      roles: ['admin'],
    });

    Router.on('/admin/classes', {
      handler: () => AdminClasses.render(),
      afterRender: () => AdminClasses.afterRender(),
      requiresAuth: true,
      roles: ['admin'],
    });

    Router.on('/admin/settings', {
      handler: () => AdminSettings.render(),
      afterRender: () => AdminSettings.afterRender(),
      requiresAuth: true,
      roles: ['admin'],
    });

    // ── Teacher Routes ──
    Router.on('/teacher', {
      handler: () => TeacherDashboard.render(),
      afterRender: () => TeacherDashboard.afterRender(),
      requiresAuth: true,
      roles: ['teacher'],
    });

    Router.on('/teacher/questions', {
      handler: (params) => TeacherQuestions.render(params),
      afterRender: (params) => TeacherQuestions.afterRender(params),
      requiresAuth: true,
      roles: ['teacher'],
    });

    Router.on('/teacher/students', {
      handler: () => TeacherStudents.render(),
      afterRender: () => TeacherStudents.afterRender(),
      requiresAuth: true,
      roles: ['teacher'],
    });

    Router.on('/teacher/quiz-settings', {
      handler: () => TeacherQuizSettings.render(),
      afterRender: () => TeacherQuizSettings.afterRender(),
      requiresAuth: true,
      roles: ['teacher'],
    });

    Router.on('/teacher/stats', {
      handler: () => TeacherStats.render(),
      afterRender: () => TeacherStats.afterRender(),
      requiresAuth: true,
      roles: ['teacher'],
    });

    Router.on('/teacher/guide', {
      handler: () => TeacherGuide.render(),
      afterRender: () => TeacherGuide.afterRender(),
      requiresAuth: true,
      roles: ['teacher'],
    });

    // ── Student Routes ──
    Router.on('/student', {
      handler: () => StudentHome.render(),
      afterRender: () => StudentHome.afterRender(),
      requiresAuth: true,
      roles: ['student'],
    });

    Router.on('/student/quiz', {
      handler: (params) => StudentQuiz.render(params),
      afterRender: (params) => StudentQuiz.afterRender(params),
      requiresAuth: true,
      roles: ['student'],
    });

    Router.on('/student/result', {
      handler: () => StudentResult.render(),
      afterRender: () => StudentResult.afterRender(),
      requiresAuth: true,
      roles: ['student'],
    });

    Router.on('/student/stats', {
      handler: () => StudentStats.render(),
      afterRender: () => StudentStats.afterRender(),
      requiresAuth: true,
      roles: ['student'],
    });

    // ── Start ──
    Router.handleRoute();

    console.log(`%c${CONFIG.APP_ICON} ${CONFIG.APP_NAME} v${CONFIG.APP_VERSION} — Ready!`, 'color: #667eea; font-size: 14px; font-weight: bold;');
  },
};

// ── Start App ──
document.addEventListener('DOMContentLoaded', () => App.init());
