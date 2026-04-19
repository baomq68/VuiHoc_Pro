// ============================================================
// VuiHoc Pro — Email Service (EmailService.gs)
// Uses Google Apps Script MailApp (100 emails/day free)
// ============================================================

var EmailService = {

  /**
   * Send login code to user
   */
  sendLoginCode: function(email, name, code, role) {
    if (!email) return;

    var roleName = role === 'teacher' ? 'Giáo viên' : 'Học sinh';
    var subject = '🎮 VuiHọc Pro — Mã đăng nhập của bạn';

    var htmlBody = '<div style="font-family: Nunito, Arial, sans-serif; max-width: 500px; margin: 0 auto; background: #f8f7ff; border-radius: 16px; overflow: hidden;">' +
      '<div style="background: linear-gradient(135deg, #667eea, #764ba2); padding: 32px; text-align: center; color: white;">' +
        '<div style="font-size: 40px;">🎮</div>' +
        '<h1 style="margin: 8px 0; font-size: 24px;">VuiHọc Pro</h1>' +
        '<p style="opacity: 0.9; margin: 0;">Ôn tập thật vui, thi cử thật tự tin!</p>' +
      '</div>' +
      '<div style="padding: 32px; text-align: center;">' +
        '<p style="font-size: 16px; color: #333;">Xin chào <strong>' + name + '</strong>!</p>' +
        '<p style="color: #666;">Tài khoản <strong>' + roleName + '</strong> của bạn đã được tạo.</p>' +
        '<p style="margin: 24px 0 8px; color: #666; font-size: 14px;">Mã đăng nhập của bạn:</p>' +
        '<div style="background: white; border: 2px solid #667eea; border-radius: 12px; padding: 16px; display: inline-block;">' +
          '<span style="font-size: 32px; font-weight: 800; color: #667eea; letter-spacing: 8px;">' + code + '</span>' +
        '</div>' +
        '<p style="margin-top: 24px; color: #999; font-size: 12px;">Vui lòng giữ mã này bí mật. Không chia sẻ cho người khác.</p>' +
      '</div>' +
      '<div style="padding: 16px; text-align: center; background: #f0eeff; color: #999; font-size: 12px;">' +
        '© 2026 VuiHọc Pro — Được tạo với ❤️ cho con yêu' +
      '</div>' +
    '</div>';

    MailApp.sendEmail({
      to: email,
      subject: subject,
      htmlBody: htmlBody,
    });

    Logger.log('Email sent to: ' + email);
  },

  /**
   * Send password reset email to admin
   */
  sendPasswordResetLink: function(email) {
    if (!email) throw new Error('Email không được để trống!');

    var subject = '🔐 VuiHọc Pro — Reset mật khẩu';

    var htmlBody = '<div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 32px;">' +
      '<h2 style="color: #667eea;">🔐 Reset mật khẩu</h2>' +
      '<p>Xin chào Admin,</p>' +
      '<p>Mật khẩu đã được reset về mặc định: <strong>' + DEFAULT_ADMIN_PASSWORD + '</strong></p>' +
      '<p>Vui lòng đăng nhập và đổi lại mật khẩu mới để đảm bảo an toàn.</p>' +
      '<br/><p style="color: #999; font-size: 12px;">© 2026 VuiHọc Pro</p>' +
    '</div>';

    // Reset password to default
    var settingsSheet = getSheet(SHEET_NAMES.APP_SETTINGS);
    var rowIndex = _findRowIndex(settingsSheet, 'key', 'admin_password');
    if (rowIndex !== -1) {
      _updateRow(settingsSheet, rowIndex, {
        value: DEFAULT_ADMIN_PASSWORD,
        updatedAt: new Date().toISOString(),
      });
    }

    MailApp.sendEmail({
      to: email,
      subject: subject,
      htmlBody: htmlBody,
    });

    return { success: true, message: 'Link reset mật khẩu đã được gửi qua email.' };
  },
};
