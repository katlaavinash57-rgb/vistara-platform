import { useState } from 'react'
import { FiShield, FiUsers, FiActivity, FiDatabase, FiTrash2, FiCheck, FiX } from 'react-icons/fi'

export default function AdminDashboard({ user }) {
  const [usersList, setUsersList] = useState([
    { id: '1', name: 'K. Sai Avinash', email: 'avinash@kmec.edu', role: 'admin', status: 'Active' },
    { id: '2', name: 'A. Jeetaj', email: 'jeetaj@kmec.edu', role: 'student', status: 'Active' },
    { id: '3', name: 'V. Anil', email: 'anil@kmec.edu', role: 'student', status: 'Active' },
    { id: '4', name: 'Mrs. N. Malathi', email: 'malathi@kmec.edu', role: 'mentor', status: 'Active' },
    { id: '5', name: 'Test Student', email: 'test@kmec.edu', role: 'student', status: 'Pending Review' },
  ])

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this user?')) {
      setUsersList(usersList.filter(u => u.id !== id))
    }
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <FiShield className="text-red-500" /> VISTARA Administration Control
            </h2>
            <p className="text-gray-400 text-xs mt-1">
              KMEC CSE Project ID: 2026-B-017 · Access Granted for Administrator: {user?.name}
            </p>
          </div>
          <span className="text-xs bg-red-500/20 text-red-400 border border-red-500/30 px-3 py-1 rounded-full font-bold uppercase">
            Admin Mode
          </span>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-indigo-400 mb-2">
            <span className="text-xs font-semibold text-gray-400">Total Registered Users</span>
            <FiUsers size={18} />
          </div>
          <span className="text-2xl font-bold text-white">{usersList.length + 48}</span>
          <p className="text-[11px] text-green-400 mt-1">↑ 14% this week</p>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-purple-400 mb-2">
            <span className="text-xs font-semibold text-gray-400">Platform REST Activity</span>
            <FiActivity size={18} />
          </div>
          <span className="text-2xl font-bold text-white">1,420 req/h</span>
          <p className="text-[11px] text-indigo-400 mt-1">Healthy latency ~18ms</p>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-pink-400 mb-2">
            <span className="text-xs font-semibold text-gray-400">Database Storage</span>
            <FiDatabase size={18} />
          </div>
          <span className="text-2xl font-bold text-white">MongoDB Cloud</span>
          <p className="text-[11px] text-gray-400 mt-1">M0 Free Tier Cluster</p>
        </div>
      </div>

      {/* User Management Table */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden shadow">
        <div className="px-6 py-4 border-b border-gray-800">
          <h3 className="text-white font-semibold text-sm">Platform Users Directory</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-800/60 text-gray-400 uppercase">
              <tr>
                <th className="px-6 py-3">User</th>
                <th className="px-6 py-3">Email</th>
                <th className="px-6 py-3">Role</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800 text-gray-300">
              {usersList.map((u) => (
                <tr key={u.id} className="hover:bg-gray-800/30 transition">
                  <td className="px-6 py-4 font-medium text-white">{u.name}</td>
                  <td className="px-6 py-4 text-gray-400">{u.email}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                      u.role === 'admin' ? 'bg-red-500/20 text-red-400' : 'bg-indigo-500/20 text-indigo-400'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-green-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-400"></span> {u.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleDelete(u.id)}
                      className="text-red-400 hover:text-red-300 p-1.5 rounded-lg hover:bg-red-500/10 transition"
                      title="Remove User"
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  )
}
