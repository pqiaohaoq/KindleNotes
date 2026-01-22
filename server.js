const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

let cachedNotes = [];

app.use(express.static(__dirname));

app.get('/api/notes', (req, res) => {
    res.json(cachedNotes);
});

function loadNotes() {
    const clippingsFile = path.join(__dirname, 'Clippings.txt');

    if (!fs.existsSync(clippingsFile)) {
        console.error('Clippings.txt 文件不存在');
        cachedNotes = [];
        return;
    }

    try {
        const txt = fs.readFileSync(clippingsFile, 'utf-8');
        const books = parseMyClippings(txt);
        cachedNotes = books;
        console.log(`笔记已更新，共 ${books.length} 本书`);
    } catch (error) {
        console.error('加载笔记失败:', error);
    }
}

function watchClippingsFile() {
    const clippingsFile = path.join(__dirname, 'Clippings.txt');

    if (!fs.existsSync(clippingsFile)) {
        console.log('Clippings.txt 文件不存在，等待文件创建...');
        fs.watch(path.dirname(clippingsFile), (eventType, filename) => {
            if (filename === 'Clippings.txt' && eventType === 'rename') {
                console.log('检测到 Clippings.txt 文件创建');
                loadNotes();
                startWatching();
            }
        });
        return;
    }

    startWatching();
}

function startWatching() {
    const clippingsFile = path.join(__dirname, 'Clippings.txt');

    const watcher = fs.watch(clippingsFile, (eventType, filename) => {
        console.log('检测到 Clippings.txt 文件变化:', eventType);
        loadNotes();
    });

    watcher.on('error', (error) => {
        console.error('文件监听错误:', error);
    });

    console.log('正在监听 Clippings.txt 文件变化...');
}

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

app.listen(PORT, '0.0.0.0', () => {
    console.log(`服务运行在 http://0.0.0.0:${PORT}`);
    loadNotes();
    watchClippingsFile();
});