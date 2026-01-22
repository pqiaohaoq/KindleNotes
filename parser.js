const fs = require('fs');
const path = require('path');

function parseMyClippings(txt) {
    const entries = txt.split('==========');
    const books = {};

    entries.forEach(entry => {
        const lines = entry.trim().split('\n');
        if (lines.length < 3) return;

        const headerLine = lines[0];
        const metaLine = lines[1];
        const content = lines.slice(2).join('\n').trim();

        const titleMatch = headerLine.match(/^(.+?)\s*\((.+?)\)$/);
        if (!titleMatch) return;

        const bookTitle = titleMatch[1].trim();
        const author = titleMatch[2].trim();

        const typeMatch = metaLine.match(/- (你的高亮|你的笔记)/);
        const locationMatch = metaLine.match(/位置\s*(\d+-?\d*)/);
        const dateMatch = metaLine.match(/添加于\s*(.+)/);

        if (!typeMatch) return;

        const type = typeMatch[1];
        const location = locationMatch ? locationMatch[1] : '未知位置';
        const date = dateMatch ? dateMatch[1].trim() : '';

        if (!books[bookTitle]) {
            books[bookTitle] = {
                bookTitle,
                author,
                notes: []
            };
        }

        books[bookTitle].notes.push({
            highlight: content,
            location: location,
            date: date,
            type: type
        });
    });

    return Object.values(books);
}

function convertToJS(clippingsFile, outputFile) {
    const txt = fs.readFileSync(clippingsFile, 'utf-8');
    const books = parseMyClippings(txt);
    const jsContent = `const kindleNotes = ${JSON.stringify(books, null, 4)};`;
    fs.writeFileSync(outputFile, jsContent, 'utf-8');
    console.log(`转换完成，共 ${books.length} 本书，${books.reduce((sum, b) => sum + b.notes.length, 0)} 条笔记`);
}

const args = process.argv.slice(2);
if (args.length < 2) {
    console.log('用法: node parser.js <My Clippings.txt> <输出文件.js>');
    process.exit(1);
}

convertToJS(args[0], args[1]);