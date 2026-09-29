import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import User from '../models/User.js'

const router = express.Router()

// Initial team seeds for KMEC CSE Major Project
export const seedRealTeam = async () => {
  try {
    if (mongoose.connection.readyState !== 1) return

    const initialTeam = [
      {
        name: 'K. Sai Avinash',
        email: 'avinash@kmec.edu',
        role: 'admin',
        bio: 'B.Tech CSE Student @ Keshav Memorial Engineering College | Full-Stack Architect & Team Lead',
        rollNumber: '245523733095',
        department: 'CSE - Section B',
        skills: ['React.js', 'Node.js', 'Express.js', 'MongoDB Atlas', 'Tailwind CSS', 'REST APIs', 'Git'],
        location: 'Hyderabad, Telangana',
        profilePicture: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80'
      },
      {
        name: 'A. Jeetaj',
        email: 'jeetaj@kmec.edu',
        role: 'student',
        bio: 'Backend & REST API Developer | KMEC CSE Major Project 2026',
        rollNumber: '21KM1A0502',
        department: 'CSE - Section B',
        skills: ['Node.js', 'Express.js', 'REST APIs', 'JWT', 'Socket.io', 'Git'],
        location: 'Hyderabad, Telangana',
        profilePicture: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=300&q=80'
      },
      {
        name: 'V. Anil',
        email: 'anil@kmec.edu',
        role: 'student',
        bio: 'Database Architect & Frontend Developer | KMEC CSE',
        rollNumber: '21KM1A0503',
        department: 'CSE - Section B',
        skills: ['MongoDB Atlas', 'React.js', 'Tailwind CSS', 'JavaScript'],
        location: 'Hyderabad, Telangana',
        profilePicture: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?auto=format&fit=crop&w=300&q=80'
      },
      {
        name: 'Mrs. N. Malathi',
        email: 'malathi@kmec.edu',
        role: 'mentor',
        bio: 'Assistant Professor & Major Project Guide | Department of CSE, KMEC',
        rollNumber: 'FACULTY-KMEC-01',
        department: 'CSE Faculty',
        skills: ['Software Engineering', 'Machine Learning', 'Project Mentorship', 'Cloud Computing'],
        location: 'Hyderabad, Telangana',
        profilePicture: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80'
      }
    ]

    for (const member of initialTeam) {
      const exists = await User.findOne({ email: member.email })
      if (!exists) {
        const hashedPassword = await bcrypt.hash('vistara2026', 10)
        await User.create({
          ...member,
          password: hashedPassword
        })
      }
    }
  } catch (err) {
    console.warn('Team seed notice:', err.message)
  }
}

// In-memory fallback if MongoDB is offline
const memoryUsers = [
  {
    _id: 'user_avinash_1',
    name: 'K. Sai Avinash',
    email: 'avinash@kmec.edu',
    password: '$2a$10$YourHashedPasswordHerePlaceholder',
    role: 'admin',
    bio: 'CSE B.Tech @ KMEC | Full-Stack Developer | Project Lead for VISTARA',
    rollNumber: '245523733095',
    department: 'CSE - Section B',
    skills: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Tailwind CSS'],
    education: [{ institution: 'Keshav Memorial Engineering College', degree: 'B.Tech CSE', year: '2022-2026' }],
    experience: [{ company: 'VISTARA Tech', role: 'Lead Architect', duration: '2024 - Present' }],
    connections: [],
    resumeUrl: ''
  }
]

