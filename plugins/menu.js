const os = require('os');
const { formatSize, getPrefix } = require('../utils/fungsion');
const { performance } = require('perf_hooks');

const botStartTime = performance.now();

function formatRuntime(ms) {
    const s = Math.floor(ms / 1000) % 60;
    const m = Math.floor(ms / (1000 * 60)) % 60;
    const h = Math.floor(ms / (1000 * 60 * 60)) % 24;
    const d = Math.floor(ms / (1000 * 60 * 60 * 24));
    return `${d}d ${h}h ${m}m ${s}s`;
}

module.exports = {
    command : ['menu'],
    desc    : 'Info bot, akun, dan sistem',
    usage   : '.menu',

    run: async ({ client, message, chatId, reply, prefix }) => {
        const totalMem = os.totalmem();
        const freeMem  = os.freemem();
        const usedMem  = totalMem - freeMem;
        const usedFmt  = await formatSize(usedMem);
        const totalFmt = await formatSize(totalMem);
        const runtime  = formatRuntime(performance.now() - botStartTime);

        let user, username, fullName;
        try {
            user     = await client.getMe();
            username = user.username ? `@${user.username}` : '—';
            fullName = user.firstName + (user.lastName ? ` ${user.lastName}` : '');
        } catch {
            username = '—';
            fullName = '—';
        }

        const caption =
            `╔═══════════════════════╗\n` +
            `║      USERBOT INFO    ║\n` +
            `╚═══════════════════════╝\n\n` +
            ` Akun\n` +
            `▸ Nama     : ${fullName}\n` +
            `▸ Username : ${username}\n\n` +
            ` *Sistem*\n` +
            `▸ Runtime  : ${runtime}\n` +
            `▸ RAM      : ${usedFmt} / ${totalFmt}\n` +
            `▸ Platform : ${os.platform()} (${os.arch()})\n` +
            `▸ Prefix   : \`${prefix}\`\n\n` +
            ` Ketik ${prefix}allmenu untuk semua fitur`;

        try {
            await client.sendFile(chatId, {
                file    : 'https://files.catbox.moe/n1yqe1.jpg',
                caption,
                replyTo : message.id,
            });
        } catch {
            // Fallback kalau gambar gagal
            await reply(caption);
        }
    },
};
