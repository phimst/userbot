/*  
 * Plugin: ping / tes
 * Cek apakah bot aktif & response time
 */

const { performance } = require('perf_hooks');

module.exports = {
    command : ['ping', 'tes'],
    desc    : 'Cek status bot & response time',
    usage   : '.ping',

    run: async ({ reply }) => {
        const start = performance.now();
        const sent  = await reply('🏓 Pong!');
        const ms    = (performance.now() - start).toFixed(1);
        // edit pesan hasil reply - GramJS
        await sent.edit(`🏓 Pong! \`${ms}ms\``).catch(() => {});
    },
};
