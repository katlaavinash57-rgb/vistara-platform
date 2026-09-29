import express from 'express'
import mongoose from 'mongoose'
import Connection from '../models/Connection.js'
import User from '../models/User.js'
import { protect } from '../middleware/auth.js'
import { memoryUsers } from './auth.js'

const router = express.Router()

const memoryConnections = [
  {
    _id: 'conn_1',
    sender: {
      _id: 'user_jeetaj_3',
      name: 'A. Jeetaj',
      email: 'jeetaj@kmec.edu',
      role: 'student'
    },
    receiver: 'user_avinash_1',
    status: 'pending',
    createdAt: new Date()
  }
]

// Send connection request
router.post('/send/:id', protect, async (req, res) => {
  try {
    const isConnected = mongoose.connection.readyState === 1
    if (isConnected) {
      const existing = await Connection.findOne({ sender: req.userId, receiver: req.params.id })
      if (existing) return res.status(400).json({ message: 'Request already exists' })
      const conn = await Connection.create({ sender: req.userId, receiver: req.params.id })
      return res.status(201).json(conn)
    } else {
      const newConn = {
        _id: 'conn_' + Date.now(),
        sender: { _id: req.userId, name: 'Student' },
        receiver: req.params.id,
        status: 'pending'
      }
      memoryConnections.push(newConn)
      return res.status(201).json(newConn)
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// Accept request
router.put('/accept/:id', protect, async (req, res) => {
  try {
    const isConnected = mongoose.connection.readyState === 1
    if (isConnected) {
      const conn = await Connection.findByIdAndUpdate(req.params.id, { status: 'accepted' }, { new: true })
      return res.json(conn)
    } else {
      const conn = memoryConnections.find(c => c._id === req.params.id)
      if (conn) conn.status = 'accepted'
      return res.json(conn || { status: 'accepted' })
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// Get pending
router.get('/pending', protect, async (req, res) => {
  try {
    const isConnected = mongoose.connection.readyState === 1
    if (isConnected) {
      const requests = await Connection.find({ receiver: req.userId, status: 'pending' })
        .populate('sender', 'name email profilePicture')
      return res.json(requests)
    } else {
      return res.json(memoryConnections.filter(c => c.status === 'pending'))
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// Discover
router.get('/discover', protect, async (req, res) => {
  try {
    const isConnected = mongoose.connection.readyState === 1
    if (isConnected) {
      const users = await User.find({ _id: { $ne: req.userId } }).select('-password')
      return res.json(users)
    } else {
      const samplePeople = [
        { _id: 'rec_1', name: 'Mrs. N. Malathi', email: 'malathi@kmec.edu', bio: 'Assistant Professor & Guide | KMEC CSE', skills: ['Machine Learning', 'Web Arch'] },
        { _id: 'rec_2', name: 'A. Jeetaj', email: 'jeetaj@kmec.edu', bio: 'Full-Stack Developer | Express & API Expert', skills: ['Node.js', 'Express', 'JWT'] },
        { _id: 'rec_3', name: 'V. Anil', email: 'anil@kmec.edu', bio: 'Database Architect | MongoDB Specialist', skills: ['MongoDB', 'Mongoose', 'System Design'] },
        { _id: 'rec_4', name: 'Rohit Sharma', email: 'rohit@kmec.edu', bio: 'B.Tech CSE 2026 | Cloud Computing Enthusiast', skills: ['AWS', 'Docker'] }
      ]
      return res.json(samplePeople)
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

export default router
