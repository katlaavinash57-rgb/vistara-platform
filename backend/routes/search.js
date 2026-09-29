import express from 'express'
import mongoose from 'mongoose'
import User from '../models/User.js'
import Post from '../models/Post.js'
import Job from '../models/Job.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()

// Universal Search across Users, Posts, and Jobs
router.get('/', async (req, res) => {
  try {
    const q = req.query.q ? req.query.q.trim() : ''
    if (!q) {
      return res.json({ users: [], posts: [], jobs: [] })
    }

    const regex = new RegExp(q, 'i')
    const isConnected = mongoose.connection.readyState === 1

    if (isConnected) {
      const [users, posts, jobs] = await Promise.all([
        User.find({
          $or: [
            { name: regex },
            { email: regex },
            { skills: regex },
            { bio: regex }
          ]
        }).select('-password').limit(10),

        Post.find({ content: regex })
          .populate('author', 'name email profilePicture')
          .limit(10),

        Job.find({
          $or: [
            { title: regex },
            { company: regex },
            { skillsRequired: regex },
            { location: regex }
          ]
        }).limit(10)
      ])

      return res.json({ users, posts, jobs })
    } else {
      // Memory fallback search
      const sampleUsers = [
        { _id: 'u1', name: 'K. Sai Avinash', email: 'avinash@kmec.edu', role: 'admin', bio: 'Full-Stack Developer | Project Lead', skills: ['React.js', 'Node.js', 'Express.js', 'MongoDB'] },
        { _id: 'u2', name: 'A. Jeetaj', email: 'jeetaj@kmec.edu', role: 'student', bio: 'Backend Engineer | REST APIs', skills: ['Node.js', 'Express.js', 'JWT'] },
        { _id: 'u3', name: 'V. Anil', email: 'anil@kmec.edu', role: 'student', bio: 'Database Architect | MongoDB', skills: ['MongoDB', 'Mongoose', 'System Design'] },
        { _id: 'u4', name: 'Mrs. N. Malathi', email: 'malathi@kmec.edu', role: 'mentor', bio: 'Assistant Professor & Guide | KMEC CSE', skills: ['Machine Learning', 'Web Arch'] }
      ]

      const matchedUsers = sampleUsers.filter(u =>
        u.name.toLowerCase().includes(q.toLowerCase()) ||
        u.skills.some(s => s.toLowerCase().includes(q.toLowerCase())) ||
        u.bio.toLowerCase().includes(q.toLowerCase())
      )

      return res.json({ users: matchedUsers, posts: [], jobs: [] })
    }
  } catch (err) {
    console.error('Search error:', err)
    res.status(500).json({ message: 'Server search error' })
  }
})

export default router
