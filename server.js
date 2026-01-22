const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.static(__dirname));

app.get('/api/notes', (req, res) => {
    const clippingsFile = path.join(__dirname, 'Clippings.txt');

    if (!fs.existsSync(clippingsFile)) {
        return res.json({ error: 'Clippings.txt 文件不存在' });
    }

    const txt = fs.readFileSync(clippingsFile, 'utf-8');
    const books = parseMyClippings(txt);
    res.json(books);
});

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
        if (!typeMatch) return;

        const locationMatch = metaLine.match(/位置\s*(\d+-?\d*)/);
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

app.listen(PORT, '0.0.0.0', () => {
    console.log(`服务运行在 http://0.0.0.0:${PORT}`);
});