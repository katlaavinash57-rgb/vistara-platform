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
  FiMessageSquare,
  FiVideo,
  FiCalendar,
  FiGrid,
  FiSun,
  FiMoon,
  FiSettings,
  FiCheckCircle,
  FiChevronRight,
  FiUserPlus,
  FiCheck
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

export default function HomePage({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('home')
  const [isDarkMode, setIsDarkMode] = useState(true)
  const [connectedUsers, setConnectedUsers] = useState([])

  const navItems = [
    { id: 'home', label: 'Home Feed', icon: FiHome },
    { id: 'profile', label: 'Profile', icon: FiUser },
    { id: 'connections', label: 'Network', icon: FiUsers },
    { id: 'messages', label: 'Messaging', icon: FiMessageSquare, badge: 3 },
    { id: 'jobs', label: 'Jobs & Internships', icon: FiBriefcase },
    { id: 'resume', label: 'Resume Analyzer', icon: FiFileText },
    { id: 'interview', label: 'Mock Interview Suite', icon: FiVideo, badgeText: 'AI' },
    { id: 'projects', label: 'Projects', icon: FiGrid },
    { id: 'events', label: 'Events', icon: FiCalendar },
    { id: 'communities', label: 'Communities', icon: FiUsers },
    { id: 'leaderboard', label: 'Leaderboard', icon: FiAward },
  ]

  // Add Admin Panel if admin or avinash
  if (user?.role === 'admin' || user?.email?.toLowerCase().includes('avinash') || user?.email === 'admin@vistara.edu') {
    navItems.push({ id: 'admin', label: 'Admin Panel', icon: FiShield })
  }

  // Handle Connect click for recommendations
  const handleToggleConnect = (userId) => {
    if (connectedUsers.includes(userId)) {
      setConnectedUsers(connectedUsers.filter(id => id !== userId))
    } else {
      setConnectedUsers([...connectedUsers, userId])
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

        {/* 1. Left Column: Navigation Sidebar (Matches media_1790720286411.jpg) */}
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
              {navItems.map(({ id, label, icon: Icon, badge, badgeText }) => {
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

                    {/* Red Badge */}
                    {badge && (
                      <span className="hidden xl:inline bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
                        {badge}
                      </span>
                    )}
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

          {/* User Profile Card & Stats (Matches media_1790720286411.jpg) */}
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
                      user?.name?.charAt(0).toUpperCase() || 'A'
                    )}
                  </div>
                  {/* Green active dot */}
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-[#141522] rounded-full" />
                </div>

                <div className="hidden xl:block min-w-0 flex-1">
                  <div className="flex items-center gap-1">
                    <p className="text-white text-xs font-bold truncate">{user?.name || 'Avinash K'}</p>
                    <FiCheckCircle size={12} className="text-blue-400 fill-blue-400/20 flex-shrink-0" />
                  </div>
                  <p className="text-gray-400 text-[10px] truncate">KMEC | CSE</p>
                  <p className="text-gray-500 text-[9px] truncate">3rd Year, 2nd Sem</p>
                </div>
              </div>

              {/* 3-Column Stats Row */}
              <div className="hidden xl:grid grid-cols-3 gap-1 pt-2 border-t border-gray-800/80 text-center">
                <div>
                  <span className="text-white font-bold text-xs block">152</span>
                  <span className="text-gray-500 text-[9px]">Posts</span>
                </div>
                <div>
                  <span className="text-white font-bold text-xs block">1.2K</span>
                  <span className="text-gray-500 text-[9px]">Connections</span>
                </div>
                <div>
                  <span className="text-indigo-400 font-bold text-xs block">88</span>
                  <span className="text-gray-500 text-[9px]">Vistara Score</span>
                </div>
              </div>
            </div>

            {/* Logout button */}
            <button
              onClick={onLogout}
              className="w-full flex items-center justify-center xl:justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:text-white border border-rose-500/30 hover:bg-rose-500/20 transition"
            >
              <FiLogOut size={14} />
              <span className="hidden xl:inline">Logout</span>
            </button>
          </div>
        </aside>

        {/* 2. Center Column: Main Interactive Content */}
        <main className="ml-20 xl:ml-72 flex-1 min-h-screen border-r border-gray-800/80 max-w-3xl px-4 sm:px-6 py-6">
          {/* Top Sticky Header Bar (Matches media_1790720286411.jpg) */}
          <header className="sticky top-0 z-20 bg-[#0A0B10]/90 backdrop-blur-md pb-4 mb-6 flex items-center justify-between gap-4 border-b border-gray-800/60">
            {/* Search Input Bar */}
            <div className="flex-1 max-w-lg">
              <SearchBar onNavigate={setActiveTab} user={user} />
            </div>

            {/* Top Right Controls */}
            <div className="flex items-center gap-3 flex-shrink-0">
              {/* Theme toggle */}
              <button
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="text-gray-400 hover:text-white p-2 rounded-xl hover:bg-gray-800/80 transition"
                title="Toggle Theme"
              >
                {isDarkMode ? <FiMoon size={18} /> : <FiSun size={18} />}
              </button>

              {/* Notification Bell with Badge 3 */}
              <div className="relative">
                <button
                  onClick={() => alert('Notifications:\n1. Sai Teja Reddy shared a new project\n2. TCS Campus Drive announced\n3. Mock interview results available')}
                  className="text-gray-400 hover:text-white p-2 rounded-xl hover:bg-gray-800/80 transition relative"
                >
                  <FiBell size={18} />
                  <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center shadow">
                    3
                  </span>
                </button>
              </div>

              {/* Settings Icon */}
              <button
                onClick={() => setActiveTab('profile')}
                className="text-gray-400 hover:text-white p-2 rounded-xl hover:bg-gray-800/80 transition"
              >
                <FiSettings size={18} />
              </button>
            </div>
          </header>

          {/* Module Content */}
          {renderContent()}
        </main>

        {/* 3. Right Column: Widgets (Exact Match to media_1790720286411.jpg) */}
        <aside className="hidden lg:block w-84 xl:w-96 p-6 space-y-6">

          {/* VISTARA Score Ring Gauge & Metrics */}
          <div className="bg-[#12131C] border border-gray-800/90 rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                VISTARA Score
                <span className="w-3.5 h-3.5 rounded-full border border-gray-600 text-gray-400 text-[9px] flex items-center justify-center cursor-pointer">
                  i
                </span>
              </span>
              <button
                onClick={() => setActiveTab('resume')}
                className="text-[11px] text-indigo-400 hover:underline font-semibold"
              >
                How it works?
              </button>
            </div>

            {/* Circular Gauge */}
            <div className="flex items-center gap-5">
              <div className="relative w-24 h-24 flex-shrink-0 flex items-center justify-center">
                {/* SVG Circular Progress Ring */}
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
                  <span className="text-[8px] text-gray-400 leading-tight">Top 5%<br />in KMEC CSE</span>
                </div>
              </div>

              {/* Progress Bars Column */}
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
                    <span>Projects & Contributions</span>
                    <span className="font-bold text-white">85%</span>
                  </div>
                  <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-purple-500 h-full w-[85%] rounded-full" />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-gray-300 font-medium mb-0.5">
                    <span>Connections</span>
                    <span className="font-bold text-white">78%</span>
                  </div>
                  <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-cyan-500 h-full w-[78%] rounded-full" />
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

                <div>
                  <div className="flex justify-between text-gray-300 font-medium mb-0.5">
                    <span>Engagement</span>
                    <span className="font-bold text-white">82%</span>
                  </div>
                  <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full w-[82%] rounded-full" />
                  </div>
                </div>
              </div>
            </div>

            {/* Top 5% Banner Card */}
            <div
              onClick={() => setActiveTab('leaderboard')}
              className="bg-[#181926] border border-gray-800 hover:border-yellow-500/40 p-3 rounded-2xl flex items-center justify-between cursor-pointer transition"
            >
              <div className="flex items-center gap-2.5">
                <span className="text-xl">🏆</span>
                <div>
                  <h4 className="text-xs font-bold text-white">Top 5% in KMEC CSE</h4>
                  <p className="text-[10px] text-gray-400">Keep going! You're doing great.</p>
                </div>
              </div>
              <FiChevronRight size={16} className="text-gray-400" />
            </div>
          </div>

          {/* Trending in Tech Widget */}
          <div className="bg-[#12131C] border border-gray-800/90 rounded-3xl p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                <FiTrendingUp className="text-rose-500" /> Trending in Tech
              </h3>
              <span className="text-[11px] text-indigo-400 cursor-pointer hover:underline font-medium">View All</span>
            </div>

            <div className="space-y-2.5 text-xs">
              {[
                { tag: '#FullStackWeb', count: '1.8K posts', rank: 1 },
                { tag: '#KMECPlacements', count: '1.2K posts', rank: 2 },
                { tag: '#MongoDBAtlas', count: '987 posts', rank: 3 },
                { tag: '#AIProjects', count: '842 posts', rank: 4 },
                { tag: '#OpenSource', count: '763 posts', rank: 5 }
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

          {/* People You May Know Widget (Exact match to media_1790720286411.jpg) */}
          <div className="bg-[#12131C] border border-gray-800/90 rounded-3xl p-5 shadow-2xl space-y-3.5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-white">People You May Know</h3>
                <p className="text-[10px] text-gray-400">From Keshav Memorial Engineering College</p>
              </div>
              <span
                onClick={() => setActiveTab('connections')}
                className="text-[11px] text-indigo-400 cursor-pointer hover:underline font-medium"
              >
                See All
              </span>
            </div>

            <div className="space-y-3">
              {[
                {
                  id: 'rec_1',
                  name: 'Charan Reddy',
                  dept: 'CSE | 3rd Year | 21KM1A05D1',
                  mutual: '12 mutual connections',
                  avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=120&q=80'
                },
                {
                  id: 'rec_2',
                  name: 'Sneha Reddy',
                  dept: 'CSE | 3rd Year | 21KM1A05C8',
                  mutual: '8 mutual connections',
                  avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80'
                },
                {
                  id: 'rec_3',
                  name: 'Vamshi Krishna',
                  dept: 'CSE | 2nd Year | 22KM1A05F2',
                  mutual: '15 mutual connections',
                  avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80'
                }
              ].map(person => {
                const isConnected = connectedUsers.includes(person.id)
                return (
                  <div key={person.id} className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img src={person.avatar} alt={person.name} className="w-9 h-9 rounded-full object-cover flex-shrink-0" />
                      <div className="min-w-0">
                        <h4 className="text-white text-xs font-bold truncate">{person.name}</h4>
                        <p className="text-gray-400 text-[10px] truncate">{person.dept}</p>
                        <p className="text-gray-500 text-[9px] truncate">{person.mutual}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleToggleConnect(person.id)}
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
              })}
            </div>
          </div>

          {/* Academic Footer Credits */}
          <div className="p-4 rounded-3xl bg-[#0E0F17] border border-gray-800/80 text-[10px] text-gray-500 space-y-1 text-center">
            <p className="font-bold text-gray-400 uppercase tracking-wider">KMEC CSE Major Project 2026-B-017</p>
            <p>K. Sai Avinash · A. Jeetaj · V. Anil</p>
            <p>Under Guidance of Mrs. N. Malathi</p>
          </div>

        </aside>

      </div>
    </div>
  )
}
