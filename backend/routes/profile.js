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
    if (isConnected && mongoose.Types.ObjectId.isValid(req.params.id)) {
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

// Update profile with device DP, Bio, Location, Roll Number, etc.
router.put('/update', protect, async (req, res) => {
  try {
    const {
      profilePicture,
      bio,
      location,
      rollNumber,
      department,
      githubUrl,
      linkedinUrl,
      skills,
      education,
      experience,
      achievements
    } = req.body

    const isConnected = mongoose.connection.readyState === 1

    if (isConnected) {
      const updateData = {}
      if (profilePicture !== undefined) updateData.profilePicture = profilePicture
      if (bio !== undefined) updateData.bio = bio
      if (location !== undefined) updateData.location = location
      if (rollNumber !== undefined) updateData.rollNumber = rollNumber
      if (department !== undefined) updateData.department = department
      if (githubUrl !== undefined) updateData.githubUrl = githubUrl
      if (linkedinUrl !== undefined) updateData.linkedinUrl = linkedinUrl
      if (skills !== undefined) updateData.skills = skills
      if (education !== undefined) updateData.education = education
      if (experience !== undefined) updateData.experience = experience
      if (achievements !== undefined) updateData.achievements = achievements

      const user = await User.findByIdAndUpdate(
        req.userId,
        updateData,
        { new: true }
      ).select('-password')

      return res.json(user)
    } else {
      const user = memoryUsers.find(u => u._id === req.userId) || memoryUsers[0]
      if (profilePicture !== undefined) user.profilePicture = profilePicture
      if (bio !== undefined) user.bio = bio
      if (location !== undefined) user.location = location
      if (rollNumber !== undefined) user.rollNumber = rollNumber
      if (department !== undefined) user.department = department
      if (githubUrl !== undefined) user.githubUrl = githubUrl
      if (linkedinUrl !== undefined) user.linkedinUrl = linkedinUrl
      if (skills !== undefined) user.skills = skills
      if (education !== undefined) user.education = education
      if (experience !== undefined) user.experience = experience
      if (achievements !== undefined) user.achievements = achievements

      const { password, ...safeUser } = user
      return res.json(safeUser)
    }
  } catch (err) {
    console.error('Update profile error:', err)
    res.status(500).json({ message: 'Server error updating profile' })
  }
})

export default router
