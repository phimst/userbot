const { setPrefix, getPrefix } = require('../utils/fungsion');

module.exports = {
    command : ['setprefix'],
    desc    : 'Ganti prefix bot (tersimpan permanen)',
    usage   : '.setprefix <karakter baru>',

    run: async ({ text, reply, prefix }) => {
        if (!text) {
            return reply(
                `❓ *Cara ganti prefix:*\n` +
                `\`${prefix}setprefix !\`\n\n` +
                `▸ Prefix saat ini: \`${prefix}\`\n` +
                `▸ Maksimal 3 karakter`
            );
        }

        const newPrefix = text.trim();

        if (newPrefix.length > 3) {
            return reply(`❌ Prefix terlalu panjang. Maksimal 3 karakter.\nContoh: \`.\` \`!\` \`/\` \`!!\``);
        }

        // Larang karakter yang bisa konflik
        const forbidden = [' ', '\n', '\t'];
        if (forbidden.some(c => newPrefix.includes(c))) {
            return reply(`❌ Prefix tidak boleh mengandung spasi atau newline.`);
        }

        const oldPrefix = getPrefix();
        const saved = setPrefix(newPrefix);

        if (!saved) {
            return reply(`❌ Gagal menyimpan prefix baru. Periksa permission file.`);
        }

        reply(
            `✅ Prefix berhasil diubah!\n\n` +
            `▸ Sebelumnya : \`${oldPrefix}\`\n` +
            `▸ Sekarang   : \`${newPrefix}\`\n\n` +
            `_Coba ketik \`${newPrefix}menu\` untuk tes_`
        );
    },
};
