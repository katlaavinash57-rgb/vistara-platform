import express from 'express'
import mongoose from 'mongoose'
import User from '../models/User.js'
import { protect } from '../middleware/auth.js'
import { memoryUsers } from './auth.js'

const router = express.Router()

// Get profile
router.get('/:id', protect, async (req, res) => {
  try {
    const isConnected = mongoose.connection.readyState === 1
    if (isConnected) {
      const user = await User.findById(req.params.id).select('-password')
      if (!user) return res.status(404).json({ message: 'User not found' })
      return res.json(user)
    } else {
      const user = memoryUsers.find(u => u._id === req.params.id) || memoryUsers[0]
      const { password, ...safeUser } = user
      return res.json(safeUser)
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// Update profile
router.put('/update', protect, async (req, res) => {
  try {
    const { bio, skills, education, experience } = req.body
    const isConnected = mongoose.connection.readyState === 1

    if (isConnected) {
      const user = await User.findByIdAndUpdate(
        req.userId,
        { bio, skills, education, experience },
        { new: true }
      ).select('-password')
      return res.json(user)
    } else {
      const user = memoryUsers.find(u => u._id === req.userId) || memoryUsers[0]
      if (bio !== undefined) user.bio = bio
      if (skills !== undefined) user.skills = skills
      if (education !== undefined) user.education = education
      if (experience !== undefined) user.experience = experience
      const { password, ...safeUser } = user
      return res.json(safeUser)
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

export default router
