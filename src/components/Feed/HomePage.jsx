import { useState } from 'react'
import {
  FiHome,
  FiUser,
  FiUsers,
  FiBriefcase,
  FiFileText,
  FiShield,
  FiLogOut,
  FiBell,
  FiTrendingUp,
  FiAward,
  FiExternalLink,
  FiMessageSquare
} from 'react-icons/fi'
import Feed from './Feed'
import ProfilePage from '../Profile/ProfilePage'
import ConnectionsPage from '../Connections/ConnectionsPage'
import ResumePage from '../Resume/ResumePage'
import AdminDashboard from '../Admin/AdminDashboard'
import JobsPage from '../Jobs/JobsPage'
import MessagesPage from '../Messages/MessagesPage'

import SearchBar from '../Search/SearchBar'

export default function HomePage({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('home')

  const navItems = [
    { id: 'home', label: 'Feed', icon: FiHome },
    { id: 'profile', label: 'Profile', icon: FiUser },
    { id: 'connections', label: 'Network', icon: FiUsers },
    { id: 'messages', label: 'Messaging', icon: FiMessageSquare },
    { id: 'jobs', label: 'Jobs & Internships', icon: FiBriefcase },
    { id: 'resume', label: 'Resume', icon: FiFileText },
  ]

  // Add Admin tab if user is admin
  if (user?.role === 'admin' || user?.email?.toLowerCase().includes('avinash')) {
    navItems.push({ id: 'admin', label: 'Admin Panel', icon: FiShield })
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <Feed user={user} />
      case 'profile':
        return <ProfilePage user={user} />
      case 'connections':
        return <ConnectionsPage user={user} />
      case 'messages':
        return <MessagesPage user={user} />
      case 'jobs':
        return <JobsPage user={user} />
      case 'resume':
        return <ResumePage user={user} />
      case 'admin':
        return <AdminDashboard user={user} />
      default:
        return <Feed user={user} />
    }
  }

  return (
    <div className="min-h-screen bg-black text-white flex justify-center">
      <div className="w-full max-w-7xl flex">

        {/* 1. Left Column: Twitter / X Style Nav Sidebar */}
        <aside className="w-20 xl:w-64 fixed left-0 top-0 h-full bg-black border-r border-gray-800 flex flex-col justify-between py-6 px-3 xl:px-6 z-20">
          <div className="space-y-6">
            {/* Logo */}
            <div className="flex items-center gap-3 px-2">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-extrabold text-xl shadow-lg">
                V
              </div>
              <div className="hidden xl:block">
                <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                  VISTARA
                </h1>
                <p className="text-[10px] text-gray-400 tracking-wider uppercase font-semibold">
                  KMEC CSE 2026
                </p>
              </div>
            </div>

            {/* Navigation Buttons */}
            <nav className="space-y-1.5">
              {navItems.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`w-full flex items-center gap-4 px-3 xl:px-4 py-3 rounded-2xl text-sm font-semibold transition ${
                    activeTab === id
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                      : 'text-gray-400 hover:bg-gray-900 hover:text-white'
                  }`}
                >
                  <Icon size={22} className="flex-shrink-0" />
                  <span className="hidden xl:inline">{label}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* User Profile Card & Logout */}
          <div className="border-t border-gray-800/80 pt-4">
            <div className="flex items-center gap-3 px-1 xl:px-2 mb-3">
              <div className="w-10 h-10 rounded-full overflow-hidden bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow flex-shrink-0">
                {user?.profilePicture ? (
                  <img src={user.profilePicture} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  user?.name?.charAt(0).toUpperCase() || 'U'
                )}
              </div>
              <div className="hidden xl:block min-w-0 flex-1">
                <p className="text-white text-xs font-semibold truncate">{user?.name}</p>
                <p className="text-gray-500 text-[10px] truncate">{user?.email}</p>
              </div>
            </div>
            <button
              onClick={onLogout}
              className="w-full flex items-center justify-center xl:justify-start gap-3 px-3 xl:px-4 py-2.5 rounded-xl text-xs font-medium text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition"
            >
              <FiLogOut size={18} />
              <span className="hidden xl:inline">Log out</span>
            </button>
          </div>
        </aside>

        {/* 2. Center Column: Main Interactive Content */}
        <main className="ml-20 xl:ml-64 flex-1 min-h-screen border-r border-gray-800 max-w-2xl px-4 py-6">
          {/* Top Sticky Header */}
          <header className="sticky top-0 z-30 bg-black/90 backdrop-blur-md border-b border-gray-800 pb-3 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white capitalize">
                {activeTab === 'home' ? 'Home Feed' : activeTab}
              </h2>
              <p className="text-xs text-gray-500">Keshav Memorial Engineering College Network</p>
            </div>

            <div className="flex items-center gap-3 flex-1 sm:max-w-xs justify-end">
              <SearchBar onNavigate={setActiveTab} user={user} />
              <button className="text-gray-400 hover:text-white p-2 rounded-full hover:bg-gray-800 transition flex-shrink-0">
                <FiBell size={20} />
              </button>
            </div>
          </header>

          {/* Module Content */}
          {renderContent()}
        </main>

        {/* 3. Right Column: LinkedIn Style Widgets */}
        <aside className="hidden lg:block w-80 p-6 space-y-6">

          {/* VISTARA Score Card */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 shadow">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                VISTARA Index
              </span>
              <FiAward className="text-yellow-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white">88</span>
              <span className="text-xs text-gray-400">/ 100 Rank</span>
            </div>
            <p className="text-xs text-indigo-400 mt-2 font-medium">
              Profile strength: Top 5% in KMEC CSE
            </p>
            <div className="w-full bg-gray-800 h-2 rounded-full mt-3 overflow-hidden">
              <div className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full w-[88%]" />
            </div>
          </div>

          {/* Trending Tech Topics */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 shadow">
            <h3 className="text-white font-semibold text-sm flex items-center gap-2 mb-3">
              <FiTrendingUp className="text-indigo-400" /> Trending in Tech
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <p className="text-gray-400">#FullStackWeb</p>
                <p className="text-white font-medium">React 19 & Tailwind v4 Ecosystem</p>
                <span className="text-[10px] text-gray-500">2.4k posts</span>
              </div>
              <div className="border-t border-gray-800/80 pt-2">
                <p className="text-gray-400">#KMECPlacements</p>
                <p className="text-white font-medium">Campus Placement Drive 2026</p>
                <span className="text-[10px] text-gray-500">1.8k posts</span>
              </div>
              <div className="border-t border-gray-800/80 pt-2">
                <p className="text-gray-400">#MERNStack</p>
                <p className="text-white font-medium">MongoDB Atlas Cloud Scaling</p>
                <span className="text-[10px] text-gray-500">980 posts</span>
              </div>
            </div>
          </div>

          {/* Project Credits */}
          <div className="p-4 rounded-2xl bg-gray-950 border border-gray-800 text-[11px] text-gray-500 space-y-1">
            <p className="font-semibold text-gray-400">Major Project: VISTARA</p>
            <p>Developed by: Avinash · Jeetaj · Anil</p>
            <p>Project Guide: Mrs. N. Malathi</p>
            <p className="pt-2 text-gray-600">Keshav Memorial Engineering College © 2026</p>
          </div>

        </aside>

      </div>
    </div>
  )
}
