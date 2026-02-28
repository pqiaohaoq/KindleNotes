const fs = require('fs');
const path = require('path');

function parseMyClippings(txt) {
    const entries = txt.split('==========');
    const books = {};

    entries.forEach(entry => {
        const lines = entry.trim().split('\n');
        if (lines.length < 2) return;

        const headerLine = lines[0].replace(/\r$/, '');
        const metaLine = lines[1].replace(/\r$/, '');
        const content = lines.slice(2).join('\n').trim().replace(/\r$/, '');

        const parsed = parseBookTitle(headerLine);
        if (!parsed) return;

        const { bookTitle, author } = parsed;

        const typeMatch = metaLine.match(/-.*(标注|高亮|笔记)/);
        if (!typeMatch) return;

        const locationMatch = metaLine.match(/位置\s*#?(\d+-?\d*)/);
        const dateMatch = metaLine.match(/添加于\s*(.+)/);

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
            date: date
        });
    });

    return Object.values(books);
}

function parseBookTitle(headerLine) {
    const parenMatches = headerLine.match(/\([^)]+\)/g);
    if (!parenMatches || parenMatches.length === 0) return null;

    if (parenMatches.length === 1) {
        const titleMatch = headerLine.match(/^(.+?)\s*\((.+?)\)$/);
        if (!titleMatch) return null;
        return {
            bookTitle: titleMatch[1].trim(),
            author: titleMatch[2].trim()
        };
    } else {
        const firstParenIndex = headerLine.indexOf('(');
        const bookTitle = headerLine.substring(0, firstParenIndex).trim();
        const author = parenMatches[parenMatches.length - 1].slice(1, -1).trim();
        return { bookTitle, author };
    }
}

function build() {
    const clippingsFile = path.join(__dirname, 'Clippings.txt');
    const outputFile = path.join(__dirname, 'notes.json');

    if (!fs.existsSync(clippingsFile)) {
        console.log('Clippings.txt 文件不存在，创建空的 notes.json');
        fs.writeFileSync(outputFile, '[]', 'utf-8');
        return;
    }

    try {
        const txt = fs.readFileSync(clippingsFile, 'utf-8');
        const books = parseMyClippings(txt);
        fs.writeFileSync(outputFile, JSON.stringify(books, null, 2), 'utf-8');
        console.log(`构建完成，共 ${books.length} 本书，${books.reduce((sum, b) => sum + b.notes.length, 0)} 条笔记`);
    } catch (error) {
        console.error('构建失败:', error);
        process.exit(1);
    }
}

build();
