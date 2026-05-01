const fs = require('fs');
const path = './js/pages/TeacherPages.js';
let content = fs.readFileSync(path, 'utf8');

// 1. Add onChildTypeChange and renderChildOptionsUI before addGroupChild
const addGroupChildPattern = `  addGroupChild(existingChild = null) {`;
const newMethods = `  onChildTypeChange(selectEl, idx) {
    const type = selectEl.value;
    const container = document.querySelector(\`.child-options-container[data-child-idx="\${idx}"]\`);
    this.renderChildOptionsUI(container, type, idx, []);
  },

  renderChildOptionsUI(container, type, idx, options) {
    if (type === 'multiple_choice') {
      if (!options || options.length === 0) {
        options = ['A','B','C','D'].map((letter, optIdx) => ({ text: '', isCorrect: optIdx === 0 }));
      }
      container.innerHTML = options.map((opt, i) => \`
        <div class="flex items-center gap-2 option-row">
          <label style="width:28px; height:28px; display:flex; align-items:center; justify-content:center; background:var(--surface-hover); border-radius:50%; cursor:pointer;">
            <input type="radio" name="child_correct_\${idx}" value="\${i}" \${opt.isCorrect ? 'checked' : ''} style="transform:scale(1.2); cursor:pointer; margin:0;">
          </label>
          <input type="text" class="form-input flex-1 child-option-text" value="\${Utils.escapeHTML(opt.text || '')}" placeholder="Đáp án mới" style="font-size: 0.9rem;" required>
          <button type="button" class="btn btn-ghost btn-sm text-danger" onclick="this.closest('.option-row').remove()" title="Xóa đáp án">✕</button>
        </div>
      \`).join('');
    } else if (type === 'true_false') {
      if (!options || options.length === 0) {
        options = [
          { text: "", isCorrect: null, explanation: "" },
          { text: "", isCorrect: null, explanation: "" },
          { text: "", isCorrect: null, explanation: "" },
          { text: "", isCorrect: null, explanation: "" }
        ];
      }
      const ts = Date.now();
      container.innerHTML = options.map((opt, i) => \`
        <div class="flex flex-col gap-2 p-3 border rounded-xl option-row w-full animate-fade-in-up" style="background: var(--surface); box-shadow: var(--shadow-sm); border-color: var(--border-light);">
          <div class="flex items-center gap-3">
            <input type="text" class="form-input flex-1 option-text border-0 bg-transparent px-2 font-medium" style="box-shadow: none; font-size: var(--font-size-md);" value="\${Utils.escapeHTML(opt.text || '')}" placeholder="Nhập mệnh đề (ý) \${i + 1}" required>
            <div class="flex border rounded-lg overflow-hidden" style="flex-shrink: 0; background: var(--bg-main); border-color: var(--border-light);">
              <label class="flex items-center cursor-pointer transition-colors" style="padding: 6px 16px; background: \${opt.isCorrect === true ? 'var(--success)' : 'transparent'};">
                <input type="radio" class="tf-radio hidden" name="child_isCorrect_\${idx}_\${i}_\${ts}" value="true" \${opt.isCorrect === true ? 'checked' : ''} onchange="this.parentElement.style.background='var(--success)'; this.parentElement.querySelector('span').style.color='white'; this.parentElement.nextElementSibling.nextElementSibling.style.background='transparent'; this.parentElement.nextElementSibling.nextElementSibling.querySelector('span').style.color='var(--text-main)';">
                <span style="color: \${opt.isCorrect === true ? 'white' : 'var(--text-main)'}; font-weight: 500; font-size: 0.875rem;">Đúng</span>
              </label>
              <div style="width: 1px; background: var(--border-light);"></div>
              <label class="flex items-center cursor-pointer transition-colors" style="padding: 6px 16px; background: \${opt.isCorrect === false ? 'var(--danger)' : 'transparent'};">
                <input type="radio" class="tf-radio hidden" name="child_isCorrect_\${idx}_\${i}_\${ts}" value="false" \${opt.isCorrect === false ? 'checked' : ''} onchange="this.parentElement.style.background='var(--danger)'; this.parentElement.querySelector('span').style.color='white'; this.parentElement.previousElementSibling.previousElementSibling.style.background='transparent'; this.parentElement.previousElementSibling.previousElementSibling.querySelector('span').style.color='var(--text-main)';">
                <span style="color: \${opt.isCorrect === false ? 'white' : 'var(--text-main)'}; font-weight: 500; font-size: 0.875rem;">Sai</span>
              </label>
            </div>
            <button type="button" class="btn btn-ghost text-danger flex items-center justify-center rounded-full p-0" style="width: 32px; height: 32px; flex-shrink: 0;" title="Xóa" onclick="this.closest('.option-row').remove()">
              <svg style="width:18px;height:18px;" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
            </button>
          </div>
          <div class="mt-1 pl-2 pr-10">
            <input type="text" class="form-input w-full explanation-text text-sm rounded-lg" style="background: var(--bg-main); border-color: var(--border-light); padding: 8px 12px;" value="\${Utils.escapeHTML(opt.explanation || '')}" placeholder="Giải thích cho mệnh đề này (tùy chọn)">
          </div>
        </div>
      \`).join('');
    }
  },

  addGroupChild(existingChild = null) {`;
