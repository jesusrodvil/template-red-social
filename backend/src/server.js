import app from './app.js'
import serverConfig from './config/server.config.js'
import { pool } from './db/pool.js'

const server = app.listen(serverConfig.port, () => {
  console.log(`API escuchando en http://localhost:${serverConfig.port}`)
})

function shutdown(signal) {
  console.log(`${signal} recibido, cerrando…`)
  server.close(async () => {
    await pool.end()
    process.exit(0)
  })
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))