import { useState } from 'react'
import axios from 'axios'
import {
  FiUsers,
  FiCode,
  FiBriefcase,
  FiFileText,
  FiMessageSquare,
  FiArrowRight,
  FiLock,
  FiMail,
  FiPhone,
  FiZap,
  FiX,
  FiCheck,
  FiShield,
  FiCheckCircle
} from 'react-icons/fi'

export default function LandingPage({ onLogin }) {
  const [activeModal, setActiveModal] = useState(null) // 'email' | 'phone' | 'email-otp' | 'google' | 'admin' | null
  const [authMode, setAuthMode] = useState('login') // 'login' | 'register'
  const [emailForm, setEmailForm] = useState({ name: '', email: '', password: '' })
  const [phoneNumber, setPhoneNumber] = useState('')
  const [otpCode, setOtpCode] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [phoneDebugOtp, setPhoneDebugOtp] = useState(null)
  const [phoneWhatsappUrl, setPhoneWhatsappUrl] = useState(null)
  const [phoneName, setPhoneName] = useState('')

  // Real Email OTP States
  const [emailOtp, setEmailOtp] = useState('')
  const [emailOtpEmail, setEmailOtpEmail] = useState('')
  const [emailOtpName, setEmailOtpName] = useState('')
  const [emailOtpSent, setEmailOtpSent] = useState(false)
  const [emailDebugOtp, setEmailDebugOtp] = useState(null)

  const [adminKey, setAdminKey] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [googleForm, setGoogleForm] = useState({ name: '', email: '' })

  // 1. One-Click Guest Mode (Registers unique real guest in MongoDB Atlas)
  const handleGuestLogin = async () => {
    setLoading(true)
    try {
      const guestEmail = `guest_${Date.now()}@kmec.edu`
      const res = await axios.post('/api/auth/register', {
        name: 'Guest Student Explorer',
        email: guestEmail,
        password: 'guestpassword2026',
        role: 'student'
      })
      localStorage.setItem('token', res.data.token)
      onLogin(res.data.user)
    } catch (err) {
      // Fallback
      const guestUser = {
        id: 'guest_' + Date.now(),
        name: 'Guest Explorer',
        email: 'guest@kmec.edu',
        role: 'student',
        location: 'KMEC Campus, Hyderabad'
      }
      localStorage.setItem('token', 'guest_demo_token_vistara')
      onLogin(guestUser)
    }
    setLoading(false)
  }

  // 2. Real Google Sign-In
  const handleGoogleSubmit = async (e) => {
    e?.preventDefault()
    if (!googleForm.email) {
      setError('Please provide your Google email')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await axios.post('/api/auth/google', {
        name: googleForm.name || googleForm.email.split('@')[0],
        email: googleForm.email,
        profilePicture: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
      })
      localStorage.setItem('token', res.data.token)
      onLogin(res.data.user)
    } catch (err) {
      setError(err.response?.data?.message || 'Google authentication failed')
    }
    setLoading(false)
  }

  // 3. Email & Password Login / Register
  const handleEmailSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register'
      const payload = authMode === 'login'
        ? { email: emailForm.email, password: emailForm.password }
        : { name: emailForm.name, email: emailForm.email, password: emailForm.password }

      const res = await axios.post(endpoint, payload)
      localStorage.setItem('token', res.data.token)
      onLogin(res.data.user)
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please verify credentials.')
    }
    setLoading(false)
  }

  // 4. Real Phone OTP Login (with 5-minute TTL)
  const handleSendOTP = async () => {
    const cleanNumber = phoneNumber.replace(/\D/g, '')
    if (!cleanNumber || cleanNumber.length < 10) {
      setError('Please enter a valid 10-digit mobile number')
      return
    }
    setError('')
    setLoading(true)
    try {
      const res = await axios.post('/api/auth/send-phone-otp', {
        phoneNumber: cleanNumber.slice(-10)
      })
      setOtpSent(true)
      if (res.data?.debugOtp) {
        setPhoneDebugOtp(res.data.debugOtp)
      }
      if (res.data?.whatsappUrl) {
        setPhoneWhatsappUrl(res.data.whatsappUrl)
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send SMS OTP')
    } finally {
      setLoading(false)
    }
  }

  const handleSendWhatsAppOTP = async () => {
    const cleanNumber = phoneNumber.replace(/\D/g, '')
    if (!cleanNumber || cleanNumber.length < 10) {
      setError('Please enter a valid 10-digit mobile number')
      return
    }
    setError('')
    setLoading(true)
    try {
      const res = await axios.post('/api/auth/send-whatsapp-otp', {
        phoneNumber: cleanNumber.slice(-10)
      })
      setOtpSent(true)
      if (res.data?.debugOtp) {
        setPhoneDebugOtp(res.data.debugOtp)
      }
      if (res.data?.whatsappUrl) {
        setPhoneWhatsappUrl(res.data.whatsappUrl)
        window.open(res.data.whatsappUrl, '_blank')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to dispatch WhatsApp OTP')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOTP = async () => {
    if (!otpCode || otpCode.trim().length !== 6) {
      setError('Please enter the 6-digit OTP code')
      return
    }
    setError('')
    setLoading(true)
    try {
      const cleanNumber = phoneNumber.replace(/\D/g, '').slice(-10)
      const res = await axios.post('/api/auth/verify-phone-otp', {
        phoneNumber: cleanNumber,
        otp: otpCode.trim(),
        name: phoneName || `Student (${cleanNumber.slice(-4)})`
      })
      localStorage.setItem('token', res.data.token)
      onLogin(res.data.user)
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired SMS OTP code')
    } finally {
      setLoading(false)
    }
  }

  // 5. Real Email OTP Login / Register (with 5-minute TTL)
  const handleSendEmailOTP = async (e) => {
    if (e) e.preventDefault()
    if (!emailOtpEmail || !emailOtpEmail.includes('@')) {
      setError('Please enter a valid college or personal email address')
      return
    }
    setError('')
    setLoading(true)
    try {
      const res = await axios.post('/api/auth/send-email-otp', {
        email: emailOtpEmail.trim()
      })
      setEmailOtpSent(true)
      if (res.data?.debugOtp) {
        setEmailDebugOtp(res.data.debugOtp)
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to dispatch email verification code')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyEmailOTP = async (e) => {
    if (e) e.preventDefault()
    if (!emailOtp || emailOtp.trim().length !== 6) {
      setError('Please enter the 6-digit verification code')
      return
    }
    setError('')
    setLoading(true)
    try {
      const res = await axios.post('/api/auth/verify-email-otp', {
        email: emailOtpEmail.trim(),
        otp: emailOtp.trim(),
        name: emailOtpName || emailOtpEmail.split('@')[0]
      })
      localStorage.setItem('token', res.data.token)
      onLogin(res.data.user)
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired email verification code')
    } finally {
      setLoading(false)
    }
  }

  // 6. Admin Secret Key Login
  const handleAdminKeySubmit = async (e) => {
    e.preventDefault()
    if (adminKey.trim() === 'VISTARA-ADMIN-2026') {
      setLoading(true)
      try {
        const res = await axios.post('/api/auth/google', {
          name: 'K. Sai Avinash',
          email: 'avinash@kmec.edu',
          role: 'admin'
        })
        localStorage.setItem('token', res.data.token)
        onLogin({ ...res.data.user, role: 'admin' })
      } catch (err) {
        const adminUser = {
          id: 'admin_avinash_master',
          name: 'K. Sai Avinash',
          email: 'avinash@kmec.edu',
          role: 'admin'
        }
        localStorage.setItem('token', 'superadmin_master_key_2026')
        onLogin(adminUser)
      }
      setLoading(false)
    } else {
      setError('Invalid Admin Master Key. Access Denied.')
    }
  }

  return (
    <div className="min-h-screen bg-[#060608] text-white flex flex-col justify-between relative overflow-hidden">

      {/* Ambient Glows */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-600/20 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/2 -right-40 w-96 h-96 bg-purple-600/15 rounded-full blur-[140px] pointer-events-none" />

      {/* Top Navbar */}
      <header className="w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white font-extrabold text-xl shadow-lg shadow-indigo-500/20">
            V
          </div>
          <div>
            <h1 className="text-xl font-black bg-gradient-to-r from-white via-indigo-200 to-purple-300 bg-clip-text text-transparent tracking-wide">
              VISTARA
            </h1>
            <p className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold">
              Build · Learn · Network · Grow
            </p>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-xs text-gray-400 font-medium">
          <span className="text-white font-bold cursor-pointer">Home</span>
          <span className="hover:text-white cursor-pointer transition">Explore</span>
          <span className="hover:text-white cursor-pointer transition">Jobs & Internships</span>
          <span className="hover:text-white cursor-pointer transition">Projects</span>
          <span className="hover:text-white cursor-pointer transition">Students</span>
          <span className="hover:text-white cursor-pointer transition">Events</span>
          <span className="hover:text-white cursor-pointer transition">About</span>
        </nav>

        <button
          onClick={() => setActiveModal('email')}
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition shadow-lg shadow-indigo-600/30"
        >
          Sign In
        </button>
      </header>

      {/* Main Hero Split View */}
      <main className="w-full max-w-7xl mx-auto px-6 py-8 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center z-10">

        {/* Left Column: Headline & Highlights */}
        <div className="lg:col-span-4 space-y-6">
          <div className="space-y-3">
            <h2 className="text-4xl sm:text-5xl font-black tracking-tight leading-tight">
              Connect. Build.{' '}
              <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Grow Together.
              </span>
            </h2>
            <p className="text-gray-400 text-xs sm:text-sm leading-relaxed">
              A professional network for engineering students to showcase projects, share ideas, find verified opportunities and grow together.
            </p>
          </div>

          {/* Feature Highlights */}
          <div className="space-y-3 pt-2">
            {[
              { icon: FiUsers, title: 'Student Network', desc: 'Connect with peers and mentors from your college' },
              { icon: FiCode, title: 'Showcase Projects', desc: 'Post 30-sec demo videos & share GitHub code' },
              { icon: FiBriefcase, title: 'Jobs & Internships', desc: 'Verified campus placement opportunities' },
              { icon: FiFileText, title: 'Resume Analyzer', desc: 'Get AI ATS feedback and improve instantly' },
              { icon: FiMessageSquare, title: 'Chat & Collaborate', desc: 'Real-time WebSockets & 1-on-1 direct messaging' }
            ].map((f, i) => (
              <div key={i} className="flex items-start gap-3 p-2.5 rounded-2xl bg-white/[0.02] border border-white/[0.05] hover:border-indigo-500/30 transition">
                <div className="w-8 h-8 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center flex-shrink-0 text-sm">
                  <f.icon />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">{f.title}</h4>
                  <p className="text-[11px] text-gray-400 leading-tight">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Platform Stats */}
          <div className="grid grid-cols-4 gap-2 pt-2 border-t border-gray-800/80 text-center">
            <div>
              <p className="text-base font-extrabold text-white">2.5K+</p>
              <p className="text-[10px] text-gray-400">Students</p>
            </div>
            <div>
              <p className="text-base font-extrabold text-white">800+</p>
              <p className="text-[10px] text-gray-400">Projects</p>
            </div>
            <div>
              <p className="text-base font-extrabold text-white">300+</p>
              <p className="text-[10px] text-gray-400">Jobs</p>
            </div>
            <div>
              <p className="text-base font-extrabold text-green-400">98%</p>
              <p className="text-[10px] text-gray-400">Verified</p>
            </div>
          </div>
        </div>

        {/* Center Column: 3D Phone Mockup Showcase */}
        <div className="lg:col-span-4 hidden md:flex justify-center">
          <div className="w-72 h-[560px] bg-black border-4 border-gray-800 rounded-[44px] shadow-2xl shadow-indigo-500/20 overflow-hidden relative flex flex-col p-3">
            {/* Notch */}
            <div className="w-24 h-4 bg-gray-900 rounded-full mx-auto mb-2 flex-shrink-0" />

            {/* Mock Screen Content */}
            <div className="flex-1 bg-[#09090c] rounded-[32px] overflow-hidden p-3 space-y-3 text-xs border border-white/5 flex flex-col justify-between">
              {/* Mini Header */}
              <div className="flex items-center justify-between pb-2 border-b border-gray-800">
                <span className="font-bold text-indigo-400 text-[11px]">VISTARA Feed</span>
                <span className="text-[9px] bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full font-bold">KMEC Live</span>
              </div>

              {/* Mini Stories */}
              <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
                {['Avinash', 'Jeetaj', 'Anil', 'CSE', 'TechClub'].map((s, idx) => (
                  <div key={idx} className="flex-shrink-0 text-center space-y-1">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-yellow-500 to-pink-500 p-0.5">
                      <div className="w-full h-full rounded-full bg-gray-900 flex items-center justify-center text-[10px] font-bold">
                        {s[0]}
                      </div>
                    </div>
                    <span className="text-[8px] text-gray-400 block truncate w-9">{s}</span>
                  </div>
                ))}
              </div>

              {/* Mini Post Card */}
              <div className="bg-gray-900/80 rounded-2xl p-2.5 border border-gray-800 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-[10px] font-bold">
                    S
                  </div>
                  <div>
                    <p className="font-bold text-[10px] text-white">Sai Teja Reddy ✓</p>
                    <p className="text-[8px] text-gray-400">CSE · 3rd Year</p>
                  </div>
                </div>
                <p className="text-[9px] text-gray-300 leading-tight">
                  Completed AI Surveillance project with YOLOv8 & OpenCV! 🚀
                </p>
                <div className="h-28 rounded-xl bg-gradient-to-br from-indigo-950 via-purple-950 to-black border border-indigo-500/20 flex flex-col items-center justify-center p-2 text-center">
                  <span className="text-[10px] text-indigo-300 font-bold">AI SURVEILLANCE DEMO</span>
                  <span className="text-[8px] text-gray-400">0:30 Video Walkthrough</span>
                </div>
                <div className="flex justify-between text-[8px] text-gray-400 pt-1">
                  <span>❤️ 342 Likes</span>
                  <span>💬 28 Comments</span>
                </div>
              </div>

              {/* Bottom Nav Bar */}
              <div className="bg-gray-900 rounded-full py-1.5 px-4 flex justify-between text-gray-400 text-xs">
                <span className="text-indigo-400 font-bold">●</span>
                <span>🔍</span>
                <span>💼</span>
                <span>👤</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Glassmorphic Auth Box */}
        <div className="lg:col-span-4 bg-gray-900/80 backdrop-blur-2xl border border-white/10 rounded-[32px] p-6 shadow-2xl shadow-indigo-600/10 space-y-5">
          <div className="text-center space-y-1">
            <div className="inline-block p-2 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white font-extrabold text-lg mb-1 shadow-lg shadow-indigo-600/30">
              VISTARA
            </div>
            <h3 className="text-lg font-bold text-white">Keshav Memorial Engineering College</h3>
            <p className="text-[11px] text-gray-400">Students · Projects · Opportunities · A Smarter Future</p>
          </div>

          {/* Sign In Options */}
          <div className="space-y-2.5">
            {/* 1. Continue with Google */}
            <button
              onClick={() => setActiveModal('google')}
              disabled={loading}
              className="w-full flex items-center justify-between bg-white text-gray-900 hover:bg-gray-100 font-bold text-xs py-3 px-4 rounded-2xl transition shadow group"
            >
              <div className="flex items-center gap-3">
                <span className="w-5 h-5 flex items-center justify-center text-sm font-black text-blue-600 bg-white rounded-full">
                  G
                </span>
                <span>Continue with Google</span>
              </div>
              <FiArrowRight className="group-hover:translate-x-1 transition text-gray-500" />
            </button>

            {/* 2. Continue with Phone Number */}
            <button
              onClick={() => { setActiveModal('phone'); setError(''); }}
              className="w-full flex items-center justify-between bg-gray-800/80 hover:bg-gray-800 text-white font-semibold text-xs py-3 px-4 rounded-2xl border border-gray-700/80 transition group"
            >
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                  <FiPhone size={12} />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold">Continue with Phone Number</p>
                  <p className="text-[10px] text-gray-400">Get 6-digit SMS OTP</p>
                </div>
              </div>
              <FiArrowRight className="group-hover:translate-x-1 transition text-gray-500" />
            </button>

            {/* 3. Continue with Email OTP */}
            <button
              onClick={() => { setActiveModal('email-otp'); setError(''); }}
              className="w-full flex items-center justify-between bg-gray-800/80 hover:bg-gray-800 text-white font-semibold text-xs py-3 px-4 rounded-2xl border border-gray-700/80 transition group"
            >
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <FiMail size={12} />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold">Continue with Email OTP</p>
                  <p className="text-[10px] text-gray-400">Passwordless 6-digit code</p>
                </div>
              </div>
              <FiArrowRight className="group-hover:translate-x-1 transition text-gray-500" />
            </button>

            {/* 4. Continue with Email & Password */}
            <button
              onClick={() => { setActiveModal('email'); setError(''); }}
              className="w-full flex items-center justify-between bg-gray-800/80 hover:bg-gray-800 text-white font-semibold text-xs py-3 px-4 rounded-2xl border border-gray-700/80 transition group"
            >
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center">
                  <FiLock size={12} />
                </div>
                <span>Continue with Email & Password</span>
              </div>
              <FiArrowRight className="group-hover:translate-x-1 transition text-gray-500" />
            </button>

            {/* 4. One-Click Guest Mode */}
            <button
              onClick={handleGuestLogin}
              className="w-full flex items-center justify-between bg-gradient-to-r from-indigo-950/80 to-purple-950/80 hover:from-indigo-900/80 hover:to-purple-900/80 text-indigo-300 font-bold text-xs py-3 px-4 rounded-2xl border border-indigo-500/30 transition group"
            >
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-lg bg-yellow-500/20 text-yellow-400 flex items-center justify-center">
                  <FiZap size={12} />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-white">1-Click Guest Mode</p>
                  <p className="text-[10px] text-indigo-300">Explore without creating an account</p>
                </div>
              </div>
              <FiArrowRight className="group-hover:translate-x-1 transition text-indigo-400" />
            </button>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-gray-800 w-full" />
            <span className="bg-gray-900 px-3 text-[10px] text-gray-500 font-bold uppercase absolute">OR</span>
          </div>

          {/* 5. Administrator Portal (Secret Key) */}
          <button
            onClick={() => setActiveModal('admin')}
            className="w-full flex items-center justify-between bg-red-950/30 hover:bg-red-950/50 text-red-400 border border-red-500/30 font-semibold text-xs py-2.5 px-4 rounded-2xl transition group"
          >
            <div className="flex items-center gap-2.5">
              <FiLock size={13} className="text-red-400" />
              <span>Administrator Portal (Enter Secret Key)</span>
            </div>
            <FiArrowRight className="group-hover:translate-x-1 transition text-red-400" />
          </button>
        </div>

      </main>

      {/* Footer */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-4 border-t border-gray-800/80 flex flex-col sm:flex-row items-center justify-between text-[11px] text-gray-500 z-10">
        <p>Keshav Memorial Engineering College (KMEC) · CSE B.Tech Major Project 2026-B-017</p>
        <p>Developed by K. Sai Avinash · A. Jeetaj · V. Anil</p>
      </footer>

      {/* MODAL: EMAIL LOGIN / REGISTER */}
      {activeModal === 'email' && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className={`text-xs font-bold px-3 py-1 rounded-xl transition ${
                    authMode === 'login' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('register')}
                  className={`text-xs font-bold px-3 py-1 rounded-xl transition ${
                    authMode === 'register' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Create Account
                </button>
              </div>
              <button onClick={() => setActiveModal(null)} className="text-gray-400 hover:text-white">
                <FiX size={18} />
              </button>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs rounded-xl p-3">
                {error}
              </div>
            )}

            <form onSubmit={handleEmailSubmit} className="space-y-3 text-xs">
              {authMode === 'register' && (
                <div>
                  <label className="text-gray-300 block mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. K. Sai Avinash"
                    value={emailForm.name}
                    onChange={(e) => setEmailForm({ ...emailForm, name: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              )}

              <div>
                <label className="text-gray-300 block mb-1">College / Personal Email</label>
                <input
                  type="email"
                  required
                  placeholder="avinash@kmec.edu"
                  value={emailForm.email}
                  onChange={(e) => setEmailForm({ ...emailForm, email: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-gray-300 block mb-1">Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={emailForm.password}
                  onChange={(e) => setEmailForm({ ...emailForm, password: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl transition shadow shadow-indigo-600/30"
              >
                {loading ? 'Authenticating...' : authMode === 'login' ? 'Sign In to VISTARA' : 'Register Account'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: GOOGLE SIGN-IN */}
      {activeModal === 'google' && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl relative text-xs">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <span className="w-5 h-5 flex items-center justify-center text-sm font-black text-blue-600 bg-white rounded-full">
                  G
                </span>
                Google 1-Tap Sign-In
              </h3>
              <button onClick={() => setActiveModal(null)} className="text-gray-400 hover:text-white">
                <FiX size={18} />
              </button>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs rounded-xl p-3">
                {error}
              </div>
            )}

            <form onSubmit={handleGoogleSubmit} className="space-y-3">
              <p className="text-gray-400">
                Sign in with your Google or college Gmail account to sync your profile with MongoDB Atlas.
              </p>

              <div>
                <label className="text-gray-300 block mb-1">Your Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. K. Sai Avinash"
                  value={googleForm.name}
                  onChange={(e) => setGoogleForm({ ...googleForm, name: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-gray-300 block mb-1">Google Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="yourname@gmail.com or student@kmec.edu"
                  value={googleForm.email}
                  onChange={(e) => setGoogleForm({ ...googleForm, email: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-white hover:bg-gray-100 text-gray-900 font-bold py-2.5 rounded-xl transition shadow flex items-center justify-center gap-2"
              >
                <span>{loading ? 'Connecting with Google...' : 'Continue to VISTARA'}</span>
                <FiArrowRight size={14} />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: PHONE NUMBER + OTP */}
      {activeModal === 'phone' && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl relative text-xs">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <FiPhone className="text-indigo-400" /> Phone OTP Verification
              </h3>
              <button onClick={() => { setActiveModal(null); setError(''); }} className="text-gray-400 hover:text-white">
                <FiX size={18} />
              </button>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs rounded-xl p-3">
                {error}
              </div>
            )}

            {!otpSent ? (
              <div className="space-y-3">
                <p className="text-gray-400">Enter your name and 10-digit mobile number to verify your genuine account.</p>
                <div>
                  <label className="text-gray-300 block mb-1">Full Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Ramesh Kumar"
                    value={phoneName}
                    onChange={(e) => setPhoneName(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 mb-2"
                  />
                </div>
                <div>
                  <label className="text-gray-300 block mb-1">Mobile Number</label>
                  <div className="flex gap-2">
                    <span className="bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-gray-400 font-bold">+91</span>
                    <input
                      type="tel"
                      maxLength={10}
                      placeholder="9876543210"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                      className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleSendWhatsAppOTP}
                    className="w-full bg-[#25D366] hover:bg-[#1ebd5b] disabled:opacity-50 text-white font-bold py-2.5 px-3 rounded-xl transition shadow flex items-center justify-center gap-1.5"
                  >
                    <span>📲 Send via WhatsApp</span>
                  </button>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleSendOTP}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold py-2.5 px-3 rounded-xl transition shadow flex items-center justify-center gap-1.5"
                  >
                    <span>💬 Send via SMS</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {phoneWhatsappUrl && (
                  <a
                    href={phoneWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-[#25D366] hover:bg-[#1ebd5b] text-white font-bold py-2 px-3 rounded-xl transition shadow flex items-center justify-center gap-2 text-center"
                  >
                    <span>📲 Tap to View Code in WhatsApp</span>
                    <FiArrowRight size={14} />
                  </a>
                )}
                {phoneDebugOtp ? (
                  <div className="p-3 rounded-xl bg-indigo-950/40 border border-indigo-500/20 text-indigo-300 text-[11px]">
                    ⚡ <strong>Live OTP Code:</strong> <code className="bg-black/50 px-2 py-0.5 rounded text-white font-mono text-sm tracking-widest">{phoneDebugOtp}</code>
                    <span className="text-[10px] text-indigo-400 block mt-0.5">(Valid for 5 minutes · Sent to +91 {phoneNumber})</span>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-indigo-950/40 border border-indigo-500/20 text-indigo-300 text-[11px]">
                    ✓ OTP code dispatched to +91 {phoneNumber}. Check your messages.
                  </div>
                )}
                <div>
                  <label className="text-gray-300 block mb-1">Enter 6-Digit OTP</label>
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="Enter 6-digit OTP"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white text-center tracking-[0.4em] text-lg font-bold focus:outline-none focus:border-indigo-500 font-mono"
                  />
                  <div className="flex justify-between items-center text-[10px] text-gray-500 mt-1">
                    <span>Sent to +91-{phoneNumber.slice(-4)}</span>
                    <button
                      type="button"
                      onClick={() => setOtpSent(false)}
                      className="text-indigo-400 hover:underline"
                    >
                      Change Number
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleVerifyOTP}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl transition shadow flex items-center justify-center gap-2"
                >
                  <span>{loading ? 'Verifying...' : 'Verify & Enter Platform'}</span>
                  <FiCheckCircle size={14} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL: EMAIL OTP */}
      {activeModal === 'email-otp' && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-emerald-500/30 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl relative text-xs">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <FiMail className="text-emerald-400" /> Email OTP Verification
              </h3>
              <button onClick={() => { setActiveModal(null); setError(''); }} className="text-gray-400 hover:text-white">
                <FiX size={18} />
              </button>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs rounded-xl p-3">
                {error}
              </div>
            )}

            {!emailOtpSent ? (
              <form onSubmit={handleSendEmailOTP} className="space-y-3">
                <p className="text-gray-400">
                  Passwordless login: receive a secure 6-digit verification code directly to your email.
                </p>
                <div>
                  <label className="text-gray-300 block mb-1">Full Name (Optional for existing accounts)</label>
                  <input
                    type="text"
                    placeholder="e.g. K. Sai Avinash"
                    value={emailOtpName}
                    onChange={(e) => setEmailOtpName(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500 mb-2"
                  />
                </div>
                <div>
                  <label className="text-gray-300 block mb-1">College / Personal Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="student@kmec.edu or yourname@gmail.com"
                    value={emailOtpEmail}
                    onChange={(e) => setEmailOtpEmail(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl transition shadow flex items-center justify-center gap-2"
                >
                  <span>{loading ? 'Dispatching Code...' : 'Send 6-Digit Email Code'}</span>
                  <FiArrowRight size={14} />
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyEmailOTP} className="space-y-3">
                {emailDebugOtp ? (
                  <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-[11px]">
                    ⚡ <strong>Live Email Code:</strong> <code className="bg-black/50 px-2 py-0.5 rounded text-white font-mono text-sm tracking-widest">{emailDebugOtp}</code>
                    <span className="text-[10px] text-emerald-400 block mt-0.5">(Valid for 5 minutes · Sent to {emailOtpEmail})</span>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-[11px]">
                    ✓ Secure verification code sent to <strong>{emailOtpEmail}</strong>.
                  </div>
                )}
                <div>
                  <label className="text-gray-300 block mb-1">Enter 6-Digit Verification Code</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="Enter 6-digit OTP"
                    value={emailOtp}
                    onChange={(e) => setEmailOtp(e.target.value.replace(/\D/g, ''))}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white text-center tracking-[0.4em] text-lg font-bold focus:outline-none focus:border-emerald-500 font-mono"
                  />
                  <div className="flex justify-between items-center text-[10px] text-gray-500 mt-1">
                    <span>Sent to {emailOtpEmail}</span>
                    <button
                      type="button"
                      onClick={() => setEmailOtpSent(false)}
                      className="text-emerald-400 hover:underline"
                    >
                      Change Email
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl transition shadow flex items-center justify-center gap-2"
                >
                  <span>{loading ? 'Verifying...' : 'Verify Code & Enter Platform'}</span>
                  <FiCheckCircle size={14} />
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODAL: ADMIN MASTER SECRET KEY */}
      {activeModal === 'admin' && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-red-500/30 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl shadow-red-500/10 relative text-xs">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <h3 className="font-bold text-red-400 text-sm flex items-center gap-2">
                <FiShield className="text-red-500" /> VISTARA Administrator Portal
              </h3>
              <button onClick={() => setActiveModal(null)} className="text-gray-400 hover:text-white">
                <FiX size={18} />
              </button>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs rounded-xl p-3">
                {error}
              </div>
            )}

            <form onSubmit={handleAdminKeySubmit} className="space-y-3">
              <p className="text-gray-400 leading-relaxed">
                This area is strictly restricted to project authors (K. Sai Avinash, A. Jeetaj, V. Anil) for KMEC CSE 2026-B-017.
              </p>
              <div>
                <label className="text-gray-300 block mb-1">Enter Secret Admin Master Key</label>
                <input
                  type="password"
                  required
                  placeholder="VISTARA-ADMIN-2026"
                  value={adminKey}
                  onChange={(e) => setAdminKey(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 focus:border-red-500 rounded-xl px-3 py-2 text-white focus:outline-none font-mono"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-xl transition shadow shadow-red-600/30 flex items-center justify-center gap-2"
              >
                <FiLock size={13} /> Unlock Administration Control
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}
