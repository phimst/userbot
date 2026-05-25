/*  
 * Plugin: broadcast
 * Kirim pesan ke semua grup & channel
 * feature logic developed by kyuurzy
 */

module.exports = {
    command : ['broadcast', 'bc'],
    desc    : 'Kirim pesan ke semua grup & channel',
    usage   : '.broadcast <pesan>',

    run: async ({ client, message, reply, text, prefix }) => {
        if (!text) {
            return reply(
                `❌ Pesan tidak boleh kosong.\n` +
                `Contoh: \`${prefix}broadcast Halo semua!\``
            );
        }

        await reply('📡 Memulai broadcast...');

        const dialogs  = await client.getDialogs();
        const groups   = dialogs.filter(d => d.isGroup);
        const channels = dialogs.filter(d => d.isChannel);
        const targets  = [...groups, ...channels];

        let success  = 0;
        let failed   = 0;
        const sentIds = new Set();

        for (const chat of targets) {
            if (sentIds.has(chat.id)) continue;
            try {
                await client.sendMessage(chat.id, { message: text });
                success++;
                sentIds.add(chat.id);
                // Delay kecil agar tidak terkena rate limit Telegram
                await new Promise(r => setTimeout(r, 500));
            } catch {
                failed++;
            }
        }

        const report =
            `✅ *Broadcast Selesai!*\n\n` +
            `📢 Grup    : ${groups.length}\n` +
            `📡 Channel : ${channels.length}\n` +
            `✅ Berhasil : ${success}\n` +
            `❌ Gagal    : ${failed}`;

        // Kirim laporan ke Saved Messages
        await client.sendMessage('me', { message: report });
        await reply('✅ Broadcast selesai! Laporan dikirim ke Saved Messages.');
    },
};
