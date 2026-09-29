import express from 'express'
import User from '../models/User.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()

// Get profile by ID
router.get('/:id', protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password')
    if (!user) return res.status(404).json({ message: 'User not found' })
    res.json(user)
  } catch {
    res.status(500).json({ message: 'Server error' })
  }
})

// Update my profile
router.put('/update', protect, async (req, res) => {
  try {
    const { bio, skills, education, experience } = req.body
    const user = await User.findByIdAndUpdate(
      req.userId,
      { bio, skills, education, experience },
      { new: true }
    ).select('-password')
    res.json(user)
  } catch {
    res.status(500).json({ message: 'Server error' })
  }
})

export default router
