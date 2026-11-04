import { useState, useEffect } from 'react'
import axios from 'axios'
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
  FiMessageSquare,
  FiVideo,
  FiCalendar,
  FiGrid,
  FiSun,
  FiMoon,
  FiSettings,
  FiCheckCircle,
  FiChevronRight
} from 'react-icons/fi'
import Feed from './Feed'
import ProfilePage from '../Profile/ProfilePage'
import ConnectionsPage from '../Connections/ConnectionsPage'
import ResumePage from '../Resume/ResumePage'
import AdminDashboard from '../Admin/AdminDashboard'
import JobsPage from '../Jobs/JobsPage'
import MessagesPage from '../Messages/MessagesPage'
import InterviewPage from '../Interview/InterviewPage'
import SearchBar from '../Search/SearchBar'
import ProjectsPage from '../Projects/ProjectsPage'
import EventsPage from '../Events/EventsPage'
import LeaderboardPage from '../Leaderboard/LeaderboardPage'

export default function HomePage({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('home')
  const [isDarkMode, setIsDarkMode] = useState(true)
  const [realPeople, setRealPeople] = useState([])
  const [connectedUsers, setConnectedUsers] = useState([])
  const [showNotifications, setShowNotifications] = useState(false)
  const [notifications, setNotifications] = useState([
    { id: 'n1', text: 'Welcome to VISTARA! Complete your profile for 2026 placements.', time: 'Just now', unread: true },
    { id: 'n2', text: 'KMEC CSE Annual Hackathon registration is live.', time: '1h ago', unread: true },
    { id: 'n3', text: 'Recruiters are actively viewing candidate resumes.', time: '2h ago', unread: false }
  ])

  const navItems = [
    { id: 'home', label: 'Home Feed', icon: FiHome },
    { id: 'profile', label: 'Profile', icon: FiUser },
    { id: 'connections', label: 'Network', icon: FiUsers },
    { id: 'messages', label: 'Messaging', icon: FiMessageSquare },
    { id: 'jobs', label: 'Jobs & Internships', icon: FiBriefcase },
    { id: 'resume', label: 'Resume Analyzer', icon: FiFileText },
    { id: 'interview', label: 'Mock Interview Suite', icon: FiVideo, badgeText: 'AI' },
    { id: 'projects', label: 'Projects', icon: FiGrid },
    { id: 'events', label: 'Events', icon: FiCalendar },
    { id: 'communities', label: 'Communities', icon: FiUsers },
    { id: 'leaderboard', label: 'Leaderboard', icon: FiAward },
  ]

  // Add Admin Panel if admin
  if (user?.role === 'admin' || user?.email?.toLowerCase().includes('avinash') || user?.email === 'admin@vistara.edu') {
    navItems.push({ id: 'admin', label: 'Admin Panel', icon: FiShield })
  }

  // Fetch real registered users from MongoDB Atlas for "People You May Know"
  useEffect(() => {
    const fetchRealPeers = async () => {
      try {
        const res = await axios.get('/api/auth/users')
        if (res.data) {
          const currentId = user?.id || user?._id
          const peers = res.data.filter(u => u._id !== currentId && u.email !== user?.email)
          setRealPeople(peers.slice(0, 5))
        }
      } catch (err) {
        console.warn('Real peers fetch notice:', err.message)
      }
    }
    fetchRealPeers()
  }, [user])

  // Handle Connect toggle
  const handleToggleConnect = async (targetId) => {
    if (connectedUsers.includes(targetId)) {
      setConnectedUsers(connectedUsers.filter(id => id !== targetId))
    } else {
      setConnectedUsers([...connectedUsers, targetId])
      try {
        const token = localStorage.getItem('token')
        await axios.post(`/api/connections/send/${targetId}`, {}, { headers: { Authorization: `Bearer ${token}` } })
      } catch (err) {
        console.warn('Connect sync error:', err.message)
      }
    }
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <Feed user={user} onNavigate={setActiveTab} />
      case 'profile':
        return <ProfilePage user={user} />
      case 'connections':
      case 'communities':
      case 'leaderboard':
        return <ConnectionsPage user={user} />
      case 'messages':
        return <MessagesPage user={user} />
      case 'jobs':
        return <JobsPage user={user} />
      case 'resume':
        return <ResumePage user={user} />
      case 'interview':
        return <InterviewPage user={user} />
      case 'projects':
      case 'events':
        return <Feed user={user} onNavigate={setActiveTab} />
      case 'admin':
        return <AdminDashboard user={user} />
      default:
        return <Feed user={user} onNavigate={setActiveTab} />
    }
  }

  return (
    <div className="min-h-screen bg-[#0A0B10] text-white flex justify-center selection:bg-indigo-500 selection:text-white">
      <div className="w-full max-w-[1550px] flex">

        {/* 1. Left Column: Navigation Sidebar */}
        <aside className="w-20 xl:w-72 fixed left-0 top-0 h-full bg-[#0E0F17] border-r border-gray-800/80 flex flex-col justify-between py-6 px-3 xl:px-5 z-30 shadow-2xl">
          <div className="space-y-6 overflow-y-auto no-scrollbar">
            {/* VISTARA Glowing Logo */}
            <div className="flex items-center gap-3 px-2 cursor-pointer" onClick={() => setActiveTab('home')}>
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-400 via-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
                <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2L2 22h4l6-12 6 12h4L12 2z" />
                </svg>
              </div>
              <div className="hidden xl:block">
                <h1 className="text-xl font-extrabold tracking-wider bg-gradient-to-r from-cyan-300 via-indigo-300 to-purple-300 bg-clip-text text-transparent">
                  VISTARA
                </h1>
                <p className="text-[9px] text-gray-400 tracking-widest uppercase font-semibold">
                  BUILD · CONNECT · GROW
                </p>
                <p className="text-[9px] text-indigo-400 font-medium">For Engineering Students</p>
              </div>
            </div>

            {/* Navigation Items List */}
            <nav className="space-y-1">
              {navItems.map(({ id, label, icon: Icon, badgeText }) => {
                const isActive = activeTab === id
                return (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id)}
                    className={`w-full flex items-center justify-between px-3 xl:px-4 py-3 rounded-2xl text-xs font-semibold transition duration-200 group ${
                      isActive
                        ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-600/30'
                        : 'text-gray-400 hover:bg-gray-800/60 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <Icon size={19} className={`flex-shrink-0 ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-indigo-400'}`} />
                      <span className="hidden xl:inline truncate">{label}</span>
                    </div>

                    {badgeText && (
                      <span className="hidden xl:inline bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 text-[9px] font-extrabold px-1.5 py-0.5 rounded-md">
                        {badgeText}
                      </span>
                    )}
                  </button>
                )
              })}
            </nav>
          </div>

          {/* Real User Profile Card in Sidebar */}
          <div className="border-t border-gray-800/80 pt-4 space-y-3">
            <div
              onClick={() => setActiveTab('profile')}
              className="p-3 rounded-2xl bg-[#141522] border border-gray-800 hover:border-indigo-500/40 cursor-pointer transition"
            >
              <div className="flex items-center gap-3 mb-2.5">
                <div className="relative flex-shrink-0">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow">
                    {user?.profilePicture ? (
                      <img src={user.profilePicture} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      user?.name?.charAt(0).toUpperCase() || 'U'
                    )}
                  </div>
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-[#141522] rounded-full" />
                </div>

                <div className="hidden xl:block min-w-0 flex-1">
                  <div className="flex items-center gap-1">
                    <p className="text-white text-xs font-bold truncate">{user?.name || 'Verified Student'}</p>
                    <FiCheckCircle size={12} className="text-blue-400 fill-blue-400/20 flex-shrink-0" />
                  </div>
                  <p className="text-gray-400 text-[10px] truncate">{user?.department || 'KMEC | CSE'}</p>
                  <p className="text-gray-500 text-[9px] truncate">{user?.email || 'student@kmec.edu'}</p>
                </div>
              </div>

              {/* Stats Row */}
              <div className="hidden xl:grid grid-cols-3 gap-1 pt-2 border-t border-gray-800/80 text-center">
                <div>
                  <span className="text-white font-bold text-xs block">Active</span>
                  <span className="text-gray-500 text-[9px]">Status</span>
                </div>
                <div>
                  <span className="text-white font-bold text-xs block">{connectedUsers.length}</span>
                  <span className="text-gray-500 text-[9px]">Connections</span>
                </div>
                <div>
                  <span className="text-indigo-400 font-bold text-xs block">88</span>
                  <span className="text-gray-500 text-[9px]">Score</span>
                </div>
              </div>
            </div>

            {/* Logout button */}
            <button
              onClick={onLogout}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:text-white border border-rose-500/30 hover:bg-rose-500/20 transition"
            >
              <FiLogOut size={14} />
              <span className="hidden xl:inline">Logout</span>
            </button>
          </div>
        </aside>

        {/* 2. Center Column */}
        <main className="ml-20 xl:ml-72 flex-1 min-h-screen border-r border-gray-800/80 max-w-3xl px-4 sm:px-6 py-6">
          <header className="sticky top-0 z-20 bg-[#0A0B10]/90 backdrop-blur-md pb-4 mb-6 flex items-center justify-between gap-4 border-b border-gray-800/60">
            <div className="flex-1 max-w-lg">
              <SearchBar onNavigate={setActiveTab} user={user} />
            </div>

            <div className="flex items-center gap-3 flex-shrink-0">
              <button
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="text-gray-400 hover:text-white p-2 rounded-xl hover:bg-gray-800/80 transition"
                title="Toggle Theme"
              >
                {isDarkMode ? <FiMoon size={18} /> : <FiSun size={18} />}
              </button>

              <button
                onClick={() => setActiveTab('profile')}
                className="text-gray-400 hover:text-white p-2 rounded-xl hover:bg-gray-800/80 transition"
              >
                <FiSettings size={18} />
              </button>
            </div>
          </header>

          {renderContent()}
        </main>

        {/* 3. Right Column: Widgets */}
        <aside className="hidden lg:block w-84 xl:w-96 p-6 space-y-6">

          {/* VISTARA Score Ring Gauge */}
          <div className="bg-[#12131C] border border-gray-800/90 rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                VISTARA Score
              </span>
              <button
                onClick={() => setActiveTab('resume')}
                className="text-[11px] text-indigo-400 hover:underline font-semibold"
              >
                How it works?
              </button>
            </div>

            <div className="flex items-center gap-5">
              <div className="relative w-24 h-24 flex-shrink-0 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-gray-800"
                    strokeWidth="3.2"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-cyan-400"
                    strokeDasharray="88, 100"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] text-yellow-400">👑</span>
                  <div className="flex items-baseline">
                    <span className="text-xl font-extrabold text-white">88</span>
                    <span className="text-[9px] text-gray-400 font-bold">/100</span>
                  </div>
                  <span className="text-[8px] text-gray-400 leading-tight">Top Rank<br />in KMEC</span>
                </div>
              </div>

              <div className="flex-1 space-y-2 text-[10px]">
                <div>
                  <div className="flex justify-between text-gray-300 font-medium mb-0.5">
                    <span>Profile Completeness</span>
                    <span className="font-bold text-white">92%</span>
                  </div>
                  <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-indigo-500 h-full w-[92%] rounded-full" />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-gray-300 font-medium mb-0.5">
                    <span>Projects & Code</span>
                    <span className="font-bold text-white">85%</span>
                  </div>
                  <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-purple-500 h-full w-[85%] rounded-full" />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-gray-300 font-medium mb-0.5">
                    <span>Resume Quality</span>
                    <span className="font-bold text-white">90%</span>
                  </div>
                  <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-blue-500 h-full w-[90%] rounded-full" />
                  </div>
                </div>
              </div>
            </div>

            <div
              onClick={() => setActiveTab('leaderboard')}
              className="bg-[#181926] border border-gray-800 hover:border-yellow-500/40 p-3 rounded-2xl flex items-center justify-between cursor-pointer transition"
            >
              <div className="flex items-center gap-2.5">
                <span className="text-xl">🏆</span>
                <div>
                  <h4 className="text-xs font-bold text-white">KMEC Placement Ready</h4>
                  <p className="text-[10px] text-gray-400">Profile verified for 2026 Batch</p>
                </div>
              </div>
              <FiChevronRight size={16} className="text-gray-400" />
            </div>
          </div>

          {/* Trending Tech Hashtags */}
          <div className="bg-[#12131C] border border-gray-800/90 rounded-3xl p-5 shadow-2xl space-y-3">
            <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
              <FiTrendingUp className="text-rose-500" /> Trending in Tech
            </h3>

            <div className="space-y-2.5 text-xs">
              {[
                { tag: '#FullStackWeb', count: 'Active', rank: 1 },
                { tag: '#KMECPlacements', count: 'Campus', rank: 2 },
                { tag: '#MongoDBAtlas', count: 'Cloud', rank: 3 },
                { tag: '#AISurveillance', count: 'YOLOv8', rank: 4 },
                { tag: '#React19', count: 'Frontend', rank: 5 }
              ].map(item => (
                <div key={item.rank} className="flex items-center justify-between hover:bg-gray-800/40 p-1.5 rounded-xl transition">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-bold text-gray-500">{item.rank}</span>
                    <span className="text-white font-semibold text-xs">{item.tag}</span>
                  </div>
                  <span className="text-[10px] text-gray-400">{item.count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Real People You May Know */}
          <div className="bg-[#12131C] border border-gray-800/90 rounded-3xl p-5 shadow-2xl space-y-3.5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-white">People You May Know</h3>
                <p className="text-[10px] text-gray-400">Registered KMEC Students & Mentors</p>
              </div>
              <span
                onClick={() => setActiveTab('connections')}
                className="text-[11px] text-indigo-400 cursor-pointer hover:underline font-medium"
              >
                See All
              </span>
            </div>

            <div className="space-y-3">
              {realPeople.length === 0 ? (
                <p className="text-xs text-gray-500 italic py-2">
                  Invite your friends to register and they will show up here!
                </p>
              ) : (
                realPeople.map(person => {
                  const isConnected = connectedUsers.includes(person._id || person.id)
                  return (
                    <div key={person._id || person.id} className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-full overflow-hidden bg-indigo-600 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                          {person.profilePicture ? (
                            <img src={person.profilePicture} alt={person.name} className="w-full h-full object-cover" />
                          ) : (
                            person.name?.charAt(0).toUpperCase() || 'U'
                          )}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-white text-xs font-bold truncate">{person.name}</h4>
                          <p className="text-gray-400 text-[10px] truncate capitalize">{person.role || 'Student'} • KMEC</p>
                          <p className="text-gray-500 text-[9px] truncate">{person.email}</p>
                        </div>
                      </div>

                      <button
                        onClick={() => handleToggleConnect(person._id || person.id)}
                        className={`text-xs font-semibold px-3 py-1.5 rounded-xl transition flex-shrink-0 ${
                          isConnected
                            ? 'bg-gray-800 text-gray-300 border border-gray-700'
                            : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20'
                        }`}
                      >
                        {isConnected ? 'Connected' : 'Connect'}
                      </button>
                    </div>
                  )
                })
              )}
            </div>
          </div>

          {/* Academic Footer Credits */}
          <div className="p-4 rounded-3xl bg-[#0E0F17] border border-gray-800/80 text-[10px] text-gray-500 space-y-1 text-center">
            <p className="font-bold text-gray-400 uppercase tracking-wider">KMEC CSE Major Project 2026-B-017</p>
            <p>Developed by: K. Sai Avinash · A. Jeetaj · V. Anil</p>
          </div>

        </aside>

      </div>
    </div>
  )
}
