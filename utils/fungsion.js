const fs = require('fs');
const path = require('path');

const PREFIX_FILE = path.join(__dirname, '../prefix.json');

// ── Format bytes ke satuan yang readable ──────────────────────────
async function formatSize(bytes) {
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return (bytes / Math.pow(1024, i)).toFixed(2) + ' ' + sizes[i];
}

// ── Baca prefix dari prefix.json, default "." ─────────────────────
function getPrefix() {
    try {
        if (fs.existsSync(PREFIX_FILE)) {
            const data = JSON.parse(fs.readFileSync(PREFIX_FILE, 'utf8'));
            return data.prefix || '.';
        }
    } catch (err) {
        console.error('⚠️  Gagal baca prefix.json:', err.message);
    }
    return '.';
}

// ── Simpan prefix baru ke prefix.json ────────────────────────────
function setPrefix(newPrefix) {
    try {
        fs.writeFileSync(
            PREFIX_FILE,
            JSON.stringify({ prefix: newPrefix }, null, 2),
            'utf8'
        );
        return true;
    } catch (err) {
        console.error('⚠️  Gagal simpan prefix.json:', err.message);
        return false;
    }
}

module.exports = { formatSize, getPrefix, setPrefix };
