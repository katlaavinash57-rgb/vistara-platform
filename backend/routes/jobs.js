import express from 'express'
import mongoose from 'mongoose'
import Job from '../models/Job.js'
import User from '../models/User.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()

// Initial campus opportunities for KMEC students
const initialJobs = [
  {
    title: 'Junior Full-Stack Engineer (MERN)',
    company: 'TechCorp Solutions',
    location: 'Hyderabad (Hitec City)',
    type: 'Full-time',
    salary: '₹6.5 - 9.0 LPA',
    skillsRequired: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'REST APIs'],
    description: 'Looking for enthusiastic 2026 B.Tech graduates proficient in React and Node.js microservices. Opportunity to build high-scale enterprise platforms.',
    verifiedEmployer: true,
  },
  {
    title: 'Frontend React Developer Intern',
    company: 'Vistara Cloud Labs',
    location: 'Remote / Hyderabad',
    type: 'Internship',
    salary: '₹25,000 / month',
    skillsRequired: ['React.js', 'Tailwind CSS', 'JavaScript', 'Git'],
    description: '3-month paid internship with PPO opportunity. Work directly with senior architects building modern responsive user interfaces with Tailwind CSS and Vite.',
    verifiedEmployer: true,
  },
  {
    title: 'Backend Node.js & Database Associate',
    company: 'Nexus FinTech Systems',
    location: 'Hyderabad (Madhapur)',
    type: 'Full-time',
    salary: '₹8.0 - 11.5 LPA',
    skillsRequired: ['Node.js', 'Express.js', 'MongoDB', 'JWT', 'System Design'],
    description: 'Develop secure payment gateways and data aggregation microservices. Strong foundation in MongoDB query optimization and REST API design required.',
    verifiedEmployer: true,
  },
  {
    title: 'Associate Cloud & DevOps Engineer',
    company: 'KMEC Alumni Ventures',
    location: 'Remote',
    type: 'Full-time',
    salary: '₹7.0 - 10.0 LPA',
    skillsRequired: ['Git', 'Linux', 'Docker', 'AWS', 'MongoDB'],
    description: 'Opportunity created by KMEC CSE alumni network for immediate 2026 pass-outs. Hands-on CI/CD pipeline automation and cloud database management.',
    verifiedEmployer: true,
  }
]

// Seed initial jobs if collection is empty
const seedJobsIfEmpty = async () => {
  try {
    if (mongoose.connection.readyState === 1) {
      const count = await Job.countDocuments()
      if (count === 0) {
        await Job.insertMany(initialJobs)
        console.log('✅ Seeded initial campus placement jobs in MongoDB Atlas')
      }
    }
  } catch (e) {
    console.warn('Job seeding check:', e.message)
  }
}

// Memory fallback store
let memoryJobs = [...initialJobs.map((j, i) => ({ ...j, _id: 'job_' + (i + 1), applicants: [] }))]

// GET all jobs
router.get('/', async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      await seedJobsIfEmpty()
      const jobs = await Job.find().sort({ createdAt: -1 })
      return res.json(jobs)
    } else {
      return res.json(memoryJobs)
    }
  } catch (err) {
    console.error('Fetch jobs error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

// POST create job
router.post('/create', protect, async (req, res) => {
  try {
    const { title, company, location, type, salary, skillsRequired, description } = req.body
    if (!title || !company || !description) {
      return res.status(400).json({ message: 'Title, company, and description are required' })
    }

    if (mongoose.connection.readyState === 1) {
      const currentUser = await User.findById(req.userId)
      if (currentUser && !currentUser.isKycVerified) {
        return res.status(403).json({
          message: 'Government Identity Verification (Aadhaar or PAN Card) is required to post jobs on VISTARA.',
          needsKyc: true
        })
      }
    }

    const skills = Array.isArray(skillsRequired)
      ? skillsRequired
      : (skillsRequired ? skillsRequired.split(',').map(s => s.trim()) : [])

    if (mongoose.connection.readyState === 1) {
      const job = await Job.create({
        title,
        company,
        location: location || 'Hyderabad',
        type: type || 'Full-time',
        salary: salary || 'Competitive',
        skillsRequired: skills,
        description,
        postedBy: req.userId,
        verifiedEmployer: true
      })
      return res.status(201).json(job)
    } else {
      const newJob = {
        _id: 'job_' + Date.now(),
        title,
        company,
        location: location || 'Hyderabad',
        type: type || 'Full-time',
        salary: salary || 'Competitive',
        skillsRequired: skills,
        description,
        postedBy: req.userId,
        verifiedEmployer: true,
        applicants: []
      }
      memoryJobs.unshift(newJob)
      return res.status(201).json(newJob)
    }
  } catch (err) {
    console.error('Create job error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

// POST apply for job (1-click apply)
router.post('/:id/apply', protect, async (req, res) => {
  try {
    const jobId = req.params.id

    if (mongoose.connection.readyState === 1) {
      const job = await Job.findById(jobId)
      if (!job) return res.status(404).json({ message: 'Job not found' })

      const alreadyApplied = job.applicants.some(a => a.user && a.user.toString() === req.userId)
      if (alreadyApplied) {
        return res.status(400).json({ message: 'You have already applied for this role' })
      }

      job.applicants.push({
        user: req.userId,
        appliedAt: new Date(),
        status: 'Submitted'
      })
      await job.save()
      return res.json({ message: 'Application submitted successfully!', status: 'Submitted' })
    } else {
      const job = memoryJobs.find(j => j._id === jobId)
      if (!job) return res.status(404).json({ message: 'Job not found' })

      if (!job.applicants) job.applicants = []
      const alreadyApplied = job.applicants.some(a => a.user === req.userId)
      if (alreadyApplied) {
        return res.status(400).json({ message: 'You have already applied for this role' })
      }

      job.applicants.push({
        user: req.userId,
        appliedAt: new Date(),
        status: 'Submitted'
      })
      return res.json({ message: 'Application submitted successfully!', status: 'Submitted' })
    }
  } catch (err) {
    console.error('Apply job error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

// GET my applications
router.get('/my-applications', protect, async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const jobs = await Job.find({ 'applicants.user': req.userId })
      const applications = jobs.map(j => {
        const app = j.applicants.find(a => a.user && a.user.toString() === req.userId)
        return {
          jobId: j._id,
          title: j.title,
          company: j.company,
          location: j.location,
          salary: j.salary,
          appliedAt: app?.appliedAt,
          status: app?.status || 'Submitted'
        }
      })
      return res.json(applications)
    } else {
      const userApps = memoryJobs
        .filter(j => j.applicants && j.applicants.some(a => a.user === req.userId))
        .map(j => {
          const app = j.applicants.find(a => a.user === req.userId)
          return {
            jobId: j._id,
            title: j.title,
            company: j.company,
            location: j.location,
            salary: j.salary,
            appliedAt: app?.appliedAt || new Date(),
            status: app?.status || 'Submitted'
          }
        })
      return res.json(userApps)
    }
  } catch (err) {
    console.error('My applications error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

export default router
