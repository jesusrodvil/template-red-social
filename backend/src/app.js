import cookieParser from 'cookie-parser'
import express from 'express'
import appConfig from './config/app.config.js'
import serverConfig from './config/server.config.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import routes from './routes/index.js'
import { loadSession } from './middleware/auth.js'

const app = express()

app.disable('x-powered-by')
if (serverConfig.isProduction) app.set('trust proxy', 1)

app.use(express.json({ limit: appConfig.bodyLimit }))
app.use(cookieParser())
app.use(loadSession)

app.use(appConfig.apiPrefix, routes)

app.use(notFoundHandler)
app.use(errorHandler)

export default app