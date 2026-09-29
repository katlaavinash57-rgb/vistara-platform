import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, enum: ['student', 'admin', 'mentor', 'recruiter'], default: 'student' },
  profilePicture: { type: String, default: '' },
  bio: { type: String, default: '' },
  location: { type: String, default: 'Hyderabad, Telangana' },
  rollNumber: { type: String, default: '' },
  department: { type: String, default: 'CSE' },
  githubUrl: { type: String, default: '' },
  linkedinUrl: { type: String, default: '' },
  skills: [String],
  education: [{
    institution: String,
    degree: String,
    year: String,
  }],
  experience: [{
    company: String,
    role: String,
    duration: String,
  }],
  achievements: [String],
  connections: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  resumeUrl: { type: String, default: '' },
  isKycVerified: { type: Boolean, default: false },
  kycType: { type: String, default: '' }, // 'Aadhaar' | 'PAN'
  kycIdMasked: { type: String, default: '' },
}, { timestamps: true })

export default mongoose.model('User', userSchema)
