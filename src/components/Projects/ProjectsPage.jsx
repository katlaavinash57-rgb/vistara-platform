import { useState } from 'react'
import { FiFolder, FiStar, FiGithub, FiExternalLink, FiPlus, FiTag, FiUsers, FiCode } from 'react-icons/fi'

export default function ProjectsPage({ user }) {
  const [projects, setProjects] = useState(() => {
    try {
      const saved = localStorage.getItem('vistara_projects')
      if (saved) return JSON.parse(saved)
    } catch {}
    return [
      {
        id: 'p1',
        title: 'Vistara Platform',
        description: 'Next-gen campus professional network for verified KMEC students & recruiters. Integrated with ATS Resume parsing, live messaging and real-time feeds.',
        tech: ['React', 'Node.js', 'MongoDB Atlas', 'Socket.io', 'Tailwind'],
        github: 'https://github.com/katlaavinash57-rgb/vistara-platform',
        demo: 'http://localhost:5173',
        stars: 42,
        author: 'K. Sai Avinash',
        badge: 'Major Project 2026'
      },
      {
        id: 'p2',
        title: 'AI Smart Surveillance',
        description: 'Real-time CCTV intrusion anomaly detection using YOLOv8 & PyTorch with automated alert dispatch to campus security.',
        tech: ['Python', 'YOLOv8', 'OpenCV', 'FastAPI'],
        github: 'https://github.com',
        demo: '',
        stars: 28,
        author: 'KMEC CSE Team',
        badge: 'AI / ML'
      },
      {
        id: 'p3',
        title: 'Autonomous Drone Delivery Navigation',
        description: 'Path planning algorithms utilizing ROS2 and LiDAR sensors for localized campus package transit.',
        tech: ['C++', 'ROS2', 'Gazebo', 'Python'],
        github: 'https://github.com',
        demo: '',
        stars: 35,
        author: 'Robotics Lab',
        badge: 'IoT & Robotics'
      }
    ]
  })

  const [showModal, setShowModal] = useState(false)
  const [newProject, setNewProject] = useState({
    title: '',
    description: '',
    tech: '',
    github: '',
    demo: ''
  })

  const handleAddProject = (e) => {
    e.preventDefault()
    if (!newProject.title.trim()) return
    const created = {
      id: 'proj_' + Date.now(),
      title: newProject.title,
      description: newProject.description,
      tech: newProject.tech.split(',').map(t => t.trim()).filter(Boolean),
      github: newProject.github,
      demo: newProject.demo,
      stars: 1,
      author: user?.name || 'Verified Student',
      badge: 'Student Project'
    }
    const updated = [created, ...projects]
    setProjects(updated)
    localStorage.setItem('vistara_projects', JSON.stringify(updated))
    setNewProject({ title: '', description: '', tech: '', github: '', demo: '' })
    setShowModal(false)
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-900/40 via-purple-900/30 to-pink-900/30 border border-indigo-500/30 rounded-3xl p-6 relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider mb-1">
              <FiFolder size={14} /> KMEC Engineering Innovation
            </div>
            <h2 className="text-2xl font-black text-white">Campus Project Showcase</h2>
            <p className="text-gray-300 text-xs mt-1 max-w-xl">
              Explore open-source, capstone & major projects developed by students across engineering departments.
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-indigo-600/30 transition self-start sm:self-auto"
          >
            <FiPlus size={16} /> Showcase Project
          </button>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {projects.map((p) => (
          <div key={p.id} className="bg-[#12131C] border border-gray-800/90 hover:border-indigo-500/50 p-5 rounded-2xl flex flex-col justify-between transition group shadow-xl">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {p.badge}
                </span>
                <span className="flex items-center gap-1 text-xs text-amber-400 font-semibold">
                  <FiStar size={13} className="fill-amber-400" /> {p.stars}
                </span>
              </div>
              <h3 className="text-white font-bold text-base group-hover:text-indigo-300 transition">
                {p.title}
              </h3>
              <p className="text-gray-400 text-xs mt-1.5 line-clamp-3 leading-relaxed">
                {p.description}
              </p>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {p.tech.map((t, i) => (
                  <span key={i} className="text-[10px] font-medium bg-gray-800/80 text-gray-300 px-2 py-0.5 rounded-md border border-gray-700/50">
                    #{t}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-gray-800/80 flex items-center justify-between text-xs text-gray-400">
              <span className="text-[11px] font-medium text-gray-300 truncate">By {p.author}</span>
              <div className="flex items-center gap-3">
                {p.github && (
                  <a href={p.github} target="_blank" rel="noreferrer" className="hover:text-white transition flex items-center gap-1">
                    <FiGithub size={14} /> Code
                  </a>
                )}
                {p.demo && (
                  <a href={p.demo} target="_blank" rel="noreferrer" className="hover:text-indigo-400 transition flex items-center gap-1 font-semibold text-indigo-300">
                    <FiExternalLink size={14} /> Demo
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal to add project */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#12131C] border border-gray-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-4">Add Your Engineering Project</h3>
            <form onSubmit={handleAddProject} className="space-y-3 text-xs">
              <div>
                <label className="text-gray-400 block mb-1">Project Title</label>
                <input
                  type="text"
                  required
                  value={newProject.title}
                  onChange={e => setNewProject({ ...newProject, title: e.target.value })}
                  placeholder="e.g. AI-Powered Smart Parking System"
                  className="w-full bg-[#1A1C29] border border-gray-700 rounded-xl px-3 py-2 text-white outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="text-gray-400 block mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  value={newProject.description}
                  onChange={e => setNewProject({ ...newProject, description: e.target.value })}
                  placeholder="What problem does it solve? Mention key achievements..."
                  className="w-full bg-[#1A1C29] border border-gray-700 rounded-xl px-3 py-2 text-white outline-none focus:border-indigo-500 resize-none"
                />
              </div>
              <div>
                <label className="text-gray-400 block mb-1">Tech Stack (comma separated)</label>
                <input
                  type="text"
                  value={newProject.tech}
                  onChange={e => setNewProject({ ...newProject, tech: e.target.value })}
                  placeholder="React, FastAPI, PostgreSQL, Docker"
                  className="w-full bg-[#1A1C29] border border-gray-700 rounded-xl px-3 py-2 text-white outline-none focus:border-indigo-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-400 block mb-1">GitHub URL</label>
                  <input
                    type="url"
                    value={newProject.github}
                    onChange={e => setNewProject({ ...newProject, github: e.target.value })}
                    placeholder="https://github.com/..."
                    className="w-full bg-[#1A1C29] border border-gray-700 rounded-xl px-3 py-2 text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-gray-400 block mb-1">Live Demo / Video</label>
                  <input
                    type="url"
                    value={newProject.demo}
                    onChange={e => setNewProject({ ...newProject, demo: e.target.value })}
                    placeholder="https://..."
                    className="w-full bg-[#1A1C29] border border-gray-700 rounded-xl px-3 py-2 text-white outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl bg-gray-800 text-gray-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold"
                >
                  Publish Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
