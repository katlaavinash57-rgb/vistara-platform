import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { connectDB } from './backend/config/db.js'
import authRoutes from './backend/routes/auth.js'
import profileRoutes from './backend/routes/profile.js'
import postRoutes from './backend/routes/posts.js'
import connectionRoutes from './backend/routes/connections.js'
import jobRoutes from './backend/routes/jobs.js'
import searchRoutes from './backend/routes/search.js'

dotenv.config()

const app = express()

// Connect Database
connectDB()

// Middleware
app.use(cors())
app.use(express.json())
app.use('/uploads', express.static('backend/uploads'))

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/profile', profileRoutes)
app.use('/api/posts', postRoutes)
app.use('/api/connections', connectionRoutes)
app.use('/api/jobs', jobRoutes)
app.use('/api/search', searchRoutes)

// Health Check
app.get('/', (req, res) => {
  res.json({ message: 'VISTARA API is running!' })
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`✅ VISTARA Server running on port ${PORT}`)
})
