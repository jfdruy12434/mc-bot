// Minecraft 24/7 bot (Mineflayer)
// Features: auto-reconnect with backoff, anti-AFK, auto-respawn, optional auto-login, keep-alive web server.

const mineflayer = require('mineflayer')
const http = require('http')

// ---------- CONFIG (edit here or use environment variables) ----------
const config = {
  host: process.env.MC_HOST || 'smp1-MhBq.aternos.me', // server IP / domain
  port: parseInt(process.env.MC_PORT || '56537'),      // server port
  username: process.env.MC_USERNAME || 'Bot247',   // bot name (or Microsoft email if auth=microsoft)
  auth: process.env.MC_AUTH || 'offline',          // 'offline' (cracked servers) or 'microsoft'
  version: process.env.MC_VERSION || false,        // e.g. '1.20.4'; false = auto-detect
  password: process.env.MC_PASSWORD || '',         // for /register and /login plugins (AuthMe etc.)
  antiAfkIntervalMs: 20000,                        // how often to do an anti-AFK action
  reconnectDelayMs: 5000,                          // first reconnect delay
  maxReconnectDelayMs: 60000,                      // max delay between retries
  webPort: parseInt(process.env.PORT || '3000')    // tiny web server for uptime pingers (Replit/Render/etc.)
}
// ---------------------------------------------------------------------

let reconnectDelay = config.reconnectDelayMs
let afkTimer = null
let bot = null

function log(...args) {
  console.log(`[${new Date().toISOString()}]`, ...args)
}

function createBot() {
  log(`Connecting to ${config.host}:${config.port} as ${config.username}...`)

  bot = mineflayer.createBot({
    host: config.host,
    port: config.port,
    username: config.username,
    auth: config.auth,
    version: config.version || undefined,
    hideErrors: false
  })

  bot.once('spawn', () => {
    log('Spawned in the world.')
    reconnectDelay = config.reconnectDelayMs // reset backoff after a successful join

    // Auto register/login for servers with AuthMe-style plugins
    if (config.password) {
      setTimeout(() => {
        bot.chat(`/register ${config.password} ${config.password}`)
        bot.chat(`/login ${config.password}`)
      }, 2000)
    }

    startAntiAfk()
  })

  bot.on('death', () => log('Bot died, respawning...'))
  bot.on('respawn', () => log('Respawned.'))

  bot.on('health', () => {
    if (bot.food < 10) log(`Food is low: ${bot.food}`)
  })

  bot.on('chat', (user, message) => {
    if (user === bot.username) return
    log(`<${user}> ${message}`)
  })

  bot.on('kicked', (reason) => log('Kicked:', typeof reason === 'string' ? reason : JSON.stringify(reason)))
  bot.on('error', (err) => log('Error:', err.message))

  bot.on('end', (reason) => {
    log('Disconnected:', reason)
    stopAntiAfk()
    scheduleReconnect()
  })
}

function scheduleReconnect() {
  log(`Reconnecting in ${Math.round(reconnectDelay / 1000)}s...`)
  setTimeout(createBot, reconnectDelay)
  reconnectDelay = Math.min(reconnectDelay * 1.5, config.maxReconnectDelayMs)
}

// ---------- Anti-AFK ----------
const actions = [
  () => { bot.setControlState('jump', true); setTimeout(() => bot.setControlState('jump', false), 400) },
  () => { bot.setControlState('forward', true); setTimeout(() => bot.setControlState('forward', false), 800) },
  () => { bot.setControlState('back', true); setTimeout(() => bot.setControlState('back', false), 800) },
  () => { bot.setControlState('left', true); setTimeout(() => bot.setControlState('left', false), 600) },
  () => { bot.setControlState('right', true); setTimeout(() => bot.setControlState('right', false), 600) },
  () => bot.swingArm('right'),
  () => {
    const yaw = Math.random() * Math.PI * 2
    const pitch = (Math.random() - 0.5) * 0.8
    bot.look(yaw, pitch, false)
  },
  () => { bot.setControlState('sneak', true); setTimeout(() => bot.setControlState('sneak', false), 1000) }
]

function startAntiAfk() {
  stopAntiAfk()
  afkTimer = setInterval(() => {
    if (!bot || !bot.entity) return
    try {
      actions[Math.floor(Math.random() * actions.length)]()
    } catch (e) {
      log('Anti-AFK error:', e.message)
    }
  }, config.antiAfkIntervalMs)
}

function stopAntiAfk() {
  if (afkTimer) clearInterval(afkTimer)
  afkTimer = null
}

// ---------- Keep-alive web server (for hosts that need an open port / uptime pings) ----------
http
  .createServer((req, res) => {
    const online = bot && bot.entity ? 'online' : 'offline'
    res.writeHead(200, { 'Content-Type': 'text/plain' })
    res.end(`Bot is ${online}\n`)
  })
  .listen(config.webPort, () => log(`Status server on port ${config.webPort}`))

// ---------- Self-ping (keeps free hosts like Render awake) ----------
const selfUrl = process.env.RENDER_EXTERNAL_URL || process.env.SELF_URL
if (selfUrl) {
  setInterval(() => {
    fetch(selfUrl)
      .then(() => log('Self-ping OK'))
      .catch((e) => log('Self-ping failed:', e.message))
  }, 4 * 60 * 1000) // every 4 minutes
}

// ---------- Never crash ----------
process.on('uncaughtException', (err) => log('Uncaught exception:', err.message))
process.on('unhandledRejection', (err) => log('Unhandled rejection:', err && err.message ? err.message : err))

createBot()
