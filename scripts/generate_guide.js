const fs = require('fs');
const md = fs.readFileSync('Docs/HUONG_DAN_GIAO_VIEN.md', 'utf8');
const escapedMd = md
  .replace(/\\/g, '\\\\')
  .replace(/`/g, '\\`')
  .replace(/\$/g, '\\$');
const jsContent = `window.TEACHER_GUIDE_CONTENT = \`${escapedMd}\`;`;
fs.writeFileSync('js/guideContent.js', jsContent);
console.log('Generated guideContent.js');
