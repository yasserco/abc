const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;

// إعدادات المسارات
const booksDir = path.join(__dirname, 'assets', 'books');
const dataDir = path.join(__dirname, 'data');

// إنشاء مجلد الكتب إذا لم يكن موجوداً
if (!fs.existsSync(booksDir)) {
  fs.mkdirSync(booksDir, { recursive: true });
}

// السماح بالوصول للملفات الثابتة (Static Files)
app.use(cors());
app.use(express.static(__dirname));

// إعداد Multer لرفع الملفات
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, booksDir);
  },
  filename: function (req, file, cb) {
    // حل مشكلة ترميز الأحرف العربية عند الرفع
    try {
      const originalName = Buffer.from(file.originalname, 'latin1').toString('utf8');
      cb(null, originalName);
    } catch (e) {
      cb(null, file.originalname);
    }
  }
});
const upload = multer({ storage: storage });

// مسار API لجلب قائمة الملفات الموجودة في المجلد
app.get('/api/files', (req, res) => {
  fs.readdir(booksDir, (err, files) => {
    if (err) {
      return res.status(500).json({ error: 'تعذر قراءة المجلد' });
    }
    
    // فلترة الملفات المسموحة فقط وتجهيز بياناتها
    const allowedExtensions = ['.pdf', '.doc', '.docx', '.txt'];
    const fileList = files
      .filter(file => allowedExtensions.includes(path.extname(file).toLowerCase()))
      .map(file => {
        const ext = path.extname(file).toLowerCase();
        let type = 'وثيقة نصية';
        if (ext === '.pdf') type = 'كتاب إلكتروني PDF';
        if (ext === '.doc' || ext === '.docx') type = 'مستند Word';
        
        // استخراج البيانات من اسم الملف: العنوان - المؤلف - السنة - دار النشر
        const baseName = path.basename(file, ext);
        const parts = baseName.split(/\s*-\s*/);
        
        const title = parts[0] || baseName;
        const author = parts[1] || 'غير محدد';
        const year = parts[2] || 'غير محدد';
        const publisher = parts[3] || 'غير محدد';

        return {
          id: `DOC-${Date.now().toString().slice(-4)}-${Math.floor(Math.random() * 1000)}`,
          filename: file,
          title: title,
          author: author,
          year: year,
          publisher: publisher,
          url: `assets/books/${file}`,
          type: type,
          extension: ext,
          isFile: true
        };
      });
      
    res.json(fileList);
  });
});

// مسار API لرفع ملف جديد من لوحة التحكم
app.post('/api/upload', upload.single('document'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'لم يتم إرسال أي ملف.' });
  }
  res.json({ message: 'تم رفع الملف بنجاح!', file: req.file.originalname });
});

app.listen(PORT, () => {
  console.log(`\n===========================================`);
  console.log(`🚀 خادم مكتبة خادم العلم يعمل بنجاح`);
  console.log(`🌐 يمكنك تصفح الموقع على: http://localhost:${PORT}`);
  console.log(`📂 مسار الملفات التلقائي: ${booksDir}`);
  console.log(`===========================================\n`);
});
