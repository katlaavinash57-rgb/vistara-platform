import { useState } from 'react'
import {
  FiShield,
  FiUsers,
  FiActivity,
  FiDatabase,
  FiTrash2,
  FiCheck,
  FiX,
  FiPlus,
  FiDownload,
  FiFilter,
  FiSearch,
  FiRefreshCw,
  FiCheckCircle,
  FiLock,
  FiBell
} from 'react-icons/fi'

const INITIAL_USERS = [
  {
    id: 1,
    name: 'K. Sai Avinash',
    email: 'avinash.22cse@kmec.edu.in',
    role: 'Superadmin',
    status: 'Active',
    verified: true,
    joinedOn: '10 Sep 2026',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80'
  },
  {
    id: 2,
    name: 'A. Jeetaj',
    email: 'jeetaj.22cse@kmec.edu.in',
    role: 'Student',
    status: 'Active',
    verified: true,
    joinedOn: '28 Sep 2026',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=120&q=80'
  },
  {
    id: 3,
    name: 'V. Anil',
    email: 'anil.22cse@kmec.edu.in',
    role: 'Student',
    status: 'Active',
    verified: true,
    joinedOn: '28 Sep 2026',
    avatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?auto=format&fit=crop&w=120&q=80'
  },
  {
    id: 4,
    name: 'S. Manisha',
    email: 'manisha.21cse@kmec.edu.in',
    role: 'Mentor',
    status: 'Active',
    verified: true,
    joinedOn: '27 Sep 2026',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80'
  },
  {
    id: 5,
    name: 'N. Malathi',
    email: 'malathi@kmec.edu.in',
    role: 'Mentor',
    status: 'Active',
    verified: true,
    joinedOn: '25 Sep 2026',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80'
  },
  {
    id: 6,
    name: 'R. Karthik',
    email: 'karthik.22cse@kmec.edu.in',
    role: 'Student',
    status: 'Active',
    verified: true,
    joinedOn: '24 Sep 2026',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=120&q=80'
  },
  {
    id: 7,
    name: 'P. Harshitha',
    email: 'harshitha.22cse@kmec.edu.in',
    role: 'Student',
    status: 'Active',
    verified: true,
    joinedOn: '24 Sep 2026',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80'
  },
  {
    id: 8,
    name: 'B. Sreekar',
    email: 'sreekar.22cse@kmec.edu.in',
    role: 'Student',
    status: 'Active',
    verified: true,
    joinedOn: '23 Sep 2026',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80'
  },
  {
    id: 9,
    name: 'M. Rohan',
    email: 'rohan.22cse@kmec.edu.in',
    role: 'Admin',
    status: 'Active',
    verified: true,
    joinedOn: '22 Sep 2026',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80'
  },
  {
    id: 10,
    name: 'D. Priyanka',
    email: 'priyanka.22cse@kmec.edu.in',
    role: 'Student',
    status: 'Active',
    verified: true,
    joinedOn: '21 Sep 2026',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=120&q=80'
  }
]