content = content.replace(addGroupChildPattern, newMethods);

// 2. Modify addGroupChild
const oldAddGroupChildBodyRegex = /let optionsHtml = '';([\s\S]*?)<\/div>\n      <div class="form-group" style="margin-bottom:0;">/;
const newAddGroupChildBody = `const type = existingChild ? (existingChild.type || 'multiple_choice') : 'multiple_choice';

    div.innerHTML = \`
      <div class="flex justify-between items-center mb-3">
        <div class="flex items-center gap-3">
          <span class="badge" style="background: var(--primary-bg); color: var(--primary); font-weight: 800;">Câu \${idx}</span>
          <select class="form-select child-question-type btn-sm" style="width: auto; padding: 4px 30px 4px 10px; font-size: 0.85rem;" onchange="TeacherQuestions.onChildTypeChange(this, \${idx})">
            <option value="multiple_choice" \${type === 'multiple_choice' ? 'selected' : ''}>Trắc nghiệm nhiều lựa chọn</option>
            <option value="true_false" \${type === 'true_false' ? 'selected' : ''}>Trắc nghiệm Đúng/Sai</option>
          </select>
        </div>
        <button type="button" class="btn btn-ghost btn-sm text-danger" onclick="this.closest('.group-child-card').remove()" title="Xóa câu này">✕</button>
      </div>
      <div class="form-group">
        <textarea class="form-input child-question-text" rows="2" required placeholder="Nội dung câu hỏi \${idx}...">\${existingChild ? Utils.escapeHTML(existingChild.questionText) : ''}</textarea>
      </div>
      <div class="mb-3">
        <label class="form-label" style="font-size: 0.8rem;">Đáp án</label>
        <div class="child-options-container flex flex-col gap-2" data-child-idx="\${idx}">
        </div>
        <button type="button" class="btn btn-ghost btn-sm mt-2 flex items-center gap-1 text-primary btn-add-child-option" onclick="TeacherQuestions.addChildOption(this)" style="font-weight: 600;">
          <svg style="width:14px;height:14px" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
          Thêm đáp án
        </button>
      </div>
      <div class="form-group" style="margin-bottom:0;">`;
content = content.replace(oldAddGroupChildBodyRegex, newAddGroupChildBody);

// 3. Add call to renderChildOptionsUI at the end of addGroupChild
const oldAddGroupChildEnd = `container.appendChild(div);
  },`;
const newAddGroupChildEnd = `container.appendChild(div);
    this.renderChildOptionsUI(div.querySelector('.child-options-container'), type, idx, existingChild ? existingChild.optionsJson : []);
  },`;
content = content.replace(oldAddGroupChildEnd, newAddGroupChildEnd);

// 4. Update addChildOption
const oldAddChildOption = `addChildOption(btn) {
    const container = btn.previousElementSibling;
    const idx = container.dataset.childIdx;
    const val = container.children.length;
    const div = document.createElement('div');
    div.className = 'flex items-center gap-2 option-row animate-fade-in-up';
    div.innerHTML = \`
      <label style="width:28px; height:28px; display:flex; align-items:center; justify-content:center; background:var(--surface-hover); border-radius:50%; cursor:pointer;">
        <input type="radio" name="child_correct_\${idx}" value="\${val}" style="transform:scale(1.2); cursor:pointer; margin:0;">
      </label>
      <input type="text" class="form-input flex-1 child-option-text" placeholder="Đáp án mới" style="font-size: 0.9rem;">
      <button type="button" class="btn btn-ghost btn-sm text-danger" onclick="this.closest('.option-row').remove()" title="Xóa đáp án">✕</button>
    \`;
    container.appendChild(div);
  },`;
