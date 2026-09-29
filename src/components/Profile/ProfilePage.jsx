import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import {
  FiEdit2,
  FiCheck,
  FiPlus,
  FiTrash2,
  FiAward,
  FiBook,
  FiBriefcase,
  FiCode,
  FiCamera,
  FiMapPin,
  FiGithub,
  FiLinkedin,
  FiGlobe,
  FiHash,
  FiX
} from 'react-icons/fi'

export default function ProfilePage({ user }) {
  const [profile, setProfile] = useState({
    name: user?.name || 'K. Sai Avinash',
    email: user?.email || 'avinash@kmec.edu',
    profilePicture: user?.profilePicture || '',
    bio: user?.bio || 'B.Tech CSE Student @ Keshav Memorial Engineering College | Full-Stack & System Design Enthusiast',
    location: user?.location || 'Hyderabad, Telangana',
    rollNumber: user?.rollNumber || '245523733095',
    department: user?.department || 'CSE - Section B',
    githubUrl: user?.githubUrl || 'https://github.com/katlaavinash57-rgb',
    linkedinUrl: user?.linkedinUrl || 'https://linkedin.com/in/sai-avinash-katla',
    skills: user?.skills?.length > 0 ? user.skills : ['React.js', 'Node.js', 'Express.js', 'MongoDB Atlas', 'Tailwind CSS', 'REST APIs', 'Git'],
    education: [
      { institution: 'Keshav Memorial Engineering College (KMEC)', degree: 'B.Tech - Computer Science & Engineering', year: '2022 - 2026' }
    ],
    experience: [
      { company: 'VISTARA Platform', role: 'Full-Stack Developer & Team Lead', duration: '2024 - Present' }
    ],
    achievements: [
      'Built VISTARA Multi-Tier Professional Networking Platform for KMEC CSE Major Project',
      'Engineered real-time WebSockets and dual-mode MongoDB Atlas persistence'
    ]
  })

  const [isEditingModal, setIsEditingModal] = useState(false)
  const [editForm, setEditForm] = useState({ ...profile })
  const [newSkill, setNewSkill] = useState('')
  const [saving, setSaving] = useState(false)
  const dpInputRef = useRef(null)

  // Fetch live profile from MongoDB Atlas on mount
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
            setProfile(prev => ({
              ...prev,
              ...res.data,
              skills: res.data.skills?.length > 0 ? res.data.skills : prev.skills
            }))
            setEditForm(prev => ({
              ...prev,
              ...res.data,
              skills: res.data.skills?.length > 0 ? res.data.skills : prev.skills
            }))
          }
        }
      } catch (err) {
        console.warn('Could not fetch live profile:', err.message)
      }
    }
    fetchLiveProfile()
  }, [user])

  // Handle DP Avatar Upload from Device
  const handleDeviceDPUpload = async (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 8 * 1024 * 1024) {
        alert('Image exceeds 8MB limit. Please choose a smaller photo.')
        return
      }
      const reader = new FileReader()
      reader.onloadend = async () => {
        const base64Image = reader.result
        setProfile(prev => ({ ...prev, profilePicture: base64Image }))
        setEditForm(prev => ({ ...prev, profilePicture: base64Image }))

        // Update in MongoDB Atlas
        try {
          const token = localStorage.getItem('token')
          const res = await axios.put(
            '/api/profile/update',
            { profilePicture: base64Image },
            { headers: { Authorization: `Bearer ${token}` } }
          )
          // Update in localStorage
          const savedUser = JSON.parse(localStorage.getItem('vistara_user') || '{}')
          savedUser.profilePicture = base64Image
          localStorage.setItem('vistara_user', JSON.stringify(savedUser))
          alert('✅ Profile Picture updated successfully in MongoDB Atlas!')
        } catch (err) {
          console.error('Error saving profile picture:', err)
        }
      }
      reader.readAsDataURL(file)
    }
  }

  // Handle Save Full Profile
  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const token = localStorage.getItem('token')
      const res = await axios.put(
        '/api/profile/update',
        editForm,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setProfile({ ...editForm })

      // Update in localStorage
      const savedUser = JSON.parse(localStorage.getItem('vistara_user') || '{}')
      const updatedUser = { ...savedUser, ...editForm }
      localStorage.setItem('vistara_user', JSON.stringify(updatedUser))

      setIsEditingModal(false)
      alert('🎉 Profile updated successfully in MongoDB Atlas!')
    } catch (err) {
      console.error('Save profile error:', err)
      alert('Error updating profile: ' + (err.response?.data?.message || err.message))
    }
    setSaving(false)
  }

  const handleAddSkill = () => {
    if (newSkill.trim() && !editForm.skills.includes(newSkill.trim())) {
      setEditForm({ ...editForm, skills: [...editForm.skills, newSkill.trim()] })
      setNewSkill('')
    }
  }

  const handleRemoveSkill = (skillToRemove) => {
    setEditForm({ ...editForm, skills: editForm.skills.filter(s => s !== skillToRemove) })
  }

  return (
    <div className="space-y-6">

      {/* Profile Header Banner */}
      <div className="bg-gray-900 border border-gray-800 rounded-3xl overflow-hidden shadow-2xl">
        <div className="h-40 bg-gradient-to-r from-indigo-700 via-purple-700 to-pink-600 relative">
          <div className="absolute top-4 right-4 bg-black/50 backdrop-blur text-white text-xs px-3.5 py-1.5 rounded-full border border-white/20 font-semibold shadow">
            KMEC · CSE 2026 · Project ID: 2026-B-017
          </div>
        </div>

        <div className="px-6 pb-6 relative pt-0">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between -mt-20 mb-4 gap-4">

            {/* Avatar with Camera Overlay */}
            <div className="relative group">
              <div className="w-32 h-32 rounded-3xl bg-black border-4 border-gray-900 overflow-hidden flex items-center justify-center text-white text-4xl font-extrabold shadow-2xl bg-gradient-to-tr from-indigo-600 to-purple-600">
                {profile.profilePicture ? (
                  <img src={profile.profilePicture} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  profile.name?.charAt(0).toUpperCase() || 'U'
                )}
              </div>

              {/* Hidden File Input for Device DP */}
              <input
                type="file"
                ref={dpInputRef}
                accept="image/*"
                onChange={handleDeviceDPUpload}
                className="hidden"
              />

              {/* Camera Upload Button */}
              <button
                type="button"
                onClick={() => dpInputRef.current?.click()}
                className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 rounded-3xl flex flex-col items-center justify-center text-white text-xs font-bold transition duration-200 cursor-pointer backdrop-blur-xs"
                title="Change Profile Picture from Device"
              >
                <FiCamera size={24} className="mb-1" />
                <span>Upload DP</span>
              </button>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  setEditForm({ ...profile })
                  setIsEditingModal(true)
                }}
                className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-5 py-2.5 rounded-2xl transition shadow-lg shadow-indigo-600/30"
              >
                <FiEdit2 size={13} /> Edit Full Profile
              </button>
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl font-black text-white">
                {profile.name}
              </h2>
              <span className="text-xs bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 px-2.5 py-0.5 rounded-full font-bold uppercase">
                {user?.role === 'admin' ? 'Admin / Lead' : 'Student'}
              </span>
              <span className="text-xs bg-purple-500/20 text-purple-400 border border-purple-500/30 px-2.5 py-0.5 rounded-full font-medium">
                {profile.department}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-gray-400 mt-1">
              <span>{profile.email}</span>
              {profile.rollNumber && (
                <span className="flex items-center gap-1 text-gray-300">
                  <FiHash size={12} className="text-indigo-400" /> Roll: {profile.rollNumber}
                </span>
              )}
              {profile.location && (
                <span className="flex items-center gap-1 text-gray-300">
                  <FiMapPin size={12} className="text-pink-400" /> {profile.location}
                </span>
              )}
            </div>

            {/* Bio */}
            <p className="text-gray-300 text-sm mt-3 leading-relaxed max-w-3xl">
              {profile.bio}
            </p>

            {/* Social / Portfolio Links */}
            <div className="flex items-center gap-3 mt-4">
              {profile.githubUrl && (
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white px-3 py-1.5 rounded-xl text-xs font-medium transition border border-gray-700"
                >
                  <FiGithub size={14} /> GitHub
                </a>
              )}
              {profile.linkedinUrl && (
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 bg-indigo-950/60 hover:bg-indigo-900/60 text-indigo-300 hover:text-white px-3 py-1.5 rounded-xl text-xs font-medium transition border border-indigo-500/30"
                >
                  <FiLinkedin size={14} /> LinkedIn
                </a>
              )}
            </div>

            {/* Quick Metrics */}
            <div className="flex flex-wrap gap-6 mt-4 pt-4 border-t border-gray-800 text-xs text-gray-400">
              <div>
                <span className="text-white font-bold text-sm">88/100</span> VISTARA Score
              </div>
              <div className="w-px h-4 bg-gray-700 my-auto" />
              <div>
                <span className="text-white font-bold text-sm">184</span> Profile Views
              </div>
              <div className="w-px h-4 bg-gray-700 my-auto" />
              <div>
                <span className="text-white font-bold text-sm">48</span> Network Connections
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Skills Section */}
      <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow">
        <h3 className="text-white font-bold text-sm flex items-center gap-2 mb-4">
          <FiCode className="text-indigo-400" /> Technical Skills & Tools
        </h3>

        <div className="flex flex-wrap gap-2">
          {profile.skills.map((skill, idx) => (
            <span
              key={idx}
              className="bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs px-3.5 py-1.5 rounded-xl font-medium"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* Education & Experience */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Education */}
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow">
          <h3 className="text-white font-bold text-sm flex items-center gap-2 mb-4">
            <FiBook className="text-purple-400" /> Academic Background
          </h3>
          <div className="space-y-4">
            {profile.education.map((edu, i) => (
              <div key={i} className="border-l-2 border-purple-500 pl-3.5">
                <h4 className="text-white text-sm font-semibold">{edu.institution}</h4>
                <p className="text-gray-400 text-xs mt-0.5">{edu.degree}</p>
                <p className="text-gray-500 text-[11px] mt-0.5">{edu.year}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Experience */}
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow">
          <h3 className="text-white font-bold text-sm flex items-center gap-2 mb-4">
            <FiBriefcase className="text-pink-400" /> Industry & Project Experience
          </h3>
          <div className="space-y-4">
            {profile.experience.map((exp, i) => (
              <div key={i} className="border-l-2 border-pink-500 pl-3.5">
                <h4 className="text-white text-sm font-semibold">{exp.role}</h4>
                <p className="text-gray-400 text-xs mt-0.5">{exp.company}</p>
                <p className="text-gray-500 text-[11px] mt-0.5">{exp.duration}</p>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Major Achievements */}
      <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow">
        <h3 className="text-white font-bold text-sm flex items-center gap-2 mb-4">
          <FiAward className="text-yellow-400" /> Achievements & Honours
        </h3>
        <ul className="space-y-2.5 text-xs text-gray-300">
          {profile.achievements.map((ach, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span className="text-yellow-400 font-bold">✦</span>
              <span>{ach}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* EDIT PROFILE MODAL */}
      {isEditingModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <h3 className="text-white font-bold text-base flex items-center gap-2">
                <FiEdit2 className="text-indigo-400" /> Edit Professional Profile
              </h3>
              <button onClick={() => setIsEditingModal(false)} className="text-gray-400 hover:text-white">
                <FiX size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-300 block mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-gray-300 block mb-1">Hall Ticket / Roll No.</label>
                  <input
                    type="text"
                    placeholder="e.g. 245523733095"
                    value={editForm.rollNumber}
                    onChange={(e) => setEditForm({ ...editForm, rollNumber: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-300 block mb-1">Location / Campus</label>
                  <input
                    type="text"
                    placeholder="e.g. Hyderabad, Telangana"
                    value={editForm.location}
                    onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-gray-300 block mb-1">Department & Section</label>
                  <input
                    type="text"
                    placeholder="e.g. CSE - B"
                    value={editForm.department}
                    onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-gray-300 block mb-1">Professional Headline / Bio</label>
                <textarea
                  rows={3}
                  value={editForm.bio}
                  onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500 resize-none leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-300 block mb-1">GitHub Profile URL</label>
                  <input
                    type="url"
                    placeholder="https://github.com/..."
                    value={editForm.githubUrl}
                    onChange={(e) => setEditForm({ ...editForm, githubUrl: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-gray-300 block mb-1">LinkedIn Profile URL</label>
                  <input
                    type="url"
                    placeholder="https://linkedin.com/in/..."
                    value={editForm.linkedinUrl}
                    onChange={(e) => setEditForm({ ...editForm, linkedinUrl: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Skills Editor */}
              <div>
                <label className="text-gray-300 block mb-1">Skills</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    placeholder="Add new skill..."
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                    className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-3 py-1.5 text-white focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddSkill}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-xl font-bold"
                  >
                    Add
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                  {editForm.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="bg-gray-800 border border-gray-700 text-gray-300 text-[11px] px-2.5 py-1 rounded-lg flex items-center gap-1.5"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        className="text-red-400 hover:text-red-300"
                      >
                        <FiTrash2 size={11} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-800">
                <button
                  type="button"
                  onClick={() => setIsEditingModal(false)}
                  className="px-4 py-2 rounded-xl text-gray-400 hover:bg-gray-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold px-6 py-2 rounded-xl transition shadow"
                >
                  {saving ? 'Saving to Atlas...' : 'Save Profile Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}
