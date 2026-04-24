const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

(async () => {
  const browser = await puppeteer.launch({ 
    headless: "new",
    defaultViewport: { width: 1280, height: 800 }
  });
  const page = await browser.newPage();
  
  // Go to production URL
  console.log("Navigating to app...");
  await page.goto('https://vuihoc-pro.vercel.app', { waitUntil: 'networkidle2' });

  // Inject session to bypass login as teacher
  await page.evaluate(() => {
    sessionStorage.setItem('vuihoc_session', JSON.stringify({
      id: 'teacher-123',
      role: 'teacher',
      name: 'Giáo viên Demo',
      classId: null
    }));
  });

  // Reload to apply session
  await page.reload({ waitUntil: 'networkidle2' });
  
  console.log("Navigating to teacher questions...");
  await page.evaluate(() => {
    window.location.hash = '#/teacher/questions';
  });
  
  await new Promise(r => setTimeout(r, 2000)); // wait for render

  // 1. Capture "Tạo nhóm câu hỏi" button area
  console.log("Capturing nut_tao_nhom.png...");
  const headerElem = await page.$('.page-header');
  if (headerElem) {
    await headerElem.screenshot({ path: path.join(__dirname, 'Docs/images/nut_tao_nhom.png') });
  }

  // 2. Open Create Single Question Modal
  console.log("Opening single question modal...");
  await page.evaluate(() => {
    TeacherQuestions.showCreateModal();
  });
  await new Promise(r => setTimeout(r, 1000));
  
  const modalElem = await page.$('#question-modal .modal');
  if (modalElem) {
    console.log("Capturing tao_cau_hoi.png...");
    await modalElem.screenshot({ path: path.join(__dirname, 'Docs/images/tao_cau_hoi.png') });
    
    // Capture the dropdown Types
    const typeSelect = await page.$('#question-type');
    if (typeSelect) {
      console.log("Capturing dang_cau_hoi.png...");
      // For standard selects, it's hard to screenshot the expanded dropdown.
      // We will just screenshot the form group containing it
      const formGroup = await page.evaluateHandle(el => el.closest('.form-group'), typeSelect);
      await formGroup.screenshot({ path: path.join(__dirname, 'Docs/images/dang_cau_hoi.png') });
    }
  }

  // Close modal
  await page.evaluate(() => { TeacherQuestions.closeModal(); });
  await new Promise(r => setTimeout(r, 500));

  // 3. Open Create Group Question Modal
  console.log("Opening group question modal...");
  await page.evaluate(() => {
    TeacherQuestions.showGroupModal();
  });
  await new Promise(r => setTimeout(r, 1000));

  const groupModalElem = await page.$('#group-modal .modal');
  if (groupModalElem) {
    console.log("Capturing thiet_lap_de_bai_chung.png...");
    // Let's screenshot the top part of the modal
    await groupModalElem.screenshot({ path: path.join(__dirname, 'Docs/images/thiet_lap_de_bai_chung.png') });
    
    // 4. Click Add child question
    console.log("Adding child question...");
    await page.evaluate(() => {
      TeacherQuestions.addGroupChild();
    });
    await new Promise(r => setTimeout(r, 500));
    console.log("Capturing them_cau_hoi_con.png...");
    await groupModalElem.screenshot({ path: path.join(__dirname, 'Docs/images/them_cau_hoi_con.png') });
  }

  // 5. Dashboard
  console.log("Navigating to teacher dashboard...");
  await page.evaluate(() => { window.location.hash = '#/teacher'; });
  await new Promise(r => setTimeout(r, 2000));
  console.log("Capturing dashboard.png...");
  await page.screenshot({ path: path.join(__dirname, 'Docs/images/dashboard.png') });

  // 6. Quản lý học sinh
  console.log("Navigating to teacher students...");
  await page.evaluate(() => { window.location.hash = '#/teacher/students'; });
  await new Promise(r => setTimeout(r, 2000));
  console.log("Capturing quan_ly_hoc_sinh.png...");
  await page.screenshot({ path: path.join(__dirname, 'Docs/images/quan_ly_hoc_sinh.png') });

  // 7. Thiết lập bài thi
  console.log("Navigating to teacher quiz-settings...");
  await page.evaluate(() => { window.location.hash = '#/teacher/quiz-settings'; });
  await new Promise(r => setTimeout(r, 2000));
  console.log("Capturing thiet_lap_bai_thi.png...");
  await page.screenshot({ path: path.join(__dirname, 'Docs/images/thiet_lap_bai_thi.png') });

  // 8. Thống kê học sinh
  console.log("Navigating to teacher stats...");
  await page.evaluate(() => { window.location.hash = '#/teacher/stats'; });
  await new Promise(r => setTimeout(r, 2000));
  console.log("Capturing thong_ke_hoc_sinh.png...");
  await page.screenshot({ path: path.join(__dirname, 'Docs/images/thong_ke_hoc_sinh.png') });

  await browser.close();
  console.log("Screenshots captured successfully.");
})();