const newAddChildOption = `addChildOption(btn) {
    const container = btn.previousElementSibling;
    const card = btn.closest('.group-child-card');
    const idx = container.dataset.childIdx;
    const type = card.querySelector('.child-question-type').value;

    if (type === 'multiple_choice') {
      const div = document.createElement('div');
      div.className = 'flex items-center gap-2 option-row animate-fade-in-up';
      const val = container.children.length;
      div.innerHTML = \`
        <label style="width:28px; height:28px; display:flex; align-items:center; justify-content:center; background:var(--surface-hover); border-radius:50%; cursor:pointer;">
          <input type="radio" name="child_correct_\${idx}" value="\${val}" style="transform:scale(1.2); cursor:pointer; margin:0;">
        </label>
        <input type="text" class="form-input flex-1 child-option-text" placeholder="Đáp án mới" style="font-size: 0.9rem;" required>
        <button type="button" class="btn btn-ghost btn-sm text-danger" onclick="this.closest('.option-row').remove()" title="Xóa đáp án">✕</button>
      \`;
      container.appendChild(div);
    } else if (type === 'true_false') {
      const div = document.createElement('div');
      const ts = Date.now();
      const i = container.children.length;
      div.className = "flex flex-col gap-2 p-3 border rounded-xl option-row w-full animate-fade-in-up";
      div.style.background = "var(--surface)";
      div.style.boxShadow = "var(--shadow-sm)";
      div.style.borderColor = "var(--border-light)";
      div.innerHTML = \`
        <div class="flex items-center gap-3">
          <input type="text" class="form-input flex-1 option-text border-0 bg-transparent px-2 font-medium" style="box-shadow: none; font-size: var(--font-size-md);" placeholder="Nhập mệnh đề (ý) \${i + 1}" required>
          <div class="flex border rounded-lg overflow-hidden" style="flex-shrink: 0; background: var(--bg-main); border-color: var(--border-light);">
            <label class="flex items-center cursor-pointer transition-colors" style="padding: 6px 16px; background: transparent;">
              <input type="radio" class="tf-radio hidden" name="child_isCorrect_\${idx}_\${i}_\${ts}" value="true" onchange="this.parentElement.style.background='var(--success)'; this.parentElement.querySelector('span').style.color='white'; this.parentElement.nextElementSibling.nextElementSibling.style.background='transparent'; this.parentElement.nextElementSibling.nextElementSibling.querySelector('span').style.color='var(--text-main)';">
              <span style="color: var(--text-main); font-weight: 500; font-size: 0.875rem;">Đúng</span>
            </label>
            <div style="width: 1px; background: var(--border-light);"></div>
            <label class="flex items-center cursor-pointer transition-colors" style="padding: 6px 16px; background: transparent;">
              <input type="radio" class="tf-radio hidden" name="child_isCorrect_\${idx}_\${i}_\${ts}" value="false" onchange="this.parentElement.style.background='var(--danger)'; this.parentElement.querySelector('span').style.color='white'; this.parentElement.previousElementSibling.previousElementSibling.style.background='transparent'; this.parentElement.previousElementSibling.previousElementSibling.querySelector('span').style.color='var(--text-main)';">
              <span style="color: var(--text-main); font-weight: 500; font-size: 0.875rem;">Sai</span>
            </label>
          </div>
          <button type="button" class="btn btn-ghost text-danger flex items-center justify-center rounded-full p-0" style="width: 32px; height: 32px; flex-shrink: 0;" title="Xóa" onclick="this.closest('.option-row').remove()">
            <svg style="width:18px;height:18px;" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
          </button>
        </div>
        <div class="mt-1 pl-2 pr-10">
          <input type="text" class="form-input w-full explanation-text text-sm rounded-lg" style="background: var(--bg-main); border-color: var(--border-light); padding: 8px 12px;" placeholder="Giải thích cho mệnh đề này (tùy chọn)">
        </div>
      \`;
      container.appendChild(div);
    }
  },`;
content = content.replace(oldAddChildOption, newAddChildOption);

// 5. Modify saveQuestionGroup to handle true_false extraction
const oldSaveExtractionRegex = /const optionInputs = card\.querySelectorAll\('\.child-option-text'\);[\s\S]*?const childData = {/m;
const newSaveExtraction = `const type = card.querySelector('.child-question-type')?.value || 'multiple_choice';
      const options = [];

      if (type === 'multiple_choice') {
        const optionInputs = card.querySelectorAll('.child-option-text');
        const correctRadios = card.querySelectorAll('input[type="radio"]');
        optionInputs.forEach((inp, idx) => {
          options.push({ text: inp.value.trim(), isCorrect: correctRadios[idx]?.checked || false });
        });
      } else if (type === 'true_false') {
        const optionRows = card.querySelectorAll('.option-row');
        optionRows.forEach(row => {
          const optText = row.querySelector('.option-text')?.value.trim();
          const radios = row.querySelectorAll('.tf-radio');
          let isCorrect = null;
          if (radios[0]?.checked) isCorrect = true;
          else if (radios[1]?.checked) isCorrect = false;
          
          const explanation = row.querySelector('.explanation-text')?.value.trim();
          options.push({ text: optText, isCorrect, explanation });
        });
      }

      let validOptions = [];
      if (type === 'multiple_choice') {
        validOptions = options.filter(o => o.text);
        if (validOptions.length < 2) { Toast.error('Mỗi câu hỏi trắc nghiệm cần ít nhất 2 đáp án!', 'Lỗi'); return; }
      } else if (type === 'true_false') {
        validOptions = options.filter(o => o.text);
        if (validOptions.length < 2) { Toast.error('Câu hỏi Đúng/Sai cần ít nhất 2 mệnh đề!', 'Lỗi'); return; }
        if (validOptions.some(o => o.isCorrect === null)) { Toast.error('Vui lòng chọn Đúng hoặc Sai cho tất cả mệnh đề!', 'Lỗi'); return; }
      }

      const childData = {
        type: type,`;
content = content.replace(oldSaveExtractionRegex, newSaveExtraction);

fs.writeFileSync(path, content, 'utf8');
console.log('Patch applied.');
