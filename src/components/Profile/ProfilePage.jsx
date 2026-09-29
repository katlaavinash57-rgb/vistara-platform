import { useState, useEffect } from 'react'
import axios from 'axios'
import { FiEdit2, FiCheck, FiPlus, FiTrash2, FiAward, FiBook, FiBriefcase, FiCode } from 'react-icons/fi'

export default function ProfilePage({ user }) {
  const [profile, setProfile] = useState({
    bio: 'B.Tech CSE Student @ Keshav Memorial Engineering College | Full-Stack & System Design Enthusiast',
    skills: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Tailwind CSS', 'REST APIs', 'Git'],
    education: [
      { institution: 'Keshav Memorial Engineering College (KMEC)', degree: 'B.Tech - Computer Science & Engineering', year: '2022 - 2026' }
    ],
    experience: [
      { company: 'VISTARA Platform', role: 'Full-Stack Developer & Team Lead', duration: '2024 - Present' }
    ],
    achievements: [
      'Built VISTARA Multi-Tier Professional Networking Platform for KMEC CSE Major Project',
      'Developed scalable REST APIs with JWT authentication and Mongoose ORM'
    ]
  })

  const [isEditing, setIsEditing] = useState(false)
  const [newSkill, setNewSkill] = useState('')
  const [bioInput, setBioInput] = useState(profile.bio)

  const handleAddSkill = () => {
    if (newSkill.trim() && !profile.skills.includes(newSkill.trim())) {
      setProfile({ ...profile, skills: [...profile.skills, newSkill.trim()] })
      setNewSkill('')
    }
  }

  const handleRemoveSkill = (skillToRemove) => {
    setProfile({ ...profile, skills: profile.skills.filter(s => s !== skillToRemove) })
  }

  const handleSaveBio = () => {
    setProfile({ ...profile, bio: bioInput })
    setIsEditing(false)
    alert('Profile updated successfully!')
  }

  return (
    <div className="space-y-6">

      {/* Profile Header Banner */}
      <div className="bg-gray-900 border border-gray-800 rounded-3xl overflow-hidden shadow-xl">
        <div className="h-36 bg-gradient-to-r from-indigo-700 via-purple-700 to-pink-600 relative">
          <div className="absolute top-4 right-4 bg-black/40 backdrop-blur text-white text-xs px-3 py-1 rounded-full border border-white/20">
            KMEC · Major Project 2026
          </div>
        </div>

        <div className="px-6 pb-6 relative pt-0">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between -mt-16 mb-4 gap-4">
            <div className="w-28 h-28 rounded-2xl bg-black border-4 border-gray-900 overflow-hidden flex items-center justify-center text-white text-4xl font-extrabold shadow-2xl bg-gradient-to-tr from-indigo-600 to-purple-600">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition shadow"
              >
                <FiEdit2 size={13} /> {isEditing ? 'Cancel' : 'Edit Profile'}
              </button>
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              {user?.name || 'K. Sai Avinash'}
              <span className="text-xs bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 px-2 py-0.5 rounded-full font-medium">
                {user?.role === 'admin' ? 'Admin' : 'Student'}
              </span>
            </h2>
            <p className="text-gray-400 text-sm mt-0.5">{user?.email || 'avinash@kmec.edu'}</p>

            {/* Bio */}
            {isEditing ? (
              <div className="mt-3 space-y-2">
                <textarea
                  value={bioInput}
                  onChange={(e) => setBioInput(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl p-3 text-white text-sm focus:outline-none focus:border-indigo-500"
                  rows={3}
                />
                <button
                  onClick={handleSaveBio}
                  className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition"
                >
                  <FiCheck size={14} /> Save Bio
                </button>
              </div>
            ) : (
              <p className="text-gray-300 text-sm mt-3 leading-relaxed">
                {profile.bio}
              </p>
            )}

            {/* Quick Metrics */}
            <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-gray-800 text-xs text-gray-400">
              <div>
                <span className="text-white font-bold text-sm">88/100</span> VISTARA Score
              </div>
              <div className="w-px h-4 bg-gray-700 my-auto" />
              <div>
                <span className="text-white font-bold text-sm">124</span> Profile Views
              </div>
              <div className="w-px h-4 bg-gray-700 my-auto" />
              <div>
                <span className="text-white font-bold text-sm">52</span> Connections
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Skills Section */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-semibold flex items-center gap-2">
            <FiCode className="text-indigo-400" /> Professional Skills
          </h3>
          {isEditing && (
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="New skill..."
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddSkill()}
                className="bg-gray-800 border border-gray-700 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
              <button
                onClick={handleAddSkill}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs px-2.5 py-1 rounded-lg transition"
              >
                <FiPlus size={14} />
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {profile.skills.map((skill, idx) => (
            <span
              key={idx}
              className="bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs px-3 py-1.5 rounded-xl font-medium flex items-center gap-2"
            >
              {skill}
              {isEditing && (
                <button onClick={() => handleRemoveSkill(skill)} className="text-red-400 hover:text-red-300">
                  <FiTrash2 size={12} />
                </button>
              )}
            </span>
          ))}
        </div>
      </div>

      {/* Education & Experience */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Education */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h3 className="text-white font-semibold flex items-center gap-2 mb-4">
            <FiBook className="text-purple-400" /> Education
          </h3>
          <div className="space-y-4">
            {profile.education.map((edu, i) => (
              <div key={i} className="border-l-2 border-purple-500 pl-3">
                <h4 className="text-white text-sm font-medium">{edu.institution}</h4>
                <p className="text-gray-400 text-xs">{edu.degree}</p>
                <p className="text-gray-500 text-xs mt-0.5">{edu.year}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Experience */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h3 className="text-white font-semibold flex items-center gap-2 mb-4">
            <FiBriefcase className="text-pink-400" /> Work Experience
          </h3>
          <div className="space-y-4">
            {profile.experience.map((exp, i) => (
              <div key={i} className="border-l-2 border-pink-500 pl-3">
                <h4 className="text-white text-sm font-medium">{exp.role}</h4>
                <p className="text-gray-400 text-xs">{exp.company}</p>
                <p className="text-gray-500 text-xs mt-0.5">{exp.duration}</p>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Achievements */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <h3 className="text-white font-semibold flex items-center gap-2 mb-4">
          <FiAward className="text-yellow-400" /> Major Achievements
        </h3>
        <ul className="space-y-2 text-sm text-gray-300">
          {profile.achievements.map((ach, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="text-yellow-400 mt-1">✦</span>
              <span>{ach}</span>
            </li>
          ))}
        </ul>
      </div>

    </div>
  )
}
