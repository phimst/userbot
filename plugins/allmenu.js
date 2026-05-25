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
    command : ['allmenu', 'help'],
    desc    : 'Tampilkan semua fitur & command',
    usage   : '.allmenu',

    run: async ({ client, reply, prefix }) => {
        const commands = client._commands || {};

        const seen    = new Set();
        const plugins = [];
        for (const [cmd, plugin] of Object.entries(commands)) {
            if (!seen.has(plugin)) {
                seen.add(plugin);
                plugins.push({ plugin, mainCmd: cmd });
            }
        }

        const totalMem = os.totalmem();
        const freeMem  = os.freemem();
        const usedMem  = totalMem - freeMem;
        const usedFmt  = await formatSize(usedMem);
        const totalFmt = await formatSize(totalMem);
        const runtime  = formatRuntime(performance.now() - botStartTime);

        let menu = '';
        menu += `╔═══════════════════════╗\n`;
        menu += `║     USERBOT MENU    ║\n`;
        menu += `╚═══════════════════════╝\n\n`;
        menu += ` Status\n`;
        menu += `▸ Runtime : ${runtime}\n`;
        menu += `▸ RAM     : ${usedFmt} / ${totalFmt}\n`;
        menu += `▸ Prefix  : \`${prefix}\`\n`;
        menu += `▸ Total   : ${Object.keys(commands).length} command\n\n`;
        menu += `━━━━━━━━━━━━━━━━━━━━━━━\n`;
        menu += ` all features\n`;
        menu += `━━━━━━━━━━━━━━━━━━━━━━━\n\n`;

        plugins.forEach(({ plugin, mainCmd }, i) => {
            const allCmds = plugin.command || [mainCmd];
            const desc    = plugin.desc  || 'Tidak ada deskripsi';
            const usage   = plugin.usage || `${prefix}${mainCmd}`;
            const aliases = allCmds
                .filter(c => c !== mainCmd)
                .map(c => `\`${prefix}${c}\``)
                .join(', ');

            menu += `${i + 1}. *${prefix}${mainCmd}*`;
            if (aliases) menu += ` _(alias: ${aliases})_`;
            menu += `\n   📌 ${desc}\n   📝 ${usage}\n\n`;
        });

        menu += `━━━━━━━━━━━━━━━━━━━━━━━\n`;
        menu += `_Hanya bisa digunakan oleh owner_`;

        await reply(menu);
    },
};
