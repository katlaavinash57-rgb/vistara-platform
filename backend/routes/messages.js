import express from 'express'
import mongoose from 'mongoose'
import Message from '../models/Message.js'
import User from '../models/User.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()

// Sample contacts for initial networking
const defaultContacts = [
  {
    _id: 'user_jeetaj_3',
    name: 'A. Jeetaj',
    email: 'jeetaj@kmec.edu',
    role: 'student',
    bio: 'Backend & REST API Developer',
    online: true,
    initialMessage: 'Hey Avinash! The backend routes and socket events are working properly.'
  },
  {
    _id: 'user_anil_2',
    name: 'V. Anil',
    email: 'anil@kmec.edu',
    role: 'student',
    bio: 'Database Architect | MongoDB Specialist',
    online: true,
    initialMessage: 'Atlas cluster is unpaused and connected. Data models look clean!'
  },
  {
    _id: 'user_malathi_guide',
    name: 'Mrs. N. Malathi',
    email: 'malathi@kmec.edu',
    role: 'mentor',
    bio: 'Assistant Professor & Major Project Guide',
    online: false,
    initialMessage: 'Please prepare the live demo and architecture slides for the review.'
  }
]

// In-memory messages store fallback
let memoryMessages = [
  {
    _id: 'msg_1',
    sender: 'user_jeetaj_3',
    recipient: 'user_avinash_1',
    text: 'Hey Avinash! The backend routes and socket events are working properly.',
    createdAt: new Date(Date.now() - 3600000 * 2)
  },
  {
    _id: 'msg_2',
    sender: 'user_avinash_1',
    recipient: 'user_jeetaj_3',
    text: 'Awesome! I just completed the 3-column Hybrid UI and real PDF resume generator.',
    createdAt: new Date(Date.now() - 3600000)
  },
  {
    _id: 'msg_3',
    sender: 'user_anil_2',
    recipient: 'user_avinash_1',
    text: 'Atlas cluster is unpaused and connected. Data models look clean!',
    createdAt: new Date(Date.now() - 1800000)
  }
]

// GET all active conversations
router.get('/conversations', protect, async (req, res) => {
  try {
    const isConnected = mongoose.connection.readyState === 1
    if (isConnected) {
      // Find all users except current user
      const users = await User.find({ _id: { $ne: req.userId } }).select('-password')

      // Merge with default contacts if database has fewer users
      let combined = [...users.map(u => ({
        _id: u._id.toString(),
        name: u.name,
        email: u.email,
        role: u.role,
        bio: u.bio || 'KMEC Student',
        online: true
      }))]

      defaultContacts.forEach(dc => {
        if (!combined.some(u => u.name === dc.name || u.email === dc.email)) {
          combined.push(dc)
        }
      })

      return res.json(combined)
    } else {
      return res.json(defaultContacts)
    }
  } catch (err) {
    console.error('Fetch conversations error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

// GET messages between logged-in user and recipient
router.get('/:userId', protect, async (req, res) => {
  try {
    const otherId = req.params.userId
    const myId = req.userId
    const isConnected = mongoose.connection.readyState === 1

    if (isConnected && mongoose.Types.ObjectId.isValid(otherId)) {
      const messages = await Message.find({
        $or: [
          { sender: myId, recipient: otherId },
          { sender: otherId, recipient: myId }
        ]
      }).sort({ createdAt: 1 })

      return res.json(messages)
    } else {
      // Memory fallback
      const filtered = memoryMessages.filter(
        m =>
          (m.sender === myId && m.recipient === otherId) ||
          (m.sender === otherId && m.recipient === myId) ||
          (m.recipient === 'user_avinash_1' && m.sender === otherId)
      )
      return res.json(filtered)
    }
  } catch (err) {
    console.error('Fetch messages error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

// POST send message
router.post('/send', protect, async (req, res) => {
  try {
    const { recipientId, text } = req.body
    if (!recipientId || !text || !text.trim()) {
      return res.status(400).json({ message: 'Recipient and message text required' })
    }

    const isConnected = mongoose.connection.readyState === 1

    if (isConnected && mongoose.Types.ObjectId.isValid(recipientId)) {
      const msg = await Message.create({
        sender: req.userId,
        recipient: recipientId,
        text: text.trim()
      })
      return res.status(201).json(msg)
    } else {
      const newMsg = {
        _id: 'msg_' + Date.now(),
        sender: req.userId || 'user_avinash_1',
        recipient: recipientId,
        text: text.trim(),
        createdAt: new Date()
      }
      memoryMessages.push(newMsg)
      return res.status(201).json(newMsg)
    }
  } catch (err) {
    console.error('Send message error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

export default router