export default function AdminDashboard({ user }) {
  const [usersList, setUsersList] = useState(INITIAL_USERS)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTab, setSelectedTab] = useState('All Users')
  const [showAddUserModal, setShowAddUserModal] = useState(false)
  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'Student' })

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to permanently delete this user account from MongoDB Atlas?')) {
      setUsersList(usersList.filter(u => u.id !== id))
    }
  }

  const handleChangeRole = (id) => {
    const roles = ['Student', 'Mentor', 'Admin', 'Superadmin']
    setUsersList(usersList.map(u => {
      if (u.id === id) {
        const nextIdx = (roles.indexOf(u.role) + 1) % roles.length
        return { ...u, role: roles[nextIdx] }
      }
      return u
    }))
  }

  const handleAddUser = (e) => {
    e.preventDefault()
    if (!newUser.name || !newUser.email) return
    const created = {
      id: Date.now(),
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      status: 'Active',
      verified: true,
      joinedOn: 'Today',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80'
    }
    setUsersList([created, ...usersList])
    setShowAddUserModal(false)
    setNewUser({ name: '', email: '', role: 'Student' })
  }

  const handleExportCSV = () => {
    const headers = 'ID,Name,Email,Role,Status,JoinedOn\n'
    const rows = usersList.map(u => `${u.id},${u.name},${u.email},${u.role},${u.status},${u.joinedOn}`).join('\n')
    const blob = new Blob([headers + rows], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `VISTARA_Users_Export_${Date.now()}.csv`
    a.click()
  }

  const filteredUsers = usersList.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          u.role.toLowerCase().includes(searchQuery.toLowerCase())
    if (selectedTab === 'Students (58)') return matchesSearch && u.role === 'Student'
    if (selectedTab === 'Mentors (4)') return matchesSearch && u.role === 'Mentor'
    if (selectedTab === 'Admins (2)') return matchesSearch && (u.role === 'Admin' || u.role === 'Superadmin')
    return matchesSearch
  })

  return (
    <div className="space-y-6">

      {/* 1. Superadmin Top Header (Matches media_1790720291884.png) */}
      <div className="bg-[#120B0F] border border-rose-900/50 rounded-3xl p-5 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-600 to-red-700 flex items-center justify-center text-white shadow-lg shadow-rose-900/30 flex-shrink-0">
            <FiShield size={24} />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-white flex items-center gap-2">
              VISTARA <span className="text-rose-500 font-bold">Administration Control</span>
            </h1>
            <p className="text-gray-400 text-xs">
              Manage Users · Monitor Platform · Ensure Safe & Verified Student Network
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="bg-rose-950/40 border border-rose-800/60 px-3.5 py-1.5 rounded-xl text-xs flex items-center gap-2 text-rose-300 font-medium">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            <span>KMEC CSE Project ID: <strong className="text-white">2026-B-017</strong></span>
          </div>

          <div className="bg-gradient-to-r from-amber-500/20 to-rose-500/20 border border-amber-500/30 px-3.5 py-1.5 rounded-xl text-xs flex items-center gap-2 text-amber-300 font-bold">
            <span>👑 Superadmin Mode</span>
            <span className="text-white font-medium">{user?.name || 'K. Sai Avinash'}</span>
          </div>

          <div className="relative">
            <button className="p-2 rounded-xl bg-gray-900 border border-gray-800 text-gray-400 hover:text-white">
              <FiBell size={16} />
              <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                12
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Top 3 Health & Status Cards (Matches media_1790720291884.png) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

        {/* Card 1: Total Registered Students */}
        <div className="bg-[#120B0F] border border-rose-950/80 rounded-3xl p-5 shadow-xl space-y-3 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-2xl bg-rose-950/60 border border-rose-800/40 flex items-center justify-center text-rose-400">
              <FiUsers size={20} />
            </div>
            <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/40 border border-emerald-800/40 px-2 py-0.5 rounded-full">
              ↑ +18%
            </span>
          </div>

          <div>
            <span className="text-[11px] text-gray-400 font-medium block">Total Registered Students</span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-black text-white">64 Active</span>
              <span className="text-[10px] text-gray-400">from last 30 days</span>
            </div>
          </div>

          {/* Glowing Red Sparkline SVG */}
          <div className="h-10 w-full overflow-hidden">
            <svg className="w-full h-full" viewBox="0 0 200 40">
              <defs>
                <linearGradient id="roseGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#e11d48" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#e11d48" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0 35 Q30 30 60 25 T120 15 T160 20 T200 5 L200 40 L0 40 Z"
                fill="url(#roseGradient)"
              />
              <path
                d="M0 35 Q30 30 60 25 T120 15 T160 20 T200 5"
                fill="none"
                stroke="#e11d48"
                strokeWidth="2"
              />
            </svg>
          </div>

          {/* Progress to Target */}
          <div className="space-y-1 pt-1">
            <div className="flex justify-between text-[10px] text-gray-400 font-medium">
              <span>64 / 1200 target</span>
              <span>5%</span>
            </div>
            <div className="w-full bg-gray-900 h-1.5 rounded-full overflow-hidden">
              <div className="bg-rose-600 h-full w-[5%] rounded-full" />
            </div>
          </div>
        </div>

        {/* Card 2: Cloud Database Status */}
        <div className="bg-[#0C120E] border border-emerald-950/80 rounded-3xl p-5 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-2xl bg-emerald-950/60 border border-emerald-800/40 flex items-center justify-center text-emerald-400">
              <FiDatabase size={20} />
            </div>
            <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/40 border border-emerald-800/40 px-2 py-0.5 rounded-full">
              M0 Cluster
            </span>
          </div>

          <div>
            <span className="text-[11px] text-gray-400 font-medium block">Cloud Database Status</span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
              <span className="text-2xl font-black text-white">Connected</span>
            </div>
            <p className="text-[10px] text-emerald-400 font-semibold mt-0.5">MongoDB Atlas · Shard 00-02</p>
          </div>

          {/* Metrics summary */}
          <div className="grid grid-cols-3 gap-2 pt-4 border-t border-emerald-950/60 text-center">
            <div>
              <span className="text-[9px] text-gray-400 uppercase block">Database</span>
              <span className="text-xs font-bold text-emerald-400">Connected</span>
            </div>
            <div>
              <span className="text-[9px] text-gray-400 uppercase block">Uptime</span>
              <span className="text-xs font-bold text-white">99.9%</span>
            </div>
            <div>
              <span className="text-[9px] text-gray-400 uppercase block">Data Size</span>
              <span className="text-xs font-bold text-white">128 MB</span>
            </div>
          </div>
        </div>

        {/* Card 3: API Health & Performance */}
        <div className="bg-[#0C1017] border border-blue-950/80 rounded-3xl p-5 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-2xl bg-blue-950/60 border border-blue-800/40 flex items-center justify-center text-blue-400">
              <FiActivity size={20} />
            </div>
            <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/40 border border-emerald-800/40 px-2 py-0.5 rounded-full flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Healthy
            </span>
          </div>

          <div>
            <span className="text-[11px] text-gray-400 font-medium block">API Health & Performance</span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-black text-white">1,420 req/h</span>
              <span className="text-[10px] text-blue-400">· 18ms latency</span>
            </div>
          </div>

          {/* Blue Waveform Graph */}
          <div className="h-10 w-full overflow-hidden">
            <svg className="w-full h-full" viewBox="0 0 200 40">
              <path
                d="M0 25 L20 28 L40 18 L60 24 L80 12 L100 28 L120 16 L140 22 L160 14 L180 20 L200 18"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2"
              />
            </svg>
          </div>

          {/* Metrics summary */}
          <div className="grid grid-cols-3 gap-2 pt-1 border-t border-blue-950/60 text-center">
            <div>
              <span className="text-[9px] text-gray-400 uppercase block">Success</span>
              <span className="text-xs font-bold text-emerald-400">99.7%</span>
            </div>
            <div>
              <span className="text-[9px] text-gray-400 uppercase block">Error Rate</span>
              <span className="text-xs font-bold text-gray-400">0.3%</span>
            </div>
            <div>
              <span className="text-[9px] text-gray-400 uppercase block">Response</span>
              <span className="text-xs font-bold text-white">18ms</span>
            </div>
          </div>
        </div>

      </div>

      {/* 3. Main User Management Section (Matches media_1790720291884.png) */}
      <div className="bg-[#120B0F] border border-rose-950/80 rounded-3xl p-6 shadow-2xl space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <FiUsers className="text-rose-500" /> User Management
            </h2>
            <p className="text-xs text-gray-400">
              Manage all registered students, mentors and administrators on VISTARA
            </p>
          </div>

          {/* Search, Filter, Export & Add Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <FiSearch className="absolute left-3 top-2.5 text-gray-500 text-xs" />
              <input
                type="text"
                placeholder="Search by name, email, role..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-black/60 border border-gray-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-rose-500 w-56"
              />
            </div>

            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 bg-gray-900 hover:bg-gray-800 text-gray-300 border border-gray-800 text-xs font-semibold px-3 py-1.5 rounded-xl transition"
            >
              <FiDownload size={13} /> Export CSV
            </button>

            <button
              onClick={() => setShowAddUserModal(true)}
              className="flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-4 py-1.5 rounded-xl transition shadow shadow-rose-600/30"
            >
              <FiPlus size={14} /> Add User
            </button>
          </div>
        </div>

        {/* Tab Filters */}
        <div className="flex items-center justify-between border-b border-gray-800/80 pb-3 gap-4 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-2 text-xs">
            {['All Users (64)', 'Students (58)', 'Mentors (4)', 'Admins (2)'].map(tab => (
              <button
                key={tab}
                onClick={() => setSelectedTab(tab)}
                className={`px-3 py-1.5 rounded-xl font-semibold transition ${
                  selectedTab === tab
                    ? 'bg-rose-600 text-white shadow shadow-rose-600/20'
                    : 'bg-black/40 text-gray-400 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <span className="text-[11px] text-gray-500 whitespace-nowrap">Sort by: <strong className="text-gray-300">Newest First ▾</strong></span>
        </div>

        {/* Users Table */}
        <div className="overflow-x-auto rounded-2xl border border-gray-800/80">
          <table className="w-full text-left text-xs">
            <thead className="bg-black/80 text-gray-400 uppercase text-[10px] tracking-wider border-b border-gray-800">
              <tr>
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4">College Email</th>
                <th className="py-3 px-4">Assigned Role</th>
                <th className="py-3 px-4">Account Status</th>
                <th className="py-3 px-4">Joined On</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60 text-gray-300 bg-black/40">
              {filteredUsers.map((u, idx) => (
                <tr key={u.id} className="hover:bg-rose-950/20 transition">
                  <td className="py-3 px-4 text-gray-500 font-mono">{idx + 1}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <img src={u.avatar} alt="Avatar" className="w-7 h-7 rounded-full object-cover border border-gray-700" />
                      <span className="font-semibold text-white">{u.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-gray-400 font-mono text-[11px]">{u.email}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 ${
                      u.role === 'Superadmin'
                        ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                        : u.role === 'Admin'
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                        : u.role === 'Mentor'
                        ? 'bg-purple-500/20 text-purple-400 border border-purple-500/40'
                        : 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/40'
                    }`}>
                      {u.role === 'Superadmin' ? '👑' : u.role === 'Admin' ? '🛡️' : u.role === 'Mentor' ? '👥' : '🎓'}
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5">
                      <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full text-[10px] font-bold">
                        Active
                      </span>
                      <span className="bg-blue-500/20 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded-full text-[10px] font-bold">
                        Verified
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-gray-400 text-[11px]">{u.joinedOn}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => handleChangeRole(u.id)}
                        className="flex items-center gap-1 bg-gray-800/80 hover:bg-gray-700 text-gray-300 text-[10px] px-2.5 py-1 rounded-lg border border-gray-700 transition"
                        title="Cycle User Role"
                      >
                        <FiRefreshCw size={10} /> Change Role
                      </button>
                      <button
                        onClick={() => handleDelete(u.id)}
                        className="flex items-center gap-1 bg-rose-950/60 hover:bg-rose-900/80 text-rose-400 text-[10px] px-2.5 py-1 rounded-lg border border-rose-800/60 transition"
                        title="Delete User"
                      >
                        <FiTrash2 size={10} /> Delete Account
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal */}
      {showAddUserModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#120B0F] border border-rose-900/60 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FiPlus className="text-rose-500" /> Add Verified Campus User
              </h3>
              <button onClick={() => setShowAddUserModal(false)} className="text-gray-400 hover:text-white">
                <FiX size={18} />
              </button>
            </div>

            <form onSubmit={handleAddUser} className="space-y-3.5 text-xs">
              <div>
                <label className="text-gray-400 block mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Chandra"
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  className="w-full bg-black/60 border border-gray-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="text-gray-400 block mb-1">College Email (@kmec.edu.in)</label>
                <input
                  type="email"
                  required
                  placeholder="ramesh.22cse@kmec.edu.in"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  className="w-full bg-black/60 border border-gray-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="text-gray-400 block mb-1">Role Assignment</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                  className="w-full bg-black/60 border border-gray-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                >
                  <option value="Student">Student</option>
                  <option value="Mentor">Mentor</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-3 border-t border-gray-800">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="px-4 py-2 rounded-xl text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-5 py-2 rounded-xl transition shadow"
                >
                  Register User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}
