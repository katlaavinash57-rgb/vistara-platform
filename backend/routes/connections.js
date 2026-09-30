import express from 'express'
import mongoose from 'mongoose'
import Connection from '../models/Connection.js'
import User from '../models/User.js'
import { protect } from '../middleware/auth.js'
import { memoryUsers } from './auth.js'

const router = express.Router()

// In-memory fallback connection store (empty by default for real user data)
const memoryConnections = []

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
      return res.json(memoryConnections.filter(c => c.receiver === req.userId && c.status === 'pending'))
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// Get user's accepted connections & count
router.get('/my-connections', protect, async (req, res) => {
  try {
    const isConnected = mongoose.connection.readyState === 1
    if (isConnected) {
      const conns = await Connection.find({
        $or: [{ sender: req.userId }, { receiver: req.userId }],
        status: 'accepted'
      }).populate('sender receiver', 'name email profilePicture role department')
      return res.json(conns)
    } else {
      const conns = memoryConnections.filter(
        c => (c.sender?._id === req.userId || c.receiver === req.userId) && c.status === 'accepted'
      )
      return res.json(conns)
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
      return res.json([])
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

export default router
