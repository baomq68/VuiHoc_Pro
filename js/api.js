// ============================================================
// VuiHoc Pro — API Client (Google Apps Script communication)
// With In-Memory Caching Layer for optimal Vercel ↔ GAS perf
// ============================================================

const ApiCache = {
  _store: new Map(),
  _ttl: {
    // Stable data: cache 5 minutes (300s)
    getSubjects: 300000,
    getExamPeriods: 300000,
    getClasses: 300000,
    getUsers: 120000,
    getQuizSettings: 120000,
    getAdminStats: 60000,
    getTeacherStats: 60000,
    // Dynamic but cacheable: 30 seconds
    getQuestionCountsByPeriod: 30000,
    getQuestions: 30000,
  },

  _makeKey(action, params) {
    return action + '|' + JSON.stringify(params || {});
  },

  get(action, params) {
    const key = this._makeKey(action, params);
    const entry = this._store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiry) {
      this._store.delete(key);
      return null;
    }
    return entry.data;
  },

  set(action, params, data) {
    const ttl = this._ttl[action];
    if (!ttl) return; // Don't cache actions without TTL
    const key = this._makeKey(action, params);
    this._store.set(key, { data, expiry: Date.now() + ttl });
  },

  // Invalidate caches that match a prefix (e.g. after write operations)
  invalidate(actionPrefix) {
    for (const key of this._store.keys()) {
      if (key.startsWith(actionPrefix)) {
        this._store.delete(key);
      }
    }
  },

  // Invalidation map: write action → which read caches to clear
  _invalidationMap: {
    createQuestion: ['getQuestions', 'getQuestionCountsByPeriod', 'getTeacherStats', 'getAdminStats'],
    updateQuestion: ['getQuestions', 'getQuestionCountsByPeriod'],
    createQuestionGroup: ['getQuestions', 'getQuestionCountsByPeriod', 'getTeacherStats', 'getAdminStats'],
    updateQuestionGroup: ['getQuestions', 'getQuestionCountsByPeriod', 'getTeacherStats', 'getAdminStats'],
    deleteQuestion: ['getQuestions', 'getQuestionCountsByPeriod', 'getTeacherStats', 'getAdminStats'],
    uploadMedia: ['getQuestions'],
    createUser: ['getUsers', 'getAdminStats'],
    updateUser: ['getUsers'],
    deleteUser: ['getUsers', 'getAdminStats'],
    resetCode: ['getUsers'],
    createSubject: ['getSubjects', 'getAdminStats'],
    updateSubject: ['getSubjects'],
    createClass: ['getClasses'],
    updateClass: ['getClasses'],
    saveQuizSetting: ['getQuizSettings'],
    deleteQuizSetting: ['getQuizSettings'],
    createExamPeriod: ['getExamPeriods'],
    updateExamPeriod: ['getExamPeriods'],
    saveResult: ['getStudentResults', 'getClassResults', 'getTeacherStats'],
  },

  onWrite(action) {
    const targets = this._invalidationMap[action];
    if (targets) {
      targets.forEach(t => this.invalidate(t));
    }
  },

  clear() {
    this._store.clear();
  },
};

