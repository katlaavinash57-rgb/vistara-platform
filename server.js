import express from 'express'
import http from 'http'
import { Server } from 'socket.io'
import cors from 'cors'
import dotenv from 'dotenv'
import { connectDB } from './backend/config/db.js'
import authRoutes, { seedRealTeam } from './backend/routes/auth.js'
import profileRoutes from './backend/routes/profile.js'
import postRoutes from './backend/routes/posts.js'
import connectionRoutes from './backend/routes/connections.js'
import jobRoutes from './backend/routes/jobs.js'
import searchRoutes from './backend/routes/search.js'
import messageRoutes from './backend/routes/messages.js'

dotenv.config()

const app = express()
const server = http.createServer(app)

// Real-Time WebSockets with Socket.io
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
})

// Connect Database & Initialize Real Team Accounts
connectDB().then(() => {
  seedRealTeam()
})

// Middleware
app.use(cors())
app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ limit: '50mb', extended: true }))
app.use('/uploads', express.static('backend/uploads'))

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/profile', profileRoutes)
app.use('/api/posts', postRoutes)
app.use('/api/connections', connectionRoutes)
app.use('/api/jobs', jobRoutes)
app.use('/api/search', searchRoutes)
app.use('/api/messages', messageRoutes)

// Socket.io Real-time Handlers
io.on('connection', (socket) => {
  socket.on('join_user', (userId) => {
    socket.join(userId)
  })

  socket.on('send_direct_message', (data) => {
    if (data.recipientId) {
      io.to(data.recipientId).emit('receive_direct_message', data)
    }
  })
})

import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', uptime: process.uptime(), timestamp: new Date() })
})

// Serve static frontend build if present or in production
app.use(express.static(path.join(__dirname, 'dist')))

app.get('*', (req, res) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
    return res.status(404).json({ message: 'API route not found' })
  }
  res.sendFile(path.join(__dirname, 'dist', 'index.html'))
})

const PORT = process.env.PORT || 5000
server.listen(PORT, () => {
  console.log(`✅ VISTARA Real-Time Server running on port ${PORT}`)
})
