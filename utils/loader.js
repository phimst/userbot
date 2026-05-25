const fs      = require('fs');
const path    = require('path');
const chalk   = require('chalk');
const { NewMessage } = require('telegram/events');
const { getPrefix }  = require('./fungsion');

module.exports = (client) => {
    const pluginsPath = path.join(__dirname, '../plugins');
    const pluginFiles = fs.readdirSync(pluginsPath).filter(f => f.endsWith('.js'));
    const commands    = {};

    // ── Load semua plugin ─────────────────────────────────────────
    pluginFiles.forEach(file => {
        try {
            const plugin = require(path.join(pluginsPath, file));

            if (!plugin.command || !Array.isArray(plugin.command)) {
                console.error(`❌ Plugin ${file} tidak punya property 'command'.`);
                return;
            }

            plugin.command.forEach(cmd => {
                commands[cmd.toLowerCase()] = plugin;
            });

            console.log(chalk.green(
                `✅ Loaded: ${file} [${plugin.command.map(c => getPrefix() + c).join(', ')}]`
            ));
        } catch (err) {
            console.error(`❌ Gagal load plugin ${file}:`, err.message);
        }
    });

    client._commands = commands;

    console.log(chalk.cyan(
        `\n🤖 Userbot aktif | Prefix: "${getPrefix()}" | ${Object.keys(commands).length} command\n`
    ));

    // ── Event Handler ──────────────────────────────────────────────
    client.addEventHandler(async (event) => {
        try {
            const message = event.message;
            if (!message) return;

            const rawText = message.message;
            if (!rawText || typeof rawText !== 'string') return;

            const prefix = getPrefix();
            if (!rawText.trim().startsWith(prefix)) return;

            const withoutPrefix = rawText.trim().slice(prefix.length).trim();
            if (!withoutPrefix) return;

            const parts   = withoutPrefix.split(/\s+/);
            const command = parts.shift().toLowerCase();
            const cmdText = parts.join(' ');

            // ── Log ke terminal ──
            console.log(chalk.bgRed.bold(' ▢ Command '));
            console.log(chalk.bgGreen.black(
                `   ⌬ Waktu   : ${new Date().toLocaleString()}\n` +
                `   ⌬ Command : ${prefix}${command}\n` +
                `   ⌬ Args    : ${cmdText || '-'}`
            ));
            console.log();

            // ── Ambil chatId yang benar ──────────────────────────
            // Bisa berupa BigInt, number, atau object — normalize dulu
            let chatId = message.peerId || message.chatId;
            
            // Kalau peerId adalah object (PeerUser/PeerChat/PeerChannel)
            if (chatId && typeof chatId === 'object') {
                chatId = chatId.userId || chatId.chatId || chatId.channelId || chatId;
            }

            // ── Reply function: pakai sendMessage langsung ───────
            // message.reply() tidak reliable untuk outgoing messages
            const reply = async (text) => {
                return await client.sendMessage(chatId, {
                    message : text,
                    replyTo : message.id,
                    parseMode: 'md',
                });
            };

            const handler = commands[command];

            if (!handler) {
                return await reply(
                    `❌ Command \`${prefix}${command}\` tidak dikenal.\n` +
                    `Ketik \`${prefix}allmenu\` untuk lihat semua perintah.`
                );
            }

            await handler.run({
                client,
                text   : cmdText,
                args   : cmdText ? cmdText.split(/\s+/) : [],
                prefix,
                reply,
                message,
                chatId,
            });

        } catch (err) {
            console.error('❌ Error handler:', err.message || err);
            console.error(err.stack || '');
        }

    }, new NewMessage({ outgoing: true }));
};
