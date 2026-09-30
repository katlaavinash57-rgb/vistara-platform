import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import {
  FiEdit2,
  FiCheck,
  FiPlus,
  FiAward,
  FiBook,
  FiBriefcase,
  FiCode,
  FiCamera,
  FiMapPin,
  FiGithub,
  FiLinkedin,
  FiGlobe,
  FiEye,
  FiUsers,
  FiStar,
  FiX,
  FiExternalLink,
  FiCheckCircle,
  FiTrash2
} from 'react-icons/fi'

const TECHNICAL_SKILLS_DATA = [
  { name: 'React.js', category: 'Frontend', icon: '⚛️', color: 'from-cyan-500 to-blue-600' },
  { name: 'Node.js', category: 'Backend', icon: '🟢', color: 'from-emerald-500 to-green-600' },
  { name: 'Express.js', category: 'Backend', icon: '⚡', color: 'from-gray-500 to-gray-700' },
  { name: 'MongoDB Atlas', category: 'Database', icon: '🍃', color: 'from-emerald-600 to-green-700' },
  { name: 'Tailwind CSS', category: 'Frontend', icon: '🎨', color: 'from-sky-400 to-blue-500' },
  { name: 'REST APIs', category: 'Backend', icon: '⚙️', color: 'from-indigo-500 to-purple-600' },
  { name: 'Python', category: 'Backend', icon: '🐍', color: 'from-yellow-500 to-amber-600' },
  { name: 'Java', category: 'Backend', icon: '☕', color: 'from-orange-500 to-red-600' },
  { name: 'JavaScript', category: 'Frontend', icon: '🟨', color: 'from-yellow-400 to-amber-500' },
  { name: 'HTML5', category: 'Frontend', icon: '🌐', color: 'from-orange-500 to-red-500' },
  { name: 'CSS3', category: 'Frontend', icon: '🎯', color: 'from-blue-400 to-indigo-500' },
  { name: 'Git & GitHub', category: 'Tools', icon: '🐙', color: 'from-rose-500 to-red-600' },
  { name: 'MySQL', category: 'Database', icon: '🐬', color: 'from-blue-500 to-sky-600' },
  { name: 'Linux', category: 'Tools', icon: '🐧', color: 'from-amber-500 to-yellow-600' },
  { name: 'VS Code', category: 'Tools', icon: '💻', color: 'from-blue-600 to-indigo-600' },
  { name: 'Postman', category: 'Tools', icon: '🚀', color: 'from-orange-500 to-amber-600' },
  { name: 'Figma', category: 'Tools', icon: '🎨', color: 'from-purple-500 to-pink-600' },
  { name: 'Docker', category: 'Tools', icon: '🐳', color: 'from-sky-500 to-blue-600' },
]

