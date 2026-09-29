import express from 'express'
import Connection from '../models/Connection.js'
import User from '../models/User.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()

// Send connection request
router.post('/send/:id', protect, async (req, res) => {
  try {
    const existing = await Connection.findOne({ sender: req.userId, receiver: req.params.id })
    if (existing) return res.status(400).json({ message: 'Request already sent' })
    const conn = await Connection.create({ sender: req.userId, receiver: req.params.id })
    res.status(201).json(conn)
  } catch {
    res.status(500).json({ message: 'Server error' })
  }
})

// Accept connection request
router.put('/accept/:id', protect, async (req, res) => {
  try {
    const conn = await Connection.findByIdAndUpdate(req.params.id, { status: 'accepted' }, { new: true })
    res.json(conn)
  } catch {
    res.status(500).json({ message: 'Server error' })
  }
})

// Get my pending requests
router.get('/pending', protect, async (req, res) => {
  try {
    const requests = await Connection.find({ receiver: req.userId, status: 'pending' })
      .populate('sender', 'name email profilePicture')
    res.json(requests)
  } catch {
    res.status(500).json({ message: 'Server error' })
  }
})

// Get all users (discover)
router.get('/discover', protect, async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.userId } }).select('-password')
    res.json(users)
  } catch {
    res.status(500).json({ message: 'Server error' })
  }
})

export default router