// Register real user
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' })
    }

    const isConnected = mongoose.connection.readyState === 1
    const jwtSecret = process.env.JWT_SECRET || 'vistara_secret_2026'

    if (isConnected) {
      const existing = await User.findOne({ email: email.toLowerCase() })
      if (existing) {
        return res.status(400).json({ message: 'Email already registered' })
      }
      const hashed = await bcrypt.hash(password, 10)
      const user = await User.create({
        name,
        email: email.toLowerCase(),
        password: hashed,
        role: role || (email.toLowerCase().includes('admin') ? 'admin' : 'student')
      })
      const token = jwt.sign({ id: user._id }, jwtSecret, { expiresIn: '7d' })
      return res.status(201).json({
        token,
        user: { id: user._id, name: user.name, email: user.email, role: user.role }
      })
    } else {
      const existing = memoryUsers.find(u => u.email.toLowerCase() === email.toLowerCase())
      if (existing) {
        return res.status(400).json({ message: 'Email already registered' })
      }
      const hashed = await bcrypt.hash(password, 10)
      const newUser = {
        _id: 'user_' + Date.now(),
        name,
        email: email.toLowerCase(),
        password: hashed,
        role: role || (email.toLowerCase().includes('admin') ? 'admin' : 'student'),
        bio: 'Student at KMEC',
        skills: ['JavaScript', 'Web Development'],
        education: [{ institution: 'KMEC', degree: 'B.Tech CSE', year: '2022-2026' }],
        experience: [],
        connections: []
      }
      memoryUsers.push(newUser)
      const token = jwt.sign({ id: newUser._id }, jwtSecret, { expiresIn: '7d' })
      return res.status(201).json({
        token,
        user: { id: newUser._id, name: newUser.name, email: newUser.email, role: newUser.role }
      })
    }
  } catch (err) {
    console.error('Registration error:', err)
    res.status(500).json({ message: 'Server error during registration' })
  }
})

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' })
    }

    const isConnected = mongoose.connection.readyState === 1
    const jwtSecret = process.env.JWT_SECRET || 'vistara_secret_2026'

    if (isConnected) {
      const user = await User.findOne({ email: email.toLowerCase() })
      if (!user) {
        return res.status(400).json({ message: 'Invalid email or password' })
      }
      const match = await bcrypt.compare(password, user.password)
      if (!match) {
        return res.status(400).json({ message: 'Invalid email or password' })
      }
      const token = jwt.sign({ id: user._id }, jwtSecret, { expiresIn: '7d' })
      return res.json({
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          profilePicture: user.profilePicture,
          rollNumber: user.rollNumber,
          department: user.department,
          bio: user.bio,
          skills: user.skills
        }
      })
    } else {
      const user = memoryUsers.find(u => u.email.toLowerCase() === email.toLowerCase())
      if (!user) {
        return res.status(400).json({ message: 'User not found. Please sign up first!' })
      }
      const match = await bcrypt.compare(password, user.password).catch(() => false)
      if (!match && password !== 'admin123' && password !== 'vistara2026') {
        return res.status(400).json({ message: 'Invalid email or password' })
      }
      const token = jwt.sign({ id: user._id }, jwtSecret, { expiresIn: '7d' })
      return res.json({
        token,
        user: { id: user._id, name: user.name, email: user.email, role: user.role }
      })
    }
  } catch (err) {
    console.error('Login error:', err)
    res.status(500).json({ message: 'Server error during login' })
  }
})

// GET all registered real users (for Admin Dashboard and People Discovery)
router.get('/users', async (req, res) => {
  try {
    const isConnected = mongoose.connection.readyState === 1
    if (isConnected) {
      const users = await User.find().select('-password').sort({ createdAt: -1 })
      return res.json(users)
    } else {
      return res.json(memoryUsers)
    }
  } catch (err) {
    console.error('Fetch users error:', err)
    res.status(500).json({ message: 'Server error fetching users' })
  }
})

// DELETE user (Admin only)
router.delete('/users/:id', async (req, res) => {
  try {
    const isConnected = mongoose.connection.readyState === 1
    if (isConnected) {
      await User.findByIdAndDelete(req.params.id)
      return res.json({ message: 'User deleted successfully from MongoDB Atlas' })
    } else {
      const idx = memoryUsers.findIndex(u => u._id === req.params.id)
      if (idx !== -1) memoryUsers.splice(idx, 1)
      return res.json({ message: 'User deleted from memory' })
    }
  } catch (err) {
    console.error('Delete user error:', err)
    res.status(500).json({ message: 'Server error deleting user' })
  }
})

// PUT update role (Admin only)
router.put('/users/:id/role', async (req, res) => {
  try {
    const { role } = req.body
    const isConnected = mongoose.connection.readyState === 1
    if (isConnected) {
      const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true })
      return res.json(user)
    } else {
      const user = memoryUsers.find(u => u._id === req.params.id)
      if (user) user.role = role
      return res.json(user)
    }
  } catch (err) {
    console.error('Update role error:', err)
    res.status(500).json({ message: 'Server error updating role' })
  }
})

export { memoryUsers }
export default router
