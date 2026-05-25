const axios = require('axios');
const fs    = require('fs');
const path  = require('path');

module.exports = {
    command : ['play'],
    desc    : 'Cari & kirim audio lagu dari Spotify',
    usage   : '.play <judul lagu>',

    run: async ({ client, text, reply, message, chatId }) => {
        if (!text) return reply('❌ Contoh: `.play shape of you`');

        const loadingMsg = await reply('🔍 Mencari lagu...');

        let apiData;
        try {
            const res = await axios.get(
                `https://api.ikyyxd.my.id/search/spotifyplay?query=${encodeURIComponent(text)}`,
                { timeout: 20000 }
            );
            apiData = res.data;
        } catch (err) {
            return reply(`❌ Gagal menghubungi API.\nDetail: ${err.message}`);
        }

        // Cek response API
        if (!apiData.status || !apiData.result) {
            return reply('❌ Lagu tidak ditemukan! Coba lebih spesifik.\nContoh: `.play Shape of You Ed Sheeran`');
        }

        const s = apiData.result;

        // Format caption lengkap
        const caption = `
🎵 SPOTIFY PLAY

🎶 Title: ${s.title}
👤 Artist: ${s.artist}
💿 Album: ${s.album || '-'}
⏱  Duration: ${s.duration}
🔗 Spotify: ${s.url}
`.trim();

        const audioUrl = s.download;

        if (!audioUrl) {
            return reply(`❌ Link download tidak tersedia.\n\n${caption}`);
        }

        // Download audio ke temp file
        const tempPath = path.join(__dirname, `../temp_${Date.now()}.mp3`);

        try {
            const audioRes = await axios.get(audioUrl, {
                responseType: 'arraybuffer',
                timeout: 60000,
            });
            fs.writeFileSync(tempPath, audioRes.data);
        } catch (err) {
            return reply(`❌ Gagal mengunduh audio: ${err.message}`);
        }

        try {
            // Kirim audio dengan caption lengkap
            await client.sendFile(chatId, {
                file         : tempPath,
                caption      : caption,
                replyTo      : message.id,
                forceDocument: false, // false = kirim sebagai audio
                fileName     : `${s.title} - ${s.artist}.mp3`,
                mimetype     : 'audio/mpeg',
            });
        } catch (err) {
            // Jika sendFile gagal, coba kirim caption saja
            await reply(`❌ Gagal mengirim audio.\n\n${caption}`);
        } finally {
            if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
        }
        
        // Hapus pesan loading jika ada
        if (loadingMsg && loadingMsg.delete) {
            try {
                await loadingMsg.delete();
            } catch(e) {}
        }
    },
};