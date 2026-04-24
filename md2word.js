const fs = require('fs');
const path = require('path');
const { marked } = require('marked');
const htmlDocx = require('html-docx-js');

try {
  const mdContent = fs.readFileSync('Docs/HUONG_DAN_GIAO_VIEN.md', 'utf-8');
  let htmlContent = marked.parse(mdContent);
  
  // Convert images to base64
  htmlContent = htmlContent.replace(/<img[^>]+src="([^">]+)"/g, (match, src) => {
    try {
      if (src.startsWith('./')) {
        const imagePath = path.join(__dirname, 'Docs', src.substring(2));
        const ext = path.extname(imagePath).substring(1);
        const data = fs.readFileSync(imagePath).toString('base64');
        return match.replace(src, `data:image/${ext};base64,${data}`);
      }
    } catch(e) {
      console.warn("Could not inline image", src, e.message);
    }
    return match;
  });

  // Wrap with basic HTML structure to help formatting
  const fullHtml = `<!DOCTYPE html>
  <html>
  <head>
  <meta charset="utf-8">
  <title>Cẩm nang Giáo viên</title>
  <style>
    body { font-family: Arial, sans-serif; }
    h1, h2, h3 { color: #333; }
    img { max-width: 600px; height: auto; display: block; margin: 10px 0; border: 1px solid #ddd; }
    blockquote { border-left: 4px solid #ccc; padding-left: 10px; color: #666; }
  </style>
  </head>
  <body>
  ${htmlContent}
  </body>
  </html>`;

  const docx = htmlDocx.asBlob(fullHtml);
  
  async function save() {
    const buffer = Buffer.from(await docx.arrayBuffer());
    fs.writeFileSync('Docs/HUONG_DAN_GIAO_VIEN.docx', buffer);
    console.log('Conversion successful: Docs/HUONG_DAN_GIAO_VIEN.docx');
  }
  
  save();
} catch (e) {
  console.error('Error during conversion:', e);
}
