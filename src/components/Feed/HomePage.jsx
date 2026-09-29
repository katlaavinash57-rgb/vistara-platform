import { useState } from 'react'
import { FiHome, FiUser, FiUsers, FiBriefcase, FiFileText, FiSettings, FiLogOut, FiBell } from 'react-icons/fi'
import Feed from '../Feed/Feed'
import ProfilePage from '../Profile/ProfilePage'
import ConnectionsPage from '../Connections/ConnectionsPage'

export default function HomePage({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('home')

  const navItems = [
    { id: 'home', label: 'Home', icon: FiHome },
    { id: 'profile', label: 'Profile', icon: FiUser },
    { id: 'connections', label: 'Network', icon: FiUsers },
    { id: 'jobs', label: 'Jobs', icon: FiBriefcase },
    { id: 'resume', label: 'Resume', icon: FiFileText },
  ]

  const renderContent = () => {
    switch (activeTab) {
      case 'home': return <Feed user={user} />
      case 'profile': return <ProfilePage user={user} />
      case 'connections': return <ConnectionsPage user={user} />
      default: return (
        <div className="flex items-center justify-center h-96">
          <p className="text-gray-500 text-lg">Coming Soon...</p>
        </div>
      )
    }
  }

  return (
    <div className="min-h-screen bg-black flex">

      {/* Left Sidebar */}
      <div className="w-64 fixed left-0 top-0 h-full bg-gray-950 border-r border-gray-800 flex flex-col py-6 px-4">

        {/* Logo */}
        <div className="mb-8 px-2">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            VISTARA
          </h1>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 space-y-1">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                activeTab === id
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <Icon size={20} />
              {label}
            </button>
          ))}
        </nav>

        {/* User + Logout */}
        <div className="border-t border-gray-800 pt-4">
          <div className="flex items-center gap-3 px-2 mb-3">
            <div className="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">{user?.name}</p>
              <p className="text-gray-500 text-xs truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-2 rounded-xl text-sm text-gray-400 hover:bg-gray-800 hover:text-red-400 transition"
          >
            <FiLogOut size={18} />
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="ml-64 flex-1 min-h-screen">

        {/* Top Bar */}
        <div className="sticky top-0 z-10 bg-black/80 backdrop-blur border-b border-gray-800 px-6 py-4 flex items-center justify-between">
          <h2 className="text-white font-semibold capitalize">{activeTab === 'home' ? 'Feed' : activeTab}</h2>
          <button className="text-gray-400 hover:text-white transition">
            <FiBell size={22} />
          </button>
        </div>

        {/* Page Content */}
        <div className="max-w-2xl mx-auto px-4 py-6">
          {renderContent()}
        </div>
      </div>

    </div>
  )
}