const Api = {
  loading: false,

  /**
   * Make a GET request to Google Apps Script (with caching)
   */
  async get(action, params = {}) {
    // Check cache first
    const cached = ApiCache.get(action, params);
    if (cached !== null) {
      return cached;
    }
    const result = await this._request('GET', action, params);
    ApiCache.set(action, params, result);
    return result;
  },

  /**
   * Make a POST (write) request — auto-invalidates related caches
   */
  async post(action, data = {}) {
    const result = await this._request('POST', action, data);
    ApiCache.onWrite(action);
    return result;
  },

  // Initialize Supabase Client dynamically
  _getSupabase() {
    if (!this.sbClient && CONFIG.SUPABASE_URL && window.supabase) {
      this.sbClient = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_KEY);
    }
    return this.sbClient;
  },

  // Map DB column names to frontend expected names
  _mapQuestion(row) {
    const q = { ...row };
    // optionsJson -> options
    if (q.optionsJson && !q.options) {
      q.options = typeof q.optionsJson === 'string' ? JSON.parse(q.optionsJson) : q.optionsJson;
    }
    // matchingPairsJson -> matchingPairs
    if (q.matchingPairsJson && !q.matchingPairs) {
      q.matchingPairs = typeof q.matchingPairsJson === 'string' ? JSON.parse(q.matchingPairsJson) : q.matchingPairsJson;
    }
    return q;
  },

  /**
   * Internal request handler mapping action to Supabase
   */
  async _request(method, action, payload = {}) {
    const sb = this._getSupabase();
    // Fall back to mock if Supabase is not configured yet
    if (!sb) return this._mockRequest(action, payload);

    this.loading = true;
    try {
      switch (action) {
        case 'login': {
          const { data, error } = await sb.from('users').select('*').eq('code', payload.code).eq('status', 'active');
          if (error) throw new Error(error.message);
          if (!data || data.length === 0) throw new Error('Mã đăng nhập không hợp lệ!');
          return data[0];
        }
        case 'adminLogin': {
          const { data, error } = await sb.from('app_settings').select('*').in('key', ['admin_password', 'admin_email']);
          if (error) throw new Error(error.message);
          let adminPass = 'admin@123';
          if (data) {
             const setting = data.find(d => d.key === 'admin_password');
             if (setting) adminPass = setting.value;
          }
          
          let isValid = false;
          // Check if adminPass is already hashed (SHA256 is 64 hex characters)
          const isHashed = /^[0-9a-f]{64}$/i.test(adminPass);
          
          if (isHashed) {
            const inputHash = await Utils.hashPassword(payload.password);
            isValid = (inputHash === adminPass);
          } else {
            // Support legacy plain text migration
            isValid = (payload.password === adminPass);
            // Auto-migrate to secure hash seamlessly
            if (isValid) {
               const newHash = await Utils.hashPassword(payload.password);
               await sb.from('app_settings').upsert({ key: 'admin_password', value: newHash }, { onConflict: 'key' });
            }
          }

          if (payload.username === CONFIG.DEFAULT_ADMIN.username && isValid) {
             return { id: 'admin-001', name: 'Quản trị viên', role: 'admin', email: 'admin' };
          }
          throw new Error('Tài khoản hoặc mật khẩu không đúng!');
        }
        case 'changeAdminPassword': {
          const { data, error } = await sb.from('app_settings').select('*').eq('key', 'admin_password');
          if (error) throw new Error(error.message);
          let currentRealPass = 'admin@123';
          if (data && data.length > 0) currentRealPass = data[0].value;
          
          const isHashed = /^[0-9a-f]{64}$/i.test(currentRealPass);
          let isCurrentValid = false;
          
          if (isHashed) {
            const inputHash = await Utils.hashPassword(payload.currentPassword);
            isCurrentValid = (inputHash === currentRealPass);
          } else {
            isCurrentValid = (payload.currentPassword === currentRealPass);
          }
          
          if (!isCurrentValid) throw new Error('Mật khẩu hiện tại không đúng!');
          
          const newHash = await Utils.hashPassword(payload.newPassword);
          const { error: updateErr } = await sb.from('app_settings').upsert({ key: 'admin_password', value: newHash }, { onConflict: 'key' });
          if(updateErr) throw new Error(updateErr.message);
          return { success: true };
        }
        case 'getSettings': {
          const { data, error } = await sb.from('app_settings').select('*');
          if (error) throw new Error(error.message);
          const settingsObj = {};
          if (data) data.forEach(item => settingsObj[item.key] = item.value);
          return settingsObj;
        }
        case 'saveSettings': {
          const upsertData = Object.keys(payload).map(k => ({ key: k, value: payload[k] }));
          const { error } = await sb.from('app_settings').upsert(upsertData, { onConflict: 'key' });
          if (error) throw new Error(error.message);
          return { success: true };
        }
        case 'sendEmail': {
          const { data, error } = await sb.from('app_settings').select('*');
          if (error) throw new Error(error.message);
          const settings = {};
          if (data) data.forEach(item => settings[item.key] = item.value);

          let subjectTemplate = '';
          let bodyTemplate = '';
          if (payload.type === 'create_teacher') {
            subjectTemplate = settings.tpl_teacher_subject;
            bodyTemplate = settings.tpl_teacher_body;
          } else if (payload.type === 'create_student') {
            subjectTemplate = settings.tpl_student_subject;
            bodyTemplate = settings.tpl_student_body;
          } else if (payload.type === 'reset_code') {
            subjectTemplate = settings.tpl_reset_subject;
            bodyTemplate = settings.tpl_reset_body;
          }
          if (!subjectTemplate || !bodyTemplate) return { success: false, reason: 'Chưa cấu hình mẫu email' };
          
          if (!settings.emailjs_service_id || !settings.emailjs_template_id || !settings.emailjs_public_key) {
            console.warn('Chưa cấu hình tài khoản EmailJS');
            return { success: false, reason: 'Chưa cấu hình cài đặt EmailJS' };
          }

          const finalSubject = subjectTemplate.replace(/\{name\}/g, payload.name || '').replace(/\{code\}/g, payload.code || '').replace(/\{email\}/g, payload.email || '');
          const finalBody = bodyTemplate.replace(/\{name\}/g, payload.name || '').replace(/\{code\}/g, payload.code || '').replace(/\{email\}/g, payload.email || '');
          
          console.log(`[EmailJS] Sending email to: ${payload.email}`);
          
          try {
            const dataToPost = {
              service_id: settings.emailjs_service_id,
              template_id: settings.emailjs_template_id,
              user_id: settings.emailjs_public_key,
              template_params: {
                to_email: payload.email,
                to_name: payload.name || 'Thành viên',
                subject: finalSubject,
                html_body: finalBody.replace(/\n/g, '<br>')
              }
            };
            
            const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(dataToPost)
            });
            
            if (response.ok) {
               return { success: true, message: 'Đã gửi email qua EmailJS thành công' };
            } else {
               const errText = await response.text();
               console.error("[EmailJS Error]", errText);
               return { success: false, reason: errText };
            }
          } catch(e) {
             console.error("[EmailJS Exception]", e);
             return { success: false, reason: e.message };
          }
        }
        case 'getUsers': {
          const { data, error } = await sb.from('users').select('*').order('createdAt', { ascending: false });
          if (error) throw new Error(error.message); return data;
        }
        case 'getClasses': {
          const { data, error } = await sb.from('classes').select('*');
          if (error) throw new Error(error.message); return data;
        }
        case 'getSubjects': {
          const { data, error } = await sb.from('subjects').select('*');
          if (error) throw new Error(error.message); return data;
        }
        case 'createUser': {
          const code = Utils.generateCode(6);
          const insertData = { ...payload, code, createdAt: new Date().toISOString() };
          delete insertData.id;
          const { data, error } = await sb.from('users').insert([insertData]).select();
          if (error) throw new Error(error.message);
          return { success: true, id: data[0].id, code };
        }
        case 'updateUser': {
          const updateData = { ...payload };
          const uid = updateData.id;
          delete updateData.id;
          delete updateData.code; // Prevent code change here
          const { error } = await sb.from('users').update(updateData).eq('id', uid);
          if (error) throw new Error(error.message);
          return { success: true };
        }
        case 'resetCode': {
          const newCode = Utils.generateCode(6);
          const { error } = await sb.from('users').update({ code: newCode }).eq('id', payload.userId);
          if (error) throw new Error(error.message);
          return { success: true, newCode };
        }
        case 'deleteUser': {
          const { error } = await sb.from('users').delete().eq('id', payload.id);
          if (error) throw new Error(error.message);
          return { success: true };
        }
        case 'getExamPeriods': {
          const { data, error } = await sb.from('exam_periods').select('*');
          if (error) throw new Error(error.message); return data;
        }
        case 'getQuestions': {
          let q = sb.from('questions').select('*').eq('status', 'active');
          if (payload.subjectId) q = q.eq('subjectId', payload.subjectId);
          if (payload.examPeriodId) q = q.eq('examPeriodId', payload.examPeriodId);
          q = q.order('sortOrder', { ascending: true }).order('createdAt', { ascending: true });
          const { data, error } = await q;
          if (error) throw new Error(error.message);
          return (data || []).map(r => this._mapQuestion(r));
        }
        case 'getQuizSettings': {
          const { data, error } = await sb.from('quiz_settings').select('*');
          if (error) throw new Error(error.message); return data;
        }
        case 'getStudentResults': {
          const { data, error } = await sb.from('results').select('*').eq('studentId', payload.studentId);
          if (error) throw new Error(error.message); return data;
        }
        case 'getClassResults': {
          const { data, error } = await sb.from('results').select('*');
          if (error) throw new Error(error.message); return data;
        }
        case 'saveResult': {
          const insertData = { ...payload };
          delete insertData.id; // Let supabase generate ID
          const { data, error } = await sb.from('results').insert([insertData]).select();
          if (error) throw new Error(error.message); 
          return data && data.length > 0 ? { success: true, id: data[0].id } : { success: true };
        }
        case 'createQuestion': {
          const insertData = { ...payload };
          delete insertData.id;
          if(insertData.options) { insertData.optionsJson = insertData.options; delete insertData.options; }
          if(insertData.matchingPairs) { insertData.matchingPairsJson = insertData.matchingPairs; delete insertData.matchingPairs; }
          const { data, error } = await sb.from('questions').insert([insertData]).select();
          if (error) throw new Error(error.message);
          return data && data.length > 0 ? { success: true, id: data[0].id } : { success: true };
        }
        case 'updateQuestion': {
          const updateData = { ...payload };
          const qid = updateData.id;
          delete updateData.id;
          
          if(updateData.options) { updateData.optionsJson = updateData.options; delete updateData.options; }
          if(updateData.matchingPairs) { updateData.matchingPairsJson = updateData.matchingPairs; delete updateData.matchingPairs; }
          
          const { error } = await sb.from('questions').update(updateData).eq('id', qid);
          if (error) throw new Error(error.message);
          return { success: true };
        }
        case 'updateQuestionGroup': {
          const { parentId, parent, children } = payload;
          if (!parentId || !parent || !children || children.length === 0) throw new Error('Dữ liệu nhóm câu hỏi không hợp lệ.');
          
          // 1. Update parent
          const { error: parentErr } = await sb.from('questions').update(parent).eq('id', parentId);
          if (parentErr) throw new Error(parentErr.message);
          
          // 2. Handle children
          const { data: existingChildren } = await sb.from('questions').select('id').eq('parentId', parentId);
          const existingIds = existingChildren ? existingChildren.map(c => c.id) : [];
          
          const childrenToUpdate = [];
          const childrenToInsert = [];
          const newChildIds = [];
          
          children.forEach((child, idx) => {
            const childData = { ...child };
            if(childData.options) { childData.optionsJson = childData.options; delete childData.options; }
            if(childData.matchingPairs) { childData.matchingPairsJson = childData.matchingPairs; delete childData.matchingPairs; }
            
            const record = {
              ...childData,
              parentId: parentId,
              subjectId: parent.subjectId,
              examPeriodId: parent.examPeriodId,
              teacherId: parent.teacherId || null,
              sortOrder: idx + 1
            };
            
            if (record.id) {
              newChildIds.push(record.id);
              childrenToUpdate.push(record);
            } else {
              childrenToInsert.push(record);
            }
          });
          
          const idsToDelete = existingIds.filter(id => !newChildIds.includes(id));
          
          // Delete removed children
          if (idsToDelete.length > 0) {
            await sb.from('questions').delete().in('id', idsToDelete);
          }
          
          // Update existing children
          for (const c of childrenToUpdate) {
            const cId = c.id;
            delete c.id;
            await sb.from('questions').update(c).eq('id', cId);
          }
          
          // Insert new children
          if (childrenToInsert.length > 0) {
            await sb.from('questions').insert(childrenToInsert);
          }
          
          return { success: true, parentId };
        }
        case 'deleteQuestion': {
          const { error } = await sb.from('questions').delete().eq('id', payload.id);
          if (error) throw new Error(error.message);
          return { success: true };
        }
        case 'uploadQuestionImage':
        case 'uploadMedia': {
          const { id, filename, mimeType, base64, field } = payload;
          if(!base64) throw new Error("File rỗng");
          
          // Validate file type
          const allowedMimes = ['image/jpeg','image/png','image/gif','image/webp','audio/mpeg','audio/wav','audio/ogg','video/mp4','video/webm'];
          if (!allowedMimes.includes(mimeType)) throw new Error(`Định dạng file không được hỗ trợ: ${mimeType}`);
          
          // Chuyển Data URI base64 string sang Blob để Upload Supabase Storage
          const base64Data = base64.includes(',') ? base64.split(',')[1] : base64;
          const byteCharacters = atob(base64Data);
          const byteNumbers = new Array(byteCharacters.length);
          for (let i = 0; i < byteCharacters.length; i++) {
              byteNumbers[i] = byteCharacters.charCodeAt(i);
          }
          const byteArray = new Uint8Array(byteNumbers);
          const blob = new Blob([byteArray], {type: mimeType});

          // Determine subfolder by media type
          const isAudio = mimeType.startsWith('audio/');
          const isVideo = mimeType.startsWith('video/');
          const subfolder = isAudio ? 'audio' : isVideo ? 'video' : 'questions';
          const fileExt = filename.split('.').pop() || 'bin';
          const pathName = `${subfolder}/${Date.now()}_${id}.${fileExt}`;
          
          const { data, error } = await sb.storage.from('vuihoc-assets').upload(pathName, blob, {
            cacheControl: '3600',
            upsert: false
          });
          if (error) throw new Error(error.message);
          
          const { data: publicData } = sb.storage.from('vuihoc-assets').getPublicUrl(pathName);
          const publicUrl = publicData.publicUrl;
          
          // Determine which DB column to update
          const targetField = field || (isAudio || isVideo ? 'mediaUrl' : 'questionImage');
          const updatePayload = { [targetField]: publicUrl };
          if (isAudio) updatePayload.mediaType = 'audio';
          else if (isVideo) updatePayload.mediaType = 'video';
          else updatePayload.mediaType = 'image';

          const { error: updateError } = await sb.from('questions').update(updatePayload).eq('id', id);
          if (updateError) throw new Error(updateError.message);
          
          return { success: true, url: publicUrl, mediaUrl: publicUrl, questionImage: publicUrl };
        }
        case 'createQuestionGroup': {
          // payload: { parent: {...parentData}, children: [{...childData}, ...] }
          const { parent, children } = payload;
          if (!parent || !children || children.length === 0) throw new Error('Nhóm câu hỏi phải có ít nhất 1 đề bài và 1 câu con.');
          
          // Insert parent (group_context)
          delete parent.id;
          parent.type = 'group_context';
          parent.sortOrder = 0;
          const { data: parentRows, error: parentErr } = await sb.from('questions').insert([parent]).select();
          if (parentErr) throw new Error(parentErr.message);
          const parentId = parentRows[0].id;
          
          // Insert children with parentId reference
          const childInserts = children.map((child, idx) => {
            const childData = { ...child };
            delete childData.id;
            if(childData.options) { childData.optionsJson = childData.options; delete childData.options; }
            if(childData.matchingPairs) { childData.matchingPairsJson = childData.matchingPairs; delete childData.matchingPairs; }
            return {
              ...childData,
              parentId: parentId,
              subjectId: parent.subjectId,
              examPeriodId: parent.examPeriodId,
              teacherId: parent.teacherId,
              sortOrder: idx + 1,
            };
          });
          const { error: childErr } = await sb.from('questions').insert(childInserts);
          if (childErr) throw new Error(childErr.message);
          
          return { success: true, parentId, childCount: children.length };
        }
        case 'getAdminStats': {
          const [{count: totalTeachers}, {count: totalStudents}, {count: totalQuestions}, {count: totalSubjects}] = await Promise.all([
            sb.from('users').select('*', { count: 'exact', head: true }).eq('role', 'teacher').eq('status', 'active'),
            sb.from('users').select('*', { count: 'exact', head: true }).eq('role', 'student').eq('status', 'active'),
            sb.from('questions').select('*', { count: 'exact', head: true }).eq('status', 'active'),
            sb.from('subjects').select('*', { count: 'exact', head: true }).eq('status', 'active')
          ]);
          return { totalTeachers: totalTeachers || 0, totalStudents: totalStudents || 0, totalQuestions: totalQuestions || 0, totalSubjects: totalSubjects || 0 };
        }
        case 'getTeacherStats': {
          const [{data: subjects}, {data: questions}, {data: results}, {data: users}] = await Promise.all([
            sb.from('subjects').select('*').eq('status', 'active'),
            sb.from('questions').select('id, subjectId').eq('status', 'active'),
            sb.from('results').select('*'),
            sb.from('users').select('*').eq('role', 'student').eq('status', 'active')
          ]);

          const subjectStats = (subjects || []).map(s => {
             const subQuestions = (questions || []).filter(q => q.subjectId === s.id);
             // Tránh lỗi khi db chưa có result
             const subResults = (results || []).filter(r => r.subjectId === s.id);
             return {
                subjectId: s.id,
                subjectName: s.name,
                totalQuestions: subQuestions.length,
                totalAttempts: subResults.length
             }
          });

          const topStudents = (users || []).map(u => {
             const userResults = (results || []).filter(r => r.studentId === u.id);
             const totalScore = userResults.reduce((sum, r) => sum + (r.score || 0), 0);
             const totalTime = userResults.reduce((sum, r) => sum + (r.durationSeconds || 0), 0);
             const avgScore = userResults.length > 0 ? (totalScore / userResults.length).toFixed(1) : 0;
             return {
                ...u,
                avgScore,
                totalTime,
                attemptCount: userResults.length
             };
          }).filter(u => u.attemptCount > 0).sort((a,b) => parseFloat(b.avgScore) - parseFloat(a.avgScore)).slice(0, 5);

          const mostPracticedSub = [...subjectStats].sort((a,b) => b.totalAttempts - a.totalAttempts)[0];

          return {
             subjectStats,
             topStudents,
             mostPracticed: mostPracticedSub ? mostPracticedSub.subjectName : 'Chưa có'
          };
        }
        case 'getQuestionCountsByPeriod': {
          let q = sb.from('questions').select('id, subjectId').eq('status', 'active');
          if (payload.examPeriodId) q = q.eq('examPeriodId', payload.examPeriodId);
          const { data, error } = await q;
          if (error) throw new Error(error.message);
          const counts = {};
          (data || []).forEach(row => { counts[row.subjectId] = (counts[row.subjectId] || 0) + 1; });
          return counts;
        }
        case 'getRandomQuestions': {
          let q = sb.from('questions').select('*').eq('status', 'active');
          if (payload.subjectId) q = q.eq('subjectId', payload.subjectId);
          if (payload.examPeriodId) q = q.eq('examPeriodId', payload.examPeriodId);
          const { data, error } = await q;
          if (error) throw new Error(error.message);
          const allMapped = (data || []).map(r => this._mapQuestion(r));
          
          // Separate: standalone questions, group parents, and children
          const standalones = allMapped.filter(item => !item.parentId && item.type !== 'group_context');
          const groupParents = allMapped.filter(item => item.type === 'group_context' && !item.parentId);
          const childItems = allMapped.filter(item => item.parentId);
          
          // Build groups map: parentId -> [children sorted by sortOrder]
          const groupMap = {};
          childItems.forEach(c => {
            if (!groupMap[c.parentId]) groupMap[c.parentId] = [];
            groupMap[c.parentId].push(c);
          });
          Object.values(groupMap).forEach(arr => arr.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)));
          
          // Create pickable pool
          const pool = [
            ...standalones.map(item => ({ kind: 'single', question: item, weight: 1 })),
            ...groupParents.map(gp => {
              const kids = groupMap[gp.id] || [];
              return { kind: 'group', parent: gp, children: kids, weight: kids.length };
            }),
          ];
          
          // Shuffle pool
          const shuffledPool = pool.sort(() => Math.random() - 0.5);
          
          const limit = payload.count || payload.limit || 10;
          const result = [];
          let remaining = limit;
          
          for (const item of shuffledPool) {
            if (remaining <= 0) break;
            if (item.kind === 'single') {
              result.push(item.question);
              remaining--;
            } else {
              // Group: include parent context + all children
              result.push({ ...item.parent, _isGroupParent: true });
              item.children.forEach(c => result.push({ ...c, _groupParentId: item.parent.id }));
              remaining -= item.weight;
            }
          }
          
          // Shuffle options within individual questions (not group parents)
          return result.map(item => ({
            ...item,
            options: item.options ? Utils.shuffleArray(item.options) : item.options,
            matchingPairs: item.matchingPairs ? Utils.shuffleArray(item.matchingPairs) : item.matchingPairs,
          }));
        }
        case 'saveQuizSetting': {
          const settingData = { ...payload };
          if (settingData.id) {
            const sid = settingData.id;
            delete settingData.id;
            const { error } = await sb.from('quiz_settings').update(settingData).eq('id', sid);
            if (error) throw new Error(error.message);
          } else {
            delete settingData.id;
            const { error } = await sb.from('quiz_settings').insert([settingData]);
            if (error) throw new Error(error.message);
          }
          return { success: true };
        }
        case 'deleteQuizSetting': {
          const { error } = await sb.from('quiz_settings').delete().eq('id', payload.id);
          if (error) throw new Error(error.message);
          return { success: true };
        }
        case 'createExamPeriod': {
          const { error } = await sb.from('exam_periods').insert([payload]);
          if (error) throw new Error(error.message);
          return { success: true };
        }
        case 'updateExamPeriod': {
          const epData = { ...payload };
          const epId = epData.id; delete epData.id;
          const { error } = await sb.from('exam_periods').update(epData).eq('id', epId);
          if (error) throw new Error(error.message);
          return { success: true };
        }
        case 'createSubject': {
          const { error } = await sb.from('subjects').insert([payload]);
          if (error) throw new Error(error.message);
          return { success: true };
        }
        case 'updateSubject': {
          const sData = { ...payload };
          const sId = sData.id; delete sData.id;
          const { error } = await sb.from('subjects').update(sData).eq('id', sId);
          if (error) throw new Error(error.message);
          return { success: true };
        }
        case 'createClass': {
          const { error } = await sb.from('classes').insert([payload]);
          if (error) throw new Error(error.message);
          return { success: true };
        }
        case 'updateClass': {
          const cData = { ...payload };
          const cId = cData.id; delete cData.id;
          const { error } = await sb.from('classes').update(cData).eq('id', cId);
          if (error) throw new Error(error.message);
          return { success: true };
        }

        default:
          return this._mockRequest(action, payload);
      }
    } catch (error) {
      console.error(`API Error [${action}]:`, error);
      throw error;
    } finally {
      this.loading = false;
    }
  },

  /**
   * Mock data for demo/development mode (when no API_URL is set)
   */
  async _mockRequest(action, payload) {
    await Utils.sleep(300); // Simulate network delay

    switch (action) {
      // ── Auth ──
      case 'login':
        return this._mockLogin(payload);
      case 'adminLogin':
        return this._mockAdminLogin(payload);
      case 'changeAdminPassword': return { success: true };
      case 'getSettings': return {};
      case 'saveSettings': return { success: true };

      // ── Users ──
      case 'getUsers':
        return MockData.users;
      case 'createUser':
        return this._mockCreateUser(payload);
      case 'updateUser':
        return { success: true };
      case 'resetCode':
        return { success: true, newCode: Utils.generateCode(6) };

      // ── Classes ──
      case 'getClasses':
        return MockData.classes;
      case 'createClass':
        return { success: true, id: Utils.uuid() };

      // ── Subjects ──
      case 'getSubjects':
        return MockData.subjects.filter(s =>
          payload.gradeLevel ? s.gradeLevel === payload.gradeLevel : true
        );
      case 'createSubject':
        return { success: true, id: Utils.uuid() };

      // ── Exam Periods ──
      case 'getExamPeriods':
        return MockData.examPeriods;
      case 'createExamPeriod':
        return { success: true, id: Utils.uuid() };

      // ── Questions ──
      case 'getQuestions':
        return MockData.questions.filter(q => {
          if (payload.subjectId && q.subjectId !== payload.subjectId) return false;
          if (payload.examPeriodId && q.examPeriodId !== payload.examPeriodId) return false;
          return true;
        });
      case 'getRandomQuestions':
        return this._mockGetRandomQuestions(payload);
      case 'createQuestion':
        return { success: true, id: Utils.uuid() };
      case 'updateQuestion':
        return { success: true };
      case 'getQuestionCountsByPeriod': {
        const counts = {};
        MockData.questions
          .filter(q => q.status === 'active' && (!payload.examPeriodId || q.examPeriodId === payload.examPeriodId))
          .forEach(q => { counts[q.subjectId] = (counts[q.subjectId] || 0) + 1; });
        return counts;
      }

      // ── Quiz Settings ──
      case 'getQuizSettings':
        return MockData.quizSettings;
      case 'saveQuizSetting':
        return { success: true };

      // ── Results ──
      case 'saveResult':
        return { success: true, id: Utils.uuid() };
      case 'getStudentResults':
        return MockData.results.filter(r => r.studentId === payload.studentId);
      case 'getClassResults':
        return MockData.results;

      // ── Dashboard Stats ──
      case 'getAdminStats':
        return {
          totalTeachers: MockData.users.filter(u => u.role === 'teacher').length,
          totalStudents: MockData.users.filter(u => u.role === 'student').length,
          totalQuestions: MockData.questions.length,
          totalSubjects: MockData.subjects.length,
        };
      case 'getTeacherStats':
        return this._mockTeacherStats(payload);

      default:
        return { success: true };
    }
  },

  _mockLogin(payload) {
    const user = MockData.users.find(u => u.code === payload.code && u.status === 'active');
    if (!user) throw new Error('Mã đăng nhập không hợp lệ!');
    return user;
  },

  _mockAdminLogin(payload) {
    if (payload.username === CONFIG.DEFAULT_ADMIN.username && payload.password === CONFIG.DEFAULT_ADMIN.password) {
      return { id: 'admin-001', name: 'Quản trị viên', role: 'admin', email: 'admin@vuihoc.pro' };
    }
    throw new Error('Tài khoản hoặc mật khẩu không đúng!');
  },

  _mockCreateUser(payload) {
    const code = Utils.generateCode(6);
    return { success: true, id: Utils.uuid(), code };
  },

  _mockGetRandomQuestions(payload) {
    let questions = MockData.questions.filter(q => {
      if (payload.subjectId && q.subjectId !== payload.subjectId) return false;
      if (payload.examPeriodId && q.examPeriodId !== payload.examPeriodId) return false;
      if (q.status !== 'active') return false;
      return true;
    });
    questions = Utils.shuffleArray(questions);
    const count = payload.count || 10;
    return questions.slice(0, count).map(q => ({
      ...q,
      options: q.options ? Utils.shuffleArray(q.options) : q.options,
      matchingPairs: q.matchingPairs ? Utils.shuffleArray(q.matchingPairs) : q.matchingPairs,
    }));
  },

  _mockTeacherStats(payload) {
    return {
      subjectStats: MockData.subjects.filter(s => s.gradeLevel === 'THCS').map(s => ({
        subjectId: s.id,
        subjectName: s.name,
        totalQuestions: MockData.questions.filter(q => q.subjectId === s.id).length,
        totalAttempts: Math.floor(Math.random() * 50),
      })),
      topStudents: MockData.users
        .filter(u => u.role === 'student')
        .slice(0, 5)
        .map(u => ({
          ...u,
          avgScore: (Math.random() * 4 + 6).toFixed(1),
          totalTime: Math.floor(Math.random() * 7200),
        })),
      mostPracticed: 'Toán',
    };
  },
};

