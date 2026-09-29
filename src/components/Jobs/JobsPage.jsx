import { useState, useEffect } from 'react'
import axios from 'axios'
import {
  FiBriefcase,
  FiMapPin,
  FiDollarSign,
  FiCheckCircle,
  FiSearch,
  FiPlus,
  FiFilter,
  FiClock,
  FiSend,
  FiX,
  FiShield,
  FiLock,
  FiSmartphone,
  FiCreditCard,
  FiAlertCircle
} from 'react-icons/fi'

export default function JobsPage({ user }) {
  const [jobs, setJobs] = useState([])
  const [myApplications, setMyApplications] = useState([])
  const [activeSubTab, setActiveSubTab] = useState('browse') // 'browse' | 'applications'
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('All')
  const [applyingJobId, setApplyingJobId] = useState(null)
  const [showPostModal, setShowPostModal] = useState(false)

  // Current user state (with KYC updates)
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('vistara_user')
      return saved ? JSON.parse(saved) : (user || {})
    } catch {
      return user || {}
    }
  })

  // Recruiter KYC Identity Verification States
  const [showKycModal, setShowKycModal] = useState(false)
  const [kycType, setKycType] = useState('aadhaar') // 'aadhaar' | 'pan'
  const [kycNumber, setKycNumber] = useState('')
  const [kycPhone, setKycPhone] = useState('')
  const [kycOtp, setKycOtp] = useState('')
  const [kycStep, setKycStep] = useState('form') // 'form' | 'otp'
  const [kycLoading, setKycLoading] = useState(false)
  const [kycError, setKycError] = useState('')
  const [kycSimulatedOtp, setKycSimulatedOtp] = useState(null)
  const [kycWhatsappUrl, setKycWhatsappUrl] = useState(null)
  const [kycSuccessMsg, setKycSuccessMsg] = useState('')

  const [newJob, setNewJob] = useState({
    title: '',
    company: '',
    location: 'Hyderabad',
    type: 'Full-time',
    salary: '₹6 - 9 LPA',
    skillsRequired: '',
    description: ''
  })

  // User skills for match calculation
  const userSkills = currentUser?.skills || ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JavaScript']

  const fetchJobs = async () => {
    try {
      const res = await axios.get('/api/jobs')
      setJobs(res.data)
    } catch (err) {
      console.error('Error fetching jobs:', err)
    }
  }

  const fetchMyApplications = async () => {
    try {
      const token = localStorage.getItem('token')
      if (token) {
        const res = await axios.get('/api/jobs/my-applications', {
          headers: { Authorization: `Bearer ${token}` }
        })
        setMyApplications(res.data)
      }
    } catch (err) {
      console.error('Error fetching applications:', err)
    }
  }

  useEffect(() => {
    fetchJobs()
    fetchMyApplications()
  }, [])

  // Calculate Match % between job requirements and user profile
  const calculateMatch = (requiredSkills = []) => {
    if (!requiredSkills || requiredSkills.length === 0) return 90
    const matched = requiredSkills.filter(req =>
      userSkills.some(us => us.toLowerCase().includes(req.toLowerCase()) || req.toLowerCase().includes(us.toLowerCase()))
    )
    const percentage = Math.round((matched.length / requiredSkills.length) * 100)
    return Math.max(percentage, 50) // Minimum 50% for enthusiastic KMEC candidates
  }

  const handleApply = async (jobId) => {
    setApplyingJobId(jobId)
    try {
      const token = localStorage.getItem('token')
      await axios.post(
        `/api/jobs/${jobId}/apply`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      )
      alert('🎉 1-Click Application Submitted with your VISTARA Verified Profile & Resume!')
      fetchMyApplications()
      fetchJobs()
    } catch (err) {
      alert(err.response?.data?.message || 'Error submitting application')
    }
    setApplyingJobId(null)
  }

  const handleSendKycOtp = async (e) => {
    e.preventDefault()
    setKycError('')
    setKycSuccessMsg('')
    setKycSimulatedOtp(null)

    const cleanNum = kycNumber.trim().toUpperCase()
    const cleanPhone = kycPhone.trim()

    if (kycType === 'aadhaar' && !/^\d{12}$/.test(cleanNum)) {
      setKycError('Please enter a valid 12-digit Aadhaar number')
      return
    }
    if (kycType === 'pan' && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(cleanNum)) {
      setKycError('Please enter a valid 10-character PAN number (e.g. ABCDE1234F)')
      return
    }
    if (!/^\d{10}$/.test(cleanPhone)) {
      setKycError('Please enter a valid 10-digit registered mobile number')
      return
    }

    setKycLoading(true)
    try {
      const token = localStorage.getItem('token')
      const res = await axios.post(
        '/api/auth/kyc/send-otp',
        { idType: kycType, idNumber: cleanNum, phoneNumber: cleanPhone },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setKycStep('otp')
      if (res.data?.otp) {
        setKycSimulatedOtp(res.data.otp)
      }
      if (res.data?.whatsappUrl) {
        setKycWhatsappUrl(res.data.whatsappUrl)
      }
      setKycSuccessMsg(`Government OTP sent to linked mobile +91-${cleanPhone.slice(-4)}`)
    } catch (err) {
      setKycError(err.response?.data?.message || 'Failed to dispatch verification OTP')
    } finally {
      setKycLoading(false)
    }
  }

  const handleVerifyKycOtp = async (e) => {
    e.preventDefault()
    setKycError('')
    setKycSuccessMsg('')

    if (!kycOtp || kycOtp.trim().length !== 6) {
      setKycError('Please enter the 6-digit OTP received on your mobile')
      return
    }

    setKycLoading(true)
    try {
      const token = localStorage.getItem('token')
      const cleanNum = kycNumber.trim().toUpperCase()
      const res = await axios.post(
        '/api/auth/kyc/verify-otp',
        { idType: kycType, idNumber: cleanNum, otp: kycOtp.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      if (res.data?.user) {
        setCurrentUser(res.data.user)
        localStorage.setItem('vistara_user', JSON.stringify(res.data.user))
      }
      setKycSuccessMsg('🎉 Recruiter Identity Authenticated with Government Registry!')
      setTimeout(() => {
        setShowKycModal(false)
        setShowPostModal(true)
        setKycStep('form')
        setKycOtp('')
        setKycSimulatedOtp(null)
      }, 1200)
    } catch (err) {
      setKycError(err.response?.data?.message || 'Invalid or expired OTP')
    } finally {
      setKycLoading(false)
    }
  }

  const handleCreateJob = async (e) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem('token')
      await axios.post(
        '/api/jobs/create',
        newJob,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      alert('Opportunity posted successfully!')
      setShowPostModal(false)
      setNewJob({
        title: '',
        company: '',
        location: 'Hyderabad',
        type: 'Full-time',
        salary: '₹6 - 9 LPA',
        skillsRequired: '',
        description: ''
      })
      fetchJobs()
    } catch (err) {
      if (err.response?.data?.needsKyc) {
        setShowPostModal(false)
        setShowKycModal(true)
        setKycError(err.response?.data?.message)
      } else {
        alert(err.response?.data?.message || 'Error creating job')
      }
    }
  }

  const isApplied = (jobId) => {
    return myApplications.some(app => app.jobId === jobId)
  }

  const filteredJobs = jobs.filter(job => {
    const matchesSearch =
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.skillsRequired?.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesType = filterType === 'All' || job.type === filterType
    return matchesSearch && matchesType
  })

  return (
    <div className="space-y-6">

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-900/70 via-purple-900/60 to-pink-900/50 border border-indigo-500/30 rounded-3xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-indigo-300 tracking-wider uppercase bg-indigo-500/20 px-3 py-1 rounded-full border border-indigo-500/30">
                Campus & Alumni Placement Portal
              </span>
              {currentUser?.isKycVerified && (
                <span className="text-[10px] font-bold text-emerald-300 tracking-wider uppercase bg-emerald-500/20 px-2.5 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1">
                  <FiShield size={11} className="text-emerald-400" /> KYC Verified Recruiter
                </span>
              )}
            </div>
            <h2 className="text-2xl font-black text-white mt-2 flex items-center gap-2">
              <FiBriefcase className="text-indigo-400" /> Career Opportunities
            </h2>
            <p className="text-gray-300 text-xs mt-1">
              Apply to verified tech roles and internships directly with your VISTARA profile.
            </p>
          </div>

          <button
            onClick={() => {
              if (!currentUser?.isKycVerified) {
                setShowKycModal(true)
              } else {
                setShowPostModal(true)
              }
            }}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition shadow-lg self-start sm:self-auto"
          >
            {currentUser?.isKycVerified ? (
              <>
                <FiPlus size={16} /> Post Opportunity
              </>
            ) : (
              <>
                <FiShield size={16} className="text-yellow-400" /> Verify KYC & Post Job
              </>
            )}
          </button>
        </div>
      </div>

      {/* Sub Tabs: Browse vs My Applications */}
      <div className="flex items-center justify-between border-b border-gray-800 pb-3">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveSubTab('browse')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeSubTab === 'browse'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-gray-400 hover:bg-gray-900 hover:text-white'
            }`}
          >
            Explore Openings ({jobs.length})
          </button>
          <button
            onClick={() => setActiveSubTab('applications')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeSubTab === 'applications'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-gray-400 hover:bg-gray-900 hover:text-white'
            }`}
          >
            My Applications ({myApplications.length})
          </button>
        </div>
      </div>

      {/* TAB 1: BROWSE JOBS */}
      {activeSubTab === 'browse' && (
        <div className="space-y-4">

          {/* Search & Filter Toolbar */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <FiSearch className="absolute left-3.5 top-3 text-gray-500 text-sm" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by job title, company, or skill (e.g. React, Node)..."
                className="w-full bg-gray-900 border border-gray-800 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition"
              />
            </div>

            <div className="flex gap-2 overflow-x-auto no-scrollbar">
              {['All', 'Full-time', 'Internship', 'Remote'].map(t => (
                <button
                  key={t}
                  onClick={() => setFilterType(t)}
                  className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition ${
                    filterType === t
                      ? 'bg-gray-800 text-indigo-400 border border-indigo-500/40'
                      : 'bg-gray-900 border border-gray-800 text-gray-400 hover:text-white'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Job Cards List */}
          <div className="space-y-4">
            {filteredJobs.length === 0 ? (
              <div className="bg-gray-900 border border-gray-800 rounded-2xl p-12 text-center text-gray-500">
                <FiBriefcase className="mx-auto text-3xl mb-2 text-gray-600" />
                <p className="text-sm font-semibold text-gray-400">No matching opportunities found</p>
                <p className="text-xs text-gray-500 mt-1">Try searching for other skills or filter criteria.</p>
              </div>
            ) : (
              filteredJobs.map(job => {
                const matchPct = calculateMatch(job.skillsRequired)
                const applied = isApplied(job._id)

                return (
                  <div
                    key={job._id}
                    className="bg-gray-900 border border-gray-800 hover:border-gray-700 rounded-2xl p-5 transition shadow-sm space-y-4"
                  >
                    {/* Top Row: Title, Company, Match Badge */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-bold text-white">{job.title}</h3>
                          {job.verifiedEmployer && (
                            <span className="text-[10px] bg-green-500/20 text-green-400 border border-green-500/30 px-2 py-0.5 rounded-full font-semibold flex items-center gap-1">
                              <FiCheckCircle size={11} /> Verified
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-indigo-300 font-medium mt-0.5">{job.company}</p>
                      </div>

                      {/* Match Score */}
                      <div className="flex items-center gap-2 bg-indigo-950/60 border border-indigo-500/30 px-3 py-1.5 rounded-xl self-start">
                        <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                        <span className="text-xs font-bold text-white">{matchPct}% Match</span>
                        <span className="text-[10px] text-gray-400">with your profile</span>
                      </div>
                    </div>

                    {/* Metadata tags */}
                    <div className="flex flex-wrap items-center gap-4 text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <FiMapPin size={13} className="text-gray-500" /> {job.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <FiDollarSign size={13} className="text-gray-500" /> {job.salary}
                      </span>
                      <span className="bg-gray-800 border border-gray-700 px-2.5 py-0.5 rounded-md text-[11px] text-gray-300">
                        {job.type}
                      </span>
                    </div>

                    {/* Description */}
                    <p className="text-xs text-gray-300 leading-relaxed">
                      {job.description}
                    </p>

                    {/* Required Skills */}
                    {job.skillsRequired && job.skillsRequired.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {job.skillsRequired.map((s, idx) => (
                          <span
                            key={idx}
                            className="bg-gray-800/80 border border-gray-700/80 text-gray-300 text-[11px] px-2.5 py-1 rounded-lg"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Apply Action */}
                    <div className="border-t border-gray-800 pt-3 flex items-center justify-between">
                      <span className="text-[11px] text-gray-500">
                        {job.applicants?.length || 0} students applied
                      </span>

                      <button
                        onClick={() => handleApply(job._id)}
                        disabled={applied || applyingJobId === job._id}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition ${
                          applied
                            ? 'bg-green-600/20 text-green-400 border border-green-500/30 cursor-default'
                            : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow'
                        }`}
                      >
                        {applied ? (
                          <>
                            <FiCheckCircle size={14} /> Applied with VISTARA CV
                          </>
                        ) : (
                          <>
                            <FiSend size={13} /> {applyingJobId === job._id ? 'Submitting...' : '1-Click Apply'}
                          </>
                        )}
                      </button>
                    </div>

                  </div>
                )
              })
            )}
          </div>

        </div>
      )}

      {/* TAB 2: MY APPLICATIONS TRACKER */}
      {activeSubTab === 'applications' && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden shadow">
          <div className="px-6 py-4 border-b border-gray-800">
            <h3 className="text-white font-bold text-sm">Application Status Tracker</h3>
            <p className="text-gray-400 text-xs">Track real-time progress of roles you've applied to.</p>
          </div>

          {myApplications.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <p className="text-sm font-medium">You haven't submitted any applications yet.</p>
              <p className="text-xs text-gray-600 mt-1">Browse open roles and apply with 1 click!</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-800">
              {myApplications.map((app, i) => (
                <div key={i} className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="text-white text-sm font-bold">{app.title}</h4>
                    <p className="text-indigo-300 text-xs font-medium">{app.company} · {app.location}</p>
                    <p className="text-gray-500 text-[10px] mt-1">
                      Applied: {new Date(app.appliedAt).toLocaleDateString()} · Package: {app.salary}
                    </p>
                  </div>

                  <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-3 py-1 rounded-full text-xs font-semibold">
                    ✓ {app.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Recruiter Government KYC Identity Verification Modal */}
      {showKycModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-indigo-500/40 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl relative text-left">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                  <FiShield size={18} />
                </div>
                <div>
                  <h3 className="text-white font-bold text-sm">Recruiter Identity Verification</h3>
                  <p className="text-gray-400 text-[10px]">Government Aadhaar / PAN Verification</p>
                </div>
              </div>
              <button onClick={() => setShowKycModal(false)} className="text-gray-400 hover:text-white">
                <FiX size={18} />
              </button>
            </div>

            <div className="bg-indigo-950/40 border border-indigo-500/30 rounded-2xl p-3 text-[11px] text-indigo-200 flex items-start gap-2">
              <FiLock className="text-indigo-400 flex-shrink-0 mt-0.5" />
              <span>
                To protect KMEC students from fraud and ghost hiring, all job posters must authenticate their identity via <strong>UIDAI Aadhaar</strong> or <strong>Income Tax PAN</strong> with an OTP sent to their linked mobile number.
              </span>
            </div>

            {kycError && (
              <div className="bg-red-950/50 border border-red-500/40 rounded-xl p-2.5 text-xs text-red-300 flex items-center gap-2">
                <FiAlertCircle className="text-red-400 flex-shrink-0" />
                <span>{kycError}</span>
              </div>
            )}

            {kycSuccessMsg && (
              <div className="bg-emerald-950/50 border border-emerald-500/40 rounded-xl p-2.5 text-xs text-emerald-300 flex items-center gap-2">
                <FiCheckCircle className="text-emerald-400 flex-shrink-0" />
                <span>{kycSuccessMsg}</span>
              </div>
            )}

            {kycSimulatedOtp && (
              <div className="bg-yellow-950/50 border border-yellow-500/40 rounded-xl p-2.5 text-xs text-yellow-200">
                ⚡ <strong>Live Recruiter OTP:</strong> <code className="bg-black/50 px-2 py-0.5 rounded text-white font-mono text-sm tracking-widest">{kycSimulatedOtp}</code>
                <span className="text-[10px] text-yellow-400 block mt-0.5">(Valid for 5 minutes · sent to your linked mobile)</span>
              </div>
            )}

            {kycStep === 'form' ? (
              <form onSubmit={handleSendKycOtp} className="space-y-3.5 text-xs">
                <div>
                  <label className="text-gray-300 font-semibold block mb-1.5">Select Government ID Document</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setKycType('aadhaar')}
                      className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                        kycType === 'aadhaar'
                          ? 'bg-indigo-600/30 border-indigo-500 text-white'
                          : 'bg-gray-800/60 border-gray-700 text-gray-400 hover:text-white'
                      }`}
                    >
                      <FiCreditCard size={14} /> Aadhaar (12-Digit)
                    </button>
                    <button
                      type="button"
                      onClick={() => setKycType('pan')}
                      className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                        kycType === 'pan'
                          ? 'bg-indigo-600/30 border-indigo-500 text-white'
                          : 'bg-gray-800/60 border-gray-700 text-gray-400 hover:text-white'
                      }`}
                    >
                      <FiShield size={14} /> PAN Card (10-Char)
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-gray-300 font-semibold block mb-1">
                    {kycType === 'aadhaar' ? 'Aadhaar Number (UIDAI)' : 'Permanent Account Number (PAN)'}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={kycType === 'aadhaar' ? 12 : 10}
                    placeholder={kycType === 'aadhaar' ? 'e.g. 548912348765 (12 digits)' : 'e.g. ABCDE1234F'}
                    value={kycNumber}
                    onChange={(e) => setKycNumber(e.target.value.toUpperCase())}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3.5 py-2 text-white font-mono tracking-wider focus:outline-none focus:border-indigo-500"
                  />
                  <span className="text-[10px] text-gray-500 mt-1 block">
                    {kycType === 'aadhaar' ? '12 digits numeric without spaces' : '10 alphanumeric characters (format: ABCDE1234F)'}
                  </span>
                </div>

                <div>
                  <label className="text-gray-300 font-semibold block mb-1 flex items-center gap-1">
                    <FiSmartphone size={13} className="text-indigo-400" /> Linked Mobile Number (for OTP)
                  </label>
                  <div className="flex gap-2">
                    <span className="bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-gray-400 text-xs font-mono">
                      +91
                    </span>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      placeholder="9876543210"
                      value={kycPhone}
                      onChange={(e) => setKycPhone(e.target.value.replace(/\D/g, ''))}
                      className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-3.5 py-2 text-white font-mono focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <span className="text-[10px] text-gray-500 mt-1 block">
                    OTP will be dispatched to this mobile registered with your {kycType.toUpperCase()}.
                  </span>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowKycModal(false)}
                    className="px-4 py-2 rounded-xl text-gray-400 hover:bg-gray-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={kycLoading}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold px-5 py-2 rounded-xl transition shadow flex items-center gap-1.5"
                  >
                    {kycLoading ? 'Dispatching...' : 'Send Verification OTP'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleVerifyKycOtp} className="space-y-3.5 text-xs">
                {kycWhatsappUrl && (
                  <a
                    href={kycWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-[#25D366] hover:bg-[#1ebd5b] text-white font-bold py-2 px-3 rounded-xl transition shadow flex items-center justify-center gap-1.5 text-center text-xs"
                  >
                    <span>📲 Tap to View KYC Code in WhatsApp</span>
                  </a>
                )}
                <div>
                  <label className="text-gray-300 font-semibold block mb-1">
                    Enter 6-Digit Mobile OTP
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="Enter 6-digit OTP"
                    value={kycOtp}
                    onChange={(e) => setKycOtp(e.target.value.replace(/\D/g, ''))}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-center text-lg tracking-[0.4em] font-mono text-white focus:outline-none focus:border-indigo-500"
                  />
                  <div className="flex justify-between items-center text-[11px] text-gray-400 mt-1.5">
                    <span>Sent to +91-{kycPhone.slice(-4)}</span>
                    <button
                      type="button"
                      onClick={() => setKycStep('form')}
                      className="text-indigo-400 hover:underline"
                    >
                      Change Details
                    </button>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setKycStep('form')
                      setShowKycModal(false)
                    }}
                    className="px-4 py-2 rounded-xl text-gray-400 hover:bg-gray-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={kycLoading}
                    className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold px-5 py-2 rounded-xl transition shadow flex items-center gap-1.5"
                  >
                    {kycLoading ? 'Verifying...' : 'Verify & Authorize Identity'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Post Opportunity Modal */}
      {showPostModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <h3 className="text-white font-bold text-base flex items-center gap-2">
                <FiBriefcase className="text-indigo-400" /> Post New Job / Internship
              </h3>
              <button onClick={() => setShowPostModal(false)} className="text-gray-400 hover:text-white">
                <FiX size={20} />
              </button>
            </div>

            <div className="bg-emerald-950/40 border border-emerald-500/30 rounded-2xl p-2.5 text-[11px] text-emerald-300 flex items-center gap-2">
              <FiShield className="text-emerald-400 flex-shrink-0" />
              <span>
                KYC Verified Recruiter: <strong>{currentUser?.kycType ? currentUser.kycType.toUpperCase() : 'UIDAI Verified'}</strong> ({currentUser?.kycIdMasked || 'Verified ID'})
              </span>
            </div>

            <form onSubmit={handleCreateJob} className="space-y-3 text-xs">
              <div>
                <label className="text-gray-300 block mb-1">Job Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Associate Software Engineer"
                  value={newJob.title}
                  onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-300 block mb-1">Company Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. VISTARA Labs"
                    value={newJob.company}
                    onChange={(e) => setNewJob({ ...newJob, company: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-gray-300 block mb-1">Location</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Hyderabad / Remote"
                    value={newJob.location}
                    onChange={(e) => setNewJob({ ...newJob, location: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-300 block mb-1">Job Type</label>
                  <select
                    value={newJob.type}
                    onChange={(e) => setNewJob({ ...newJob, type: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option>Full-time</option>
                    <option>Internship</option>
                    <option>Remote</option>
                    <option>Contract</option>
                  </select>
                </div>
                <div>
                  <label className="text-gray-300 block mb-1">CTC / Stipend</label>
                  <input
                    type="text"
                    placeholder="e.g. ₹7.5 LPA or ₹30k/mo"
                    value={newJob.salary}
                    onChange={(e) => setNewJob({ ...newJob, salary: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-gray-300 block mb-1">Required Skills (comma-separated)</label>
                <input
                  type="text"
                  placeholder="React.js, Node.js, Express, MongoDB"
                  value={newJob.skillsRequired}
                  onChange={(e) => setNewJob({ ...newJob, skillsRequired: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-gray-300 block mb-1">Role Description</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Briefly describe responsibilities, requirements, and interview rounds..."
                  value={newJob.description}
                  onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPostModal(false)}
                  className="px-4 py-2 rounded-xl text-gray-400 hover:bg-gray-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2 rounded-xl transition shadow"
                >
                  Publish Listing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}