export default function ProfilePage({ user }) {
  const [profile, setProfile] = useState(() => {
    return {
      name: user?.name || 'KMEC Student',
      email: user?.email || '',
      profilePicture: user?.profilePicture || '',
      coverImage: user?.coverImage || 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1200&q=80',
      rollNumber: user?.rollNumber || '',
      department: user?.department || 'CSE',
      institution: user?.institution || 'Keshav Memorial Engineering College',
      bio: user?.bio || '',
      location: user?.location || 'Hyderabad, Telangana',
      githubUrl: user?.githubUrl || '',
      linkedinUrl: user?.linkedinUrl || '',
      vistaraScore: user?.vistaraScore || 75,
      profileViews: user?.profileViews || 0,
      connectionsCount: user?.connections?.length || 0
    }
  })

  const [activeSkillCategory, setActiveSkillCategory] = useState('All')
  const [isEditingModal, setIsEditingModal] = useState(false)
  const [editForm, setEditForm] = useState({ ...profile })
  const [saving, setSaving] = useState(false)

  const dpInputRef = useRef(null)
  const coverInputRef = useRef(null)

  // Fetch live profile from backend on mount
  useEffect(() => {
    const fetchLiveProfile = async () => {
      try {
        const token = localStorage.getItem('token')
        const userId = user?.id || user?._id
        if (token && userId) {
          const res = await axios.get(`/api/profile/${userId}`, {
            headers: { Authorization: `Bearer ${token}` }
          })
          if (res.data) {
            setProfile(prev => ({ ...prev, ...res.data }))
            setEditForm(prev => ({ ...prev, ...res.data }))
          }
        }
      } catch (err) {
        console.warn('Profile fetch warning:', err.message)
      }
    }
    fetchLiveProfile()
  }, [user])

  // Handle Profile Picture (DP) Upload from Device
  const handleDeviceDPUpload = async (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 15 * 1024 * 1024) {
        alert('Image exceeds 15MB limit. Please select a smaller photo.')
        return
      }
      const reader = new FileReader()
      reader.onloadend = async () => {
        const base64Image = reader.result
        setProfile(prev => ({ ...prev, profilePicture: base64Image }))
        setEditForm(prev => ({ ...prev, profilePicture: base64Image }))

        try {
          const token = localStorage.getItem('token')
          await axios.put(
            '/api/profile/update',
            { profilePicture: base64Image },
            { headers: { Authorization: `Bearer ${token}` } }
          )
          const savedUser = JSON.parse(localStorage.getItem('vistara_user') || '{}')
          savedUser.profilePicture = base64Image
          localStorage.setItem('vistara_user', JSON.stringify(savedUser))
        } catch (err) {
          console.warn('Profile DP updated locally:', err.message)
        }
      }
      reader.readAsDataURL(file)
    }
  }

  // Handle Profile Picture (DP) Removal / Deletion
  const handleRemoveDP = async () => {
    if (!profile.profilePicture) return
    if (!window.confirm('Are you sure you want to remove your profile picture?')) return

    setProfile(prev => ({ ...prev, profilePicture: '' }))
    setEditForm(prev => ({ ...prev, profilePicture: '' }))

    try {
      const token = localStorage.getItem('token')
      await axios.put(
        '/api/profile/update',
        { profilePicture: '' },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      const savedUser = JSON.parse(localStorage.getItem('vistara_user') || '{}')
      savedUser.profilePicture = ''
      localStorage.setItem('vistara_user', JSON.stringify(savedUser))
      alert('Profile picture removed successfully!')
    } catch (err) {
      console.warn('Profile DP removed locally:', err.message)
    }
  }

  // Handle Cover Photo Upload from Device
  const handleCoverUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setProfile(prev => ({ ...prev, coverImage: reader.result }))
      }
      reader.readAsDataURL(file)
    }
  }

  // Save Full Profile
  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const token = localStorage.getItem('token')
      await axios.put(
        '/api/profile/update',
        editForm,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setProfile({ ...editForm })
      const savedUser = JSON.parse(localStorage.getItem('vistara_user') || '{}')
      localStorage.setItem('vistara_user', JSON.stringify({ ...savedUser, ...editForm }))
      setIsEditingModal(false)
    } catch (err) {
      // Optimistic save
      setProfile({ ...editForm })
      setIsEditingModal(false)
    }
    setSaving(false)
  }

  const filteredSkills = activeSkillCategory === 'All'
    ? TECHNICAL_SKILLS_DATA
    : TECHNICAL_SKILLS_DATA.filter(s => s.category.toLowerCase() === activeSkillCategory.toLowerCase())

  return (
    <div className="space-y-6">

      {/* Hidden file inputs for DP and Cover upload from device */}
      <input type="file" ref={dpInputRef} accept="image/*" onChange={handleDeviceDPUpload} className="hidden" />
      <input type="file" ref={coverInputRef} accept="image/*" onChange={handleCoverUpload} className="hidden" />

      {/* 1. Header Banner & Profile Card (Matches media_1790720332807.jpg) */}
      <div className="bg-[#12131C] border border-gray-800/90 rounded-3xl overflow-hidden shadow-2xl">
        {/* Cover Image Banner */}
        <div className="relative h-56 sm:h-64 w-full overflow-hidden bg-gradient-to-r from-purple-950 via-indigo-950 to-black">
          <img
            src={profile.coverImage}
            alt="KMEC Campus Cover"
            className="w-full h-full object-cover opacity-50 filter brightness-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#12131C] via-[#12131C]/40 to-transparent" />

          {/* Banner Overlays */}
          <div className="absolute top-6 left-6 z-10">
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-wide drop-shadow-md">
              KMEC CSE
            </h2>
            <p className="text-sm sm:text-base font-bold bg-gradient-to-r from-indigo-300 to-purple-300 bg-clip-text text-transparent">
              Major Project 2026
            </p>
            <p className="text-[10px] text-gray-300 tracking-widest uppercase font-semibold mt-1">
              IDEAS TODAY | INNOVATION TOMORROW
            </p>
          </div>

          <div className="absolute top-6 right-6 z-10 text-right hidden sm:block">
            <p className="text-xs italic text-gray-300 font-medium">"Engineering Ideas for a Better Tomorrow"</p>
            <span className="text-[10px] text-indigo-300 font-bold uppercase tracking-wider block mt-0.5">
              KESHAV MEMORIAL ENGINEERING COLLEGE
            </span>
          </div>

          {/* Change Cover Button */}
          <button
            onClick={() => coverInputRef.current?.click()}
            className="absolute bottom-4 right-4 bg-black/60 hover:bg-black/90 text-white text-xs px-3 py-1.5 rounded-xl border border-gray-700/80 backdrop-blur transition flex items-center gap-1.5"
          >
            <FiCamera size={13} /> Change Cover
          </button>
        </div>

        {/* User Profile Main Details Card */}
        <div className="px-6 pb-6 pt-0 relative">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 -mt-16 sm:-mt-20 mb-4">
            {/* Avatar with Camera Icon */}
            <div className="relative group self-start">
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 border-[#12131C] bg-gradient-to-tr from-indigo-600 to-purple-600 shadow-2xl flex items-center justify-center text-white text-3xl font-extrabold flex-shrink-0">
                {profile.profilePicture ? (
                  <img src={profile.profilePicture} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  profile.name.charAt(0)
                )}
              </div>
              {/* Device DP Upload & Delete Button Triggers */}
              <div className="absolute bottom-1 right-0 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => dpInputRef.current?.click()}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white p-2 rounded-full border-2 border-[#12131C] shadow-lg transition"
                  title="Upload / Change Profile Picture"
                >
                  <FiCamera size={14} />
                </button>
                {profile.profilePicture && (
                  <button
                    type="button"
                    onClick={handleRemoveDP}
                    className="bg-red-600 hover:bg-red-500 text-white p-2 rounded-full border-2 border-[#12131C] shadow-lg transition"
                    title="Remove Profile Picture"
                  >
                    <FiTrash2 size={14} />
                  </button>
                )}
              </div>
            </div>

            {/* Profile Metrics Widget (Matches media_1790720332807.jpg) */}
            <div className="flex items-center gap-3 bg-[#181926]/90 border border-gray-800 rounded-2xl p-3 shadow-lg">
              {/* VISTARA Score */}
              <div className="text-center px-3 border-r border-gray-800">
                <div className="flex items-center justify-center gap-1 text-purple-400 mb-0.5">
                  <FiStar size={14} className="fill-purple-400" />
                  <span className="text-sm font-black text-white">{profile.vistaraScore}/100</span>
                </div>
                <span className="text-[9px] text-gray-400 uppercase tracking-wider font-semibold">VISTARA Score</span>
              </div>

              {/* Profile Views */}
              <div className="text-center px-3 border-r border-gray-800">
                <div className="flex items-center justify-center gap-1 text-cyan-400 mb-0.5">
                  <FiEye size={14} />
                  <span className="text-sm font-black text-white">{profile.profileViews}</span>
                </div>
                <span className="text-[9px] text-gray-400 uppercase tracking-wider font-semibold">Profile Views</span>
              </div>

              {/* Network Connections */}
              <div className="text-center px-3">
                <div className="flex items-center justify-center gap-1 text-indigo-400 mb-0.5">
                  <FiUsers size={14} />
                  <span className="text-sm font-black text-white">{profile.connectionsCount}</span>
                </div>
                <span className="text-[9px] text-gray-400 uppercase tracking-wider font-semibold">Connections</span>
              </div>
            </div>

            {/* Edit Full Profile Button */}
            <button
              onClick={() => setIsEditingModal(true)}
              className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold px-5 py-2.5 rounded-2xl shadow-lg shadow-indigo-600/30 transition active:scale-95"
            >
              <FiEdit2 size={14} />
              <span>Edit Full Profile</span>
            </button>
          </div>

          {/* Name & Academic Meta */}
          <div className="space-y-3">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-extrabold text-white">{profile.name}</h1>
                <FiCheckCircle className="text-blue-400 fill-blue-400/20 text-lg" />
              </div>
              <p className="text-gray-400 text-xs font-medium mt-0.5">
                Roll: <strong className="text-gray-200">{profile.rollNumber}</strong> | {profile.department}
              </p>
            </div>

            {/* Academic Chips */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-3 py-1 rounded-full font-medium flex items-center gap-1.5">
                🎓 Engineering Student
              </span>
              <span className="text-xs bg-purple-500/10 text-purple-300 border border-purple-500/20 px-3 py-1 rounded-full font-medium flex items-center gap-1.5">
                🏛️ {profile.institution}
              </span>
            </div>

            {/* Bio */}
            <p className="text-gray-300 text-xs sm:text-sm leading-relaxed max-w-4xl pt-1">
              {profile.bio}
            </p>

            {/* External Links */}
            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs">
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="text-gray-300 hover:text-white flex items-center gap-1.5 font-semibold bg-gray-800/60 hover:bg-gray-800 px-3 py-1.5 rounded-xl border border-gray-700/60 transition"
              >
                <FiGithub size={14} />
                <span>GitHub Profile →</span>
              </a>

              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 font-semibold bg-indigo-950/40 hover:bg-indigo-900/60 px-3 py-1.5 rounded-xl border border-indigo-500/30 transition"
              >
                <FiLinkedin size={14} />
                <span>LinkedIn Profile →</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Bottom Grid: Technical Competencies & Academic Dossier (Matches media_1790720332807.jpg) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Left Column: Technical Competencies (7 cols) */}
        <div className="lg:col-span-7 bg-[#12131C] border border-gray-800/90 rounded-3xl p-5 shadow-2xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FiCode className="text-indigo-400" /> Technical Competencies
            </h3>
            <button
              onClick={() => setIsEditingModal(true)}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
            >
              <FiPlus size={13} /> Add Skills
            </button>
          </div>

          {/* Skill Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 text-xs">
            {['All', 'Frontend', 'Backend', 'Database', 'Tools'].map(cat => (
              <button
                key={cat}
                onClick={() => setActiveSkillCategory(cat)}
                className={`px-3 py-1.5 rounded-xl font-semibold transition ${
                  activeSkillCategory === cat
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/20'
                    : 'bg-[#181926] text-gray-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Grid of Skill Pills matching screenshot */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
            {filteredSkills.map((skill, idx) => (
              <div
                key={idx}
                className="bg-[#181926] border border-gray-800/80 hover:border-indigo-500/40 p-2.5 rounded-2xl flex items-center gap-2.5 transition duration-200 group shadow-sm"
              >
                <span className="text-base group-hover:scale-110 transition">{skill.icon}</span>
                <span className="text-xs font-semibold text-gray-200 group-hover:text-white truncate">
                  {skill.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Academic Background & Major Projects (5 cols) */}
        <div className="lg:col-span-5 space-y-6">

          {/* Academic Background Card */}
          <div className="bg-[#12131C] border border-gray-800/90 rounded-3xl p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <FiBook className="text-indigo-400" /> Academic Background
              </h3>
              <span className="text-[11px] text-indigo-400 hover:underline cursor-pointer font-medium">
                View Transcript →
              </span>
            </div>

            <div className="flex items-start gap-3 bg-[#181926] border border-gray-800/80 p-3.5 rounded-2xl">
              <img
                src="https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=150&q=80"
                alt="KMEC"
                className="w-12 h-12 rounded-xl object-cover flex-shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-white truncate">Keshav Memorial Engineering College</h4>
                  <span className="text-[10px] text-gray-400 font-mono">2022 - 2026</span>
                </div>
                <p className="text-[11px] text-gray-300">B.Tech in Computer Science and Engineering</p>
                <p className="text-[10px] text-gray-400 mt-1">
                  CGPA: <strong className="text-indigo-300">~7.0</strong> | Section: B | Osmania University
                </p>
                <p className="text-[9px] text-gray-500 mt-1 truncate">
                  Coursework: DS, CN, SE, ML, CN&NS, COAD, ALC, DAA
                </p>
              </div>
            </div>
          </div>

          {/* Major Academic Projects Card */}
          <div className="bg-[#12131C] border border-gray-800/90 rounded-3xl p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <FiBriefcase className="text-indigo-400" /> Major Academic Projects
              </h3>
              <span className="text-[11px] text-indigo-400 hover:underline cursor-pointer font-medium">
                View All Projects →
              </span>
            </div>

            <div className="bg-[#181926] border border-gray-800/80 p-3.5 rounded-2xl space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-white">VISTARA - Student Professional Network</h4>
                <span className="text-[10px] text-gray-400 font-mono">2025 - 2026</span>
              </div>
              <p className="text-[11px] text-gray-300 leading-relaxed">
                A full-stack social platform for engineering students to showcase projects, connect, find jobs/internships, and get AI-powered resume analysis.
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {['React.js', 'Node.js', 'Express.js', 'MongoDB Atlas', 'Tailwind CSS'].map(tech => (
                  <span key={tech} className="text-[9px] bg-black/60 text-gray-300 px-2 py-0.5 rounded-md border border-gray-800">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Edit Profile Modal */}
      {isEditingModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#12131C] border border-gray-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <h3 className="text-base font-bold text-white">Edit Full Profile</h3>
              <button onClick={() => setIsEditingModal(false)} className="text-gray-400 hover:text-white">
                <FiX size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-3.5 text-xs">
              <div>
                <label className="text-gray-400 block mb-1">Full Name</label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full bg-[#181926] border border-gray-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-400 block mb-1">Hall Ticket / Roll Number</label>
                  <input
                    type="text"
                    value={editForm.rollNumber}
                    onChange={(e) => setEditForm({ ...editForm, rollNumber: e.target.value })}
                    className="w-full bg-[#181926] border border-gray-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-gray-400 block mb-1">Department / Section</label>
                  <input
                    type="text"
                    value={editForm.department}
                    onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                    className="w-full bg-[#181926] border border-gray-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-gray-400 block mb-1">Professional Bio</label>
                <textarea
                  rows={3}
                  value={editForm.bio}
                  onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                  className="w-full bg-[#181926] border border-gray-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-400 block mb-1">GitHub URL</label>
                  <input
                    type="text"
                    value={editForm.githubUrl}
                    onChange={(e) => setEditForm({ ...editForm, githubUrl: e.target.value })}
                    className="w-full bg-[#181926] border border-gray-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-gray-400 block mb-1">LinkedIn URL</label>
                  <input
                    type="text"
                    value={editForm.linkedinUrl}
                    onChange={(e) => setEditForm({ ...editForm, linkedinUrl: e.target.value })}
                    className="w-full bg-[#181926] border border-gray-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-3 border-t border-gray-800">
                <button
                  type="button"
                  onClick={() => setIsEditingModal(false)}
                  className="px-4 py-2 rounded-xl text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2 rounded-xl transition shadow"
                >
                  {saving ? 'Saving...' : 'Save Profile Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}