// ============================================================
// Mock Data for Demo Mode
// ============================================================
const MockData = {
  users: [
    { id: 'T001', code: 'Gv2025', name: 'Cô Nguyễn Thị Lan', email: 'lan@school.edu.vn', role: 'teacher', classId: 'C6A1', status: 'active' },
    { id: 'T002', code: 'Gv2026', name: 'Thầy Trần Văn Minh', email: 'minh@school.edu.vn', role: 'teacher', classId: 'C6A2', status: 'active' },
    { id: 'S001', code: 'Hs2025', name: 'Nguyễn Minh Bảo', email: 'bao@parent.com', role: 'student', classId: 'C6A1', teacherId: 'T001', status: 'active' },
    { id: 'S002', code: 'Hs2026', name: 'Trần Thị Mai', email: 'mai@parent.com', role: 'student', classId: 'C6A1', teacherId: 'T001', status: 'active' },
    { id: 'S003', code: 'Hs2027', name: 'Lê Văn An', email: 'an@parent.com', role: 'student', classId: 'C6A1', teacherId: 'T001', status: 'active' },
    { id: 'S004', code: 'Hs2028', name: 'Phạm Thùy Linh', email: 'linh@parent.com', role: 'student', classId: 'C6A2', teacherId: 'T002', status: 'active' },
    { id: 'S005', code: 'Hs2029', name: 'Hoàng Đức Anh', email: 'duccanh@parent.com', role: 'student', classId: 'C6A2', teacherId: 'T002', status: 'active' },
  ],

  classes: [
    { id: 'C6A1', gradeLevel: 'THCS', name: 'Lớp 6A1', teacherId: 'T001', status: 'active' },
    { id: 'C6A2', gradeLevel: 'THCS', name: 'Lớp 6A2', teacherId: 'T002', status: 'active' },
    { id: 'C1A1', gradeLevel: 'Tiểu học', name: 'Lớp 1A1', teacherId: null, status: 'active' },
  ],

  subjects: [
    { id: 'SUB01', name: 'Toán', gradeLevel: 'THCS', icon: '🔢', color: 'var(--subject-math)', status: 'active' },
    { id: 'SUB02', name: 'Tiếng Anh', gradeLevel: 'THCS', icon: '🌍', color: 'var(--subject-english)', status: 'active' },
    { id: 'SUB03', name: 'Khoa học Tự nhiên', gradeLevel: 'THCS', icon: '🔬', color: 'var(--subject-science)', status: 'active' },
    { id: 'SUB04', name: 'Lịch sử và Địa lí', gradeLevel: 'THCS', icon: '🗺️', color: 'var(--subject-history)', status: 'active' },
    { id: 'SUB05', name: 'Ngữ văn', gradeLevel: 'THCS', icon: '📖', color: 'var(--subject-literature)', status: 'active' },
    { id: 'SUB06', name: 'GDCD', gradeLevel: 'THCS', icon: '⚖️', color: 'var(--subject-civics)', status: 'active' },
    { id: 'SUB07', name: 'Công nghệ', gradeLevel: 'THCS', icon: '⚙️', color: 'var(--subject-technology)', status: 'active' },
  ],

  examPeriods: [
    { id: 'EP01', name: 'Giữa kỳ 1', gradeLevel: 'THCS', status: 'active' },
    { id: 'EP02', name: 'Cuối kỳ 1', gradeLevel: 'THCS', status: 'active' },
    { id: 'EP03', name: 'Giữa kỳ 2', gradeLevel: 'THCS', status: 'active' },
    { id: 'EP04', name: 'Cuối kỳ 2', gradeLevel: 'THCS', status: 'active' },
    { id: 'EP05', name: 'Đánh giá năng lực', gradeLevel: 'THCS', status: 'active' },
  ],

  questions: [
    // Math questions
    {
      id: 'Q001', subjectId: 'SUB01', examPeriodId: 'EP04', teacherId: 'T001',
      type: 'multiple_choice',
      questionText: 'Kết quả của phép tính (-3) × (-5) là bao nhiêu?',
      questionImage: null,
      options: [
        { text: '15', isCorrect: true },
        { text: '-15', isCorrect: false },
        { text: '8', isCorrect: false },
        { text: '-8', isCorrect: false },
      ],
      explanation: 'Khi nhân hai số nguyên âm, kết quả là số dương. (-3) × (-5) = 15',
      hint: 'Nhớ quy tắc: Âm nhân Âm bằng Dương',
      difficulty: 'easy', status: 'active', validFrom: '2026-01-01', validTo: '2026-12-31',
    },
    {
      id: 'Q002', subjectId: 'SUB01', examPeriodId: 'EP04', teacherId: 'T001',
      type: 'multiple_choice',
      questionText: 'Phân số nào sau đây bằng 3/4?',
      questionImage: null,
      options: [
        { text: '6/8', isCorrect: true },
        { text: '4/3', isCorrect: false },
        { text: '9/16', isCorrect: false },
        { text: '5/7', isCorrect: false },
      ],
      explanation: '3/4 = (3×2)/(4×2) = 6/8. Hai phân số bằng nhau khi tích chéo bằng nhau: 3×8 = 4×6 = 24',
      hint: 'Hãy thử nhân tử số và mẫu số của 3/4 với cùng một số',
      difficulty: 'easy', status: 'active', validFrom: '2026-01-01', validTo: '2026-12-31',
    },
    {
      id: 'Q003', subjectId: 'SUB01', examPeriodId: 'EP04', teacherId: 'T001',
      type: 'multiple_choice',
      questionText: 'Diện tích hình tròn có bán kính r = 7 cm là bao nhiêu? (lấy π ≈ 22/7)',
      questionImage: null,
      options: [
        { text: '154 cm²', isCorrect: true },
        { text: '44 cm²', isCorrect: false },
        { text: '49 cm²', isCorrect: false },
        { text: '308 cm²', isCorrect: false },
      ],
      explanation: 'S = π × r² = 22/7 × 7² = 22/7 × 49 = 22 × 7 = 154 cm²',
      hint: 'Công thức diện tích hình tròn: S = π × r²',
      difficulty: 'medium', status: 'active', validFrom: '2026-01-01', validTo: '2026-12-31',
    },
    // English questions
    {
      id: 'Q004', subjectId: 'SUB02', examPeriodId: 'EP04', teacherId: 'T001',
      type: 'multiple_choice',
      questionText: 'Choose the correct answer: She _____ to school every day.',
      questionImage: null,
      options: [
        { text: 'goes', isCorrect: true },
        { text: 'go', isCorrect: false },
        { text: 'going', isCorrect: false },
        { text: 'gone', isCorrect: false },
      ],
      explanation: 'With "She" (third person singular), we use "goes" in simple present tense.',
      hint: 'Think about the subject-verb agreement in present simple.',
      difficulty: 'easy', status: 'active', validFrom: '2026-01-01', validTo: '2026-12-31',
    },
    {
      id: 'Q005', subjectId: 'SUB02', examPeriodId: 'EP04', teacherId: 'T001',
      type: 'fill_blank',
      questionText: 'Complete the sentence: My mother is a _____. She works at a hospital.',
      questionImage: null,
      correctAnswer: 'doctor',
      options: [
        { text: 'doctor' },
        { text: 'teacher' },
        { text: 'student' },
        { text: 'nurse' },
      ],
      explanation: 'A doctor is a person who works at a hospital to treat patients.',
      hint: 'Think about who works at a hospital.',
      difficulty: 'easy', status: 'active', validFrom: '2026-01-01', validTo: '2026-12-31',
    },
    {
      id: 'Q006', subjectId: 'SUB02', examPeriodId: 'EP04', teacherId: 'T001',
      type: 'matching',
      questionText: 'Match the English words with their Vietnamese meanings:',
      questionImage: null,
      matchingPairs: [
        { left: 'Apple', right: 'Quả táo' },
        { left: 'Banana', right: 'Quả chuối' },
        { left: 'Orange', right: 'Quả cam' },
        { left: 'Grape', right: 'Quả nho' },
      ],
      explanation: 'Apple = Quả táo, Banana = Quả chuối, Orange = Quả cam, Grape = Quả nho',
      hint: 'Try to recall the fruits you learned in Unit 5.',
      difficulty: 'easy', status: 'active', validFrom: '2026-01-01', validTo: '2026-12-31',
    },
    // Science questions
    {
      id: 'Q007', subjectId: 'SUB03', examPeriodId: 'EP04', teacherId: 'T001',
      type: 'multiple_choice',
      questionText: 'Tế bào thực vật khác tế bào động vật ở điểm nào?',
      questionImage: null,
      options: [
        { text: 'Có thành tế bào và lục lạp', isCorrect: true },
        { text: 'Có nhân tế bào', isCorrect: false },
        { text: 'Có màng tế bào', isCorrect: false },
        { text: 'Có tế bào chất', isCorrect: false },
      ],
      explanation: 'Tế bào thực vật có thành tế bào (bằng xenlulozo), lục lạp (chứa diệp lục) và không bào lớn, đây là những thành phần mà tế bào động vật không có.',
      hint: 'Hãy nghĩ về thành phần giúp cây xanh quang hợp.',
      difficulty: 'medium', status: 'active', validFrom: '2026-01-01', validTo: '2026-12-31',
    },
    {
      id: 'Q008', subjectId: 'SUB03', examPeriodId: 'EP04', teacherId: 'T001',
      type: 'multiple_choice',
      questionText: 'Vật chất được cấu tạo từ các hạt rất nhỏ gọi là gì?',
      questionImage: null,
      options: [
        { text: 'Nguyên tử và phân tử', isCorrect: true },
        { text: 'Tế bào', isCorrect: false },
        { text: 'Vi khuẩn', isCorrect: false },
        { text: 'Hạt nhân', isCorrect: false },
      ],
      explanation: 'Mọi vật chất đều được cấu tạo từ các nguyên tử. Các nguyên tử có thể liên kết với nhau tạo thành phân tử.',
      hint: 'Đây là kiến thức cơ bản về cấu tạo vật chất trong chương đầu.',
      difficulty: 'easy', status: 'active', validFrom: '2026-01-01', validTo: '2026-12-31',
    },
    // History & Geography
    {
      id: 'Q009', subjectId: 'SUB04', examPeriodId: 'EP04', teacherId: 'T001',
      type: 'multiple_choice',
      questionText: 'Nhà nước Âu Lạc do ai thành lập?',
      questionImage: null,
      options: [
        { text: 'Thục Phán (An Dương Vương)', isCorrect: true },
        { text: 'Hùng Vương', isCorrect: false },
        { text: 'Triệu Đà', isCorrect: false },
        { text: 'Lý Bí', isCorrect: false },
      ],
      explanation: 'Năm 208 TCN, Thục Phán đánh bại Hùng Vương thứ 18, lập ra nhà nước Âu Lạc, tự xưng An Dương Vương, đóng đô ở Cổ Loa (Đông Anh, Hà Nội ngày nay).',
      hint: 'Đây là nhà nước tiếp theo sau nhà nước Văn Lang.',
      difficulty: 'medium', status: 'active', validFrom: '2026-01-01', validTo: '2026-12-31',
    },
    // GDCD
    {
      id: 'Q010', subjectId: 'SUB06', examPeriodId: 'EP04', teacherId: 'T001',
      type: 'multiple_choice',
      questionText: 'Tự lập là gì?',
      questionImage: null,
      options: [
        { text: 'Tự mình lo liệu, tạo dựng cuộc sống mà không dựa dẫm vào người khác', isCorrect: true },
        { text: 'Không bao giờ nhờ ai giúp đỡ', isCorrect: false },
        { text: 'Sống xa gia đình và bạn bè', isCorrect: false },
        { text: 'Chỉ làm những việc mình thích', isCorrect: false },
      ],
      explanation: 'Tự lập là tự mình lo liệu, tạo dựng cuộc sống. Người tự lập vẫn có thể nhờ sự giúp đỡ khi cần, nhưng không phụ thuộc hoàn toàn vào người khác.',
      hint: 'Tự lập khác với cô lập. Tự lập nghĩa là tự mình có thể lo được cho bản thân.',
      difficulty: 'easy', status: 'active', validFrom: '2026-01-01', validTo: '2026-12-31',
    },
  ],

  quizSettings: [
    { id: 'QS01', teacherId: 'T001', subjectId: 'SUB01', examPeriodId: 'EP04', classId: 'C6A1', minQuestions: 10 },
    { id: 'QS02', teacherId: 'T001', subjectId: 'SUB02', examPeriodId: 'EP04', classId: 'C6A1', minQuestions: 8 },
    { id: 'QS03', teacherId: 'T001', subjectId: 'SUB03', examPeriodId: 'EP04', classId: 'C6A1', minQuestions: 10 },
  ],

  results: [
    { id: 'R001', studentId: 'S001', studentName: 'Nguyễn Minh Bảo', subjectId: 'SUB01', subjectName: 'Toán', examPeriodId: 'EP04', classId: 'C6A1', date: '2026-04-15', startTime: '2026-04-15T08:00:00', endTime: '2026-04-15T08:25:00', durationSeconds: 1500, totalQuestions: 10, correctCount: 8, wrongCount: 2, score: 8.0, percentage: 80 },
    { id: 'R002', studentId: 'S001', studentName: 'Nguyễn Minh Bảo', subjectId: 'SUB02', subjectName: 'Tiếng Anh', examPeriodId: 'EP04', classId: 'C6A1', date: '2026-04-16', startTime: '2026-04-16T09:00:00', endTime: '2026-04-16T09:20:00', durationSeconds: 1200, totalQuestions: 8, correctCount: 6, wrongCount: 2, score: 7.5, percentage: 75 },
    { id: 'R003', studentId: 'S002', studentName: 'Trần Thị Mai', subjectId: 'SUB01', subjectName: 'Toán', examPeriodId: 'EP04', classId: 'C6A1', date: '2026-04-15', startTime: '2026-04-15T10:00:00', endTime: '2026-04-15T10:30:00', durationSeconds: 1800, totalQuestions: 10, correctCount: 9, wrongCount: 1, score: 9.0, percentage: 90 },
  ],
};
