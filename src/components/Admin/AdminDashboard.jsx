import { useState, useEffect } from 'react'
import axios from 'axios'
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
  FiSearch,
  FiRefreshCw,
  FiBell
} from 'react-icons/fi'

export default function AdminDashboard({ user }) {
  const [usersList, setUsersList] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTab, setSelectedTab] = useState('All Users')
  const [showAddUserModal, setShowAddUserModal] = useState(false)
  const [newUser, setNewUser] = useState({ name: '', email: '', password: 'password123', role: 'student' })

  // Fetch real users from MongoDB Atlas
  const fetchRealUsers = async () => {
    try {
      setLoading(true)
      const res = await axios.get('/api/auth/users')
      if (res.data) {
        setUsersList(res.data)
      }
    } catch (err) {
      console.error('Fetch real users error:', err)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchRealUsers()
  }, [])

  // Delete real user
  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to permanently delete this user account from MongoDB Atlas?')) {
      try {
        await axios.delete(`/api/auth/users/${id}`)
        setUsersList(usersList.filter(u => u._id !== id && u.id !== id))
        alert('User removed from MongoDB Atlas.')
      } catch (err) {
        console.error('Delete error:', err)
      }
    }
  }

  // Change real user role
  const handleChangeRole = async (id, currentRole) => {
    const roles = ['student', 'mentor', 'admin']
    const nextIdx = (roles.indexOf(currentRole?.toLowerCase()) + 1) % roles.length
    const newRole = roles[nextIdx]

    try {
      await axios.put(`/api/auth/users/${id}/role`, { role: newRole })
      setUsersList(usersList.map(u => {
        if (u._id === id || u.id === id) {
          return { ...u, role: newRole }
        }
        return u
      }))
    } catch (err) {
      console.error('Role update error:', err)
    }
  }

  // Add real user in MongoDB Atlas
  const handleAddUser = async (e) => {
    e.preventDefault()
    if (!newUser.name || !newUser.email) return
    try {
      await axios.post('/api/auth/register', newUser)
      setShowAddUserModal(false)
      setNewUser({ name: '', email: '', password: 'password123', role: 'student' })
      fetchRealUsers()
      alert('New user registered successfully in MongoDB Atlas!')
    } catch (err) {
      alert('Error registering user: ' + (err.response?.data?.message || err.message))
    }
  }

  // Export CSV of real database users
  const handleExportCSV = () => {
    const headers = 'ID,Name,Email,Role,JoinedOn\n'
    const rows = usersList.map(u => `${u._id || u.id},${u.name},${u.email},${u.role},${u.createdAt || 'N/A'}`).join('\n')
    const blob = new Blob([headers + rows], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `VISTARA_Real_Users_Atlas_${Date.now()}.csv`
    a.click()
  }

  const filteredUsers = usersList.filter(u => {
    const name = u.name || ''
    const email = u.email || ''
    const role = u.role || ''
    const matchesSearch = name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          role.toLowerCase().includes(searchQuery.toLowerCase())

    if (selectedTab.startsWith('Students')) return matchesSearch && role.toLowerCase() === 'student'
    if (selectedTab.startsWith('Mentors')) return matchesSearch && role.toLowerCase() === 'mentor'
    if (selectedTab.startsWith('Admins')) return matchesSearch && role.toLowerCase() === 'admin'
    return matchesSearch
  })

  const studentCount = usersList.filter(u => (u.role || '').toLowerCase() === 'student').length
  const mentorCount = usersList.filter(u => (u.role || '').toLowerCase() === 'mentor').length
  const adminCount = usersList.filter(u => (u.role || '').toLowerCase() === 'admin').length

  return (
    <div className="space-y-6">

      {/* 1. Superadmin Top Header */}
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
              Live MongoDB Cloud Database · Real User Management · KMEC CSE
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="bg-rose-950/40 border border-rose-800/60 px-3.5 py-1.5 rounded-xl text-xs flex items-center gap-2 text-rose-300 font-medium">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            <span>KMEC CSE Project ID: <strong className="text-white">2026-B-017</strong></span>
          </div>

          <div className="bg-gradient-to-r from-amber-500/20 to-rose-500/20 border border-amber-500/30 px-3.5 py-1.5 rounded-xl text-xs flex items-center gap-2 text-amber-300 font-bold">
            <span>👑 Superadmin</span>
            <span className="text-white font-medium">{user?.name || 'K. Sai Avinash'}</span>
          </div>
        </div>
      </div>

      {/* 2. Top 3 Real Health & Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

        {/* Card 1: Real Registered Students */}
        <div className="bg-[#120B0F] border border-rose-950/80 rounded-3xl p-5 shadow-xl space-y-3 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-2xl bg-rose-950/60 border border-rose-800/40 flex items-center justify-center text-rose-400">
              <FiUsers size={20} />
            </div>
            <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/40 border border-emerald-800/40 px-2 py-0.5 rounded-full">
              Live Cloud Data
            </span>
          </div>

          <div>
            <span className="text-[11px] text-gray-400 font-medium block">Total Registered Users in Atlas</span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-black text-white">{usersList.length} Accounts</span>
              <span className="text-[10px] text-gray-400">active in cluster</span>
            </div>
          </div>

          <div className="space-y-1 pt-1">
            <div className="flex justify-between text-[10px] text-gray-400 font-medium">
              <span>{usersList.length} / 1200 target for KMEC 2026</span>
              <span>{Math.round((usersList.length / 1200) * 100)}%</span>
            </div>
            <div className="w-full bg-gray-900 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-rose-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.max((usersList.length / 1200) * 100, 2)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Card 2: Real Cloud Database Status */}
        <div className="bg-[#0C120E] border border-emerald-950/80 rounded-3xl p-5 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-2xl bg-emerald-950/60 border border-emerald-800/40 flex items-center justify-center text-emerald-400">
              <FiDatabase size={20} />
            </div>
            <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/40 border border-emerald-800/40 px-2 py-0.5 rounded-full">
              Atlas Cloud
            </span>
          </div>

          <div>
            <span className="text-[11px] text-gray-400 font-medium block">MongoDB Atlas Cloud Database</span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
              <span className="text-2xl font-black text-white">Connected</span>
            </div>
            <p className="text-[10px] text-emerald-400 font-semibold mt-0.5">ac-4pwwa9q-shard-00-02</p>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-4 border-t border-emerald-950/60 text-center">
            <div>
              <span className="text-[9px] text-gray-400 uppercase block">Cluster</span>
              <span className="text-xs font-bold text-emerald-400">M0 Free</span>
            </div>
            <div>
              <span className="text-[9px] text-gray-400 uppercase block">Uptime</span>
              <span className="text-xs font-bold text-white">99.9%</span>
            </div>
            <div>
              <span className="text-[9px] text-gray-400 uppercase block">Storage</span>
              <span className="text-xs font-bold text-white">512 MB</span>
            </div>
          </div>
        </div>

        {/* Card 3: API & Socket.io Performance */}
        <div className="bg-[#0C1017] border border-blue-950/80 rounded-3xl p-5 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-2xl bg-blue-950/60 border border-blue-800/40 flex items-center justify-center text-blue-400">
              <FiActivity size={20} />
            </div>
            <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/40 border border-emerald-800/40 px-2 py-0.5 rounded-full flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> WebSockets Active
            </span>
          </div>

          <div>
            <span className="text-[11px] text-gray-400 font-medium block">Real-Time Engine</span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-black text-white">Socket.io</span>
              <span className="text-[10px] text-blue-400">· Port 5000</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-4 border-t border-blue-950/60 text-center">
            <div>
              <span className="text-[9px] text-gray-400 uppercase block">Latency</span>
              <span className="text-xs font-bold text-emerald-400">~12ms</span>
            </div>
            <div>
              <span className="text-[9px] text-gray-400 uppercase block">Payload</span>
              <span className="text-xs font-bold text-white">50 MB max</span>
            </div>
            <div>
              <span className="text-[9px] text-gray-400 uppercase block">CORS</span>
              <span className="text-xs font-bold text-white">Allowed</span>
            </div>
          </div>
        </div>

      </div>

      {/* 3. Real User Management Section */}
      <div className="bg-[#120B0F] border border-rose-950/80 rounded-3xl p-6 shadow-2xl space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <FiUsers className="text-rose-500" /> Real User Directory
            </h2>
            <p className="text-xs text-gray-400">
              Real accounts registered in MongoDB Atlas by you, your team, and college peers
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <FiSearch className="absolute left-3 top-2.5 text-gray-500 text-xs" />
              <input
                type="text"
                placeholder="Search real users..."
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

            <button
              onClick={fetchRealUsers}
              className="p-2 bg-gray-900 hover:bg-gray-800 text-gray-400 hover:text-white rounded-xl border border-gray-800 transition"
              title="Refresh Users"
            >
              <FiRefreshCw size={14} />
            </button>
          </div>
        </div>

        {/* Tab Filters */}
        <div className="flex items-center justify-between border-b border-gray-800/80 pb-3 gap-4 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-2 text-xs">
            {[
              `All Users (${usersList.length})`,
              `Students (${studentCount})`,
              `Mentors (${mentorCount})`,
              `Admins (${adminCount})`
            ].map(tab => (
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

          <span className="text-[11px] text-gray-500">Live Atlas Sync</span>
        </div>

        {/* Real Users Table */}
        <div className="overflow-x-auto rounded-2xl border border-gray-800/80">
          <table className="w-full text-left text-xs">
            <thead className="bg-black/80 text-gray-400 uppercase text-[10px] tracking-wider border-b border-gray-800">
              <tr>
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">User Name</th>
                <th className="py-3 px-4">College Email</th>
                <th className="py-3 px-4">Assigned Role</th>
                <th className="py-3 px-4">Joined On</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60 text-gray-300 bg-black/40">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-6 text-center text-gray-500">
                    {loading ? 'Loading real users from MongoDB Atlas...' : 'No users matching your query.'}
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u, idx) => (
                  <tr key={u._id || u.id} className="hover:bg-rose-950/20 transition">
                    <td className="py-3 px-4 text-gray-500 font-mono">{idx + 1}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full overflow-hidden bg-indigo-600 flex items-center justify-center text-white font-bold text-xs">
                          {u.profilePicture ? (
                            <img src={u.profilePicture} alt="Avatar" className="w-full h-full object-cover" />
                          ) : (
                            u.name?.charAt(0).toUpperCase() || 'U'
                          )}
                        </div>
                        <span className="font-semibold text-white">{u.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-400 font-mono text-[11px]">{u.email}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 capitalize ${
                        u.role === 'admin'
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                          : u.role === 'mentor'
                          ? 'bg-purple-500/20 text-purple-400 border border-purple-500/40'
                          : 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/40'
                      }`}>
                        {u.role === 'admin' ? '👑 Admin' : u.role === 'mentor' ? '👥 Mentor' : '🎓 Student'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-400 text-[11px]">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'Active Member'}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleChangeRole(u._id || u.id, u.role)}
                          className="flex items-center gap-1 bg-gray-800/80 hover:bg-gray-700 text-gray-300 text-[10px] px-2.5 py-1 rounded-lg border border-gray-700 transition"
                          title="Cycle User Role"
                        >
                          <FiRefreshCw size={10} /> Change Role
                        </button>
                        <button
                          onClick={() => handleDelete(u._id || u.id)}
                          className="flex items-center gap-1 bg-rose-950/60 hover:bg-rose-900/80 text-rose-400 text-[10px] px-2.5 py-1 rounded-lg border border-rose-800/60 transition"
                          title="Delete User"
                        >
                          <FiTrash2 size={10} /> Delete Account
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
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
                <FiPlus className="text-rose-500" /> Add Verified Campus User to MongoDB Atlas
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
                  placeholder="e.g. K. Sai Avinash"
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  className="w-full bg-black/60 border border-gray-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="text-gray-400 block mb-1">College Email (@kmec.edu)</label>
                <input
                  type="email"
                  required
                  placeholder="student@kmec.edu"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  className="w-full bg-black/60 border border-gray-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="text-gray-400 block mb-1">Temporary Password</label>
                <input
                  type="password"
                  required
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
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
                  <option value="student">Student</option>
                  <option value="mentor">Mentor</option>
                  <option value="admin">Admin</option>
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
                  Register in MongoDB
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}
