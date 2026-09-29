import mongoose from 'mongoose'

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  location: { type: String, required: true },
  type: { type: String, enum: ['Full-time', 'Internship', 'Remote', 'Contract'], default: 'Full-time' },
  salary: { type: String, default: 'Competitive' },
  skillsRequired: [{ type: String }],
  description: { type: String, required: true },
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  verifiedEmployer: { type: Boolean, default: true },
  applicants: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    appliedAt: { type: Date, default: Date.now },
    status: { type: String, enum: ['Submitted', 'Under Review', 'Shortlisted', 'Interview Scheduled'], default: 'Submitted' }
  }],
}, { timestamps: true })

export default mongoose.model('Job', jobSchema)
