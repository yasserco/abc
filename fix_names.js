const fs = require('fs');
const path = require('path');

const booksDir = path.join(__dirname, 'assets', 'books');

fs.readdirSync(booksDir).forEach(file => {
  try {
    // Check if the filename contains weird ISO-8859-1 chars
    if (file.includes('Ø') || file.includes('Ù')) {
      const decodedName = Buffer.from(file, 'latin1').toString('utf8');
      const oldPath = path.join(booksDir, file);
      const newPath = path.join(booksDir, decodedName);
      fs.renameSync(oldPath, newPath);
      console.log(`Renamed: ${file} -> ${decodedName}`);
    }
  } catch (e) {
    console.error('Error renaming file:', file, e);
  }
});
console.log('Cleanup done.');
