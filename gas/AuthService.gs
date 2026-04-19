// ============================================================
// VuiHoc Pro — Auth Service (AuthService.gs)
// ============================================================

var AuthService = {

  /**
   * Login with 6-char code (teachers/students)
   */
  loginWithCode: function(code) {
    if (!code || code.length !== 6) {
      throw new Error('Mã đăng nhập phải gồm 6 ký tự!');
    }

    var sheet = getSheet(SHEET_NAMES.USERS);
    var users = _sheetToObjects(sheet);
    var user = null;

    for (var i = 0; i < users.length; i++) {
      if (String(users[i].code) === String(code) && users[i].status === 'active') {
        user = users[i];
        break;
      }
    }

    if (!user) {
      throw new Error('Mã đăng nhập không hợp lệ hoặc tài khoản đã bị khóa!');
    }

    return {
      id: user.id,
      code: user.code,
      name: user.name,
      email: user.email,
      role: user.role,
      classId: user.classId,
      teacherId: user.teacherId,
      status: user.status,
    };
  },

  /**
   * Admin login with username/password
   */
  adminLogin: function(username, password) {
    if (username !== 'admin') {
      throw new Error('Tên đăng nhập không đúng!');
    }

    var settingsSheet = getSheet(SHEET_NAMES.APP_SETTINGS);
    var settings = _sheetToObjects(settingsSheet);
    var adminPass = settings.find(function(s) { return s.key === 'admin_password'; });
    adminPass = adminPass ? adminPass.value : null;

    if (!adminPass) adminPass = DEFAULT_ADMIN_PASSWORD;

    if (password !== adminPass) {
      throw new Error('Mật khẩu không đúng!');
    }

    var adminEmail = '';
    for (var j = 0; j < settings.length; j++) {
      if (settings[j].key === 'admin_email') {
        adminEmail = settings[j].value;
        break;
      }
    }

    return {
      id: 'admin-001',
      name: 'Quản trị viên',
      role: 'admin',
      email: adminEmail || 'admin@vuihoc.pro',
    };
  },

  /**
   * Change admin password
   */
  changePassword: function(currentPassword, newPassword) {
    var settingsSheet = getSheet(SHEET_NAMES.APP_SETTINGS);
    var settings = _sheetToObjects(settingsSheet);
    var adminPass = DEFAULT_ADMIN_PASSWORD;

    for (var i = 0; i < settings.length; i++) {
      if (settings[i].key === 'admin_password') {
        adminPass = settings[i].value;
        break;
      }
    }

    if (currentPassword !== adminPass) {
      throw new Error('Mật khẩu hiện tại không đúng!');
    }

    if (!newPassword || newPassword.length < 6) {
      throw new Error('Mật khẩu mới phải có ít nhất 6 ký tự!');
    }

    // Update password in settings
    var rowIndex = _findRowIndex(settingsSheet, 'key', 'admin_password');
    if (rowIndex > 0) {
      _updateRow(settingsSheet, rowIndex, {
        key: 'admin_password',
        value: newPassword,
        updatedAt: new Date().toISOString(),
      });
    } else {
      _appendRow(settingsSheet, {
        key: 'admin_password',
        value: newPassword,
        updatedAt: new Date().toISOString(),
      });
    }

    return { success: true, message: 'Đổi mật khẩu thành công!' };
  },
};
