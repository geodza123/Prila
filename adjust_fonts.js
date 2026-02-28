const fs = require('fs');
const path = require('path');

const DIRS = ['app', 'components'];

function processDirectory(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            processDirectory(fullPath);
        } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
            processFile(fullPath);
        }
    }
}

function processFile(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');
    let changed = false;

    // Catch fontSize: 14, "fontSize": 14, fontSize: '14'
    const newContent = content.replace(/fontSize\s*[:]\s*['"]?(\d+)['"]?/g, (match, sizeStr) => {
        const size = parseInt(sizeStr, 10);

        // Do not touch very large "font" sizes used for icons or specific placeholders
        if (size >= 40) return match;

        let newSize;
        if (size <= 14) {
            newSize = 13; // Small
        } else if (size <= 18) {
            newSize = 16; // Medium
        } else {
            newSize = 22; // Large
        }

        if (size !== newSize) {
            changed = true;
            // return exactly what matched but with new size
            if (match.includes('"')) return `fontSize: "${newSize}"`;
            if (match.includes("'")) return `fontSize: '${newSize}'`;
            return `fontSize: ${newSize}`;
        }
        return match;
    });

    if (changed) {
        fs.writeFileSync(filePath, newContent, 'utf8');
        console.log(`Updated ${filePath}`);
    }
}

DIRS.forEach(dir => processDirectory(path.join(__dirname, dir)));
console.log('Done!');
