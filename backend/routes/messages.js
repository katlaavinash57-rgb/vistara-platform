import express from 'express'
import mongoose from 'mongoose'
import Message from '../models/Message.js'
import User from '../models/User.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()

// In-memory messages store fallback if MongoDB offline
let memoryMessages = []

// GET all active real conversations (Only registered users in MongoDB Atlas)
router.get('/conversations', protect, async (req, res) => {
  try {
    const isConnected = mongoose.connection.readyState === 1
    if (isConnected) {
      // Find real registered users in MongoDB Atlas except the logged in user
      const users = await User.find({ _id: { $ne: req.userId } })
        .select('name email role profilePicture bio department isKycVerified')
        .sort({ updatedAt: -1 })

      return res.json(users)
    } else {
      return res.json([])
    }
  } catch (err) {
    console.error('Fetch conversations error:', err)
    res.status(500).json({ message: 'Server error fetching conversations' })
  }
})

// GET messages between logged-in user and recipient
router.get('/:userId', protect, async (req, res) => {
  try {
    const { userId } = req.params
    const myId = req.userId

    const isConnected = mongoose.connection.readyState === 1
    if (isConnected) {
      const messages = await Message.find({
        $or: [
          { sender: myId, recipient: userId },
          { sender: userId, recipient: myId }
        ]
      })
      .sort({ createdAt: 1 })
      .populate('sender', 'name profilePicture')
      .populate('recipient', 'name profilePicture')

      return res.json(messages)
    } else {
      const filtered = memoryMessages.filter(
        (m) =>
          (m.sender === myId && m.recipient === userId) ||
          (m.sender === userId && m.recipient === myId)
      )
      return res.json(filtered)
    }
  } catch (err) {
    console.error('Fetch messages error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

// POST send direct message
router.post('/send', protect, async (req, res) => {
  try {
    const { recipientId, text } = req.body
    if (!recipientId || !text) {
      return res.status(400).json({ message: 'Recipient and text are required' })
    }

    const isConnected = mongoose.connection.readyState === 1
    if (isConnected) {
      const newMsg = await Message.create({
        sender: req.userId,
        recipient: recipientId,
        text
      })
      await newMsg.populate('sender', 'name profilePicture')
      await newMsg.populate('recipient', 'name profilePicture')
      return res.status(201).json(newMsg)
    } else {
      const memoryMsg = {
        _id: 'msg_' + Date.now(),
        sender: req.userId,
        recipient: recipientId,
        text,
        createdAt: new Date()
      }
      memoryMessages.push(memoryMsg)
      return res.status(201).json(memoryMsg)
    }
  } catch (err) {
    console.error('Send message error:', err)
    res.status(500).json({ message: 'Server error sending message' })
  }
})

export default router
