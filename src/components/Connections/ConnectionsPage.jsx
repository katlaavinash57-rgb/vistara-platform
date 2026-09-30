import { useState, useEffect } from 'react'
import axios from 'axios'
import { FiUserPlus, FiCheck, FiUsers, FiClock } from 'react-icons/fi'

export default function ConnectionsPage({ user }) {
  const [pending, setPending] = useState([])
  const [discover, setDiscover] = useState([])
  const [myConnections, setMyConnections] = useState([])
  const [sentRequests, setSentRequests] = useState([])

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token')
      const [pendingRes, discoverRes, myConnsRes] = await Promise.all([
        axios.get('/api/connections/pending', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/connections/discover', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/connections/my-connections', { headers: { Authorization: `Bearer ${token}` } }).catch(() => ({ data: [] }))
      ])
      setPending(pendingRes.data || [])
      setDiscover(discoverRes.data || [])
      setMyConnections(myConnsRes.data || [])
    } catch (err) {
      console.error('Error fetching connections:', err)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleSend = async (targetId) => {
    try {
      const token = localStorage.getItem('token')
      await axios.post(`/api/connections/send/${targetId}`, {}, { headers: { Authorization: `Bearer ${token}` } })
      setSentRequests([...sentRequests, targetId])
    } catch (err) {
      console.error('Send request error:', err)
    }
  }

  const handleAccept = async (requestId) => {
    try {
      const token = localStorage.getItem('token')
      await axios.put(`/api/connections/accept/${requestId}`, {}, { headers: { Authorization: `Bearer ${token}` } })
      setPending(pending.filter(p => p._id !== requestId))
      fetchData()
      alert('Connection accepted!')
    } catch (err) {
      console.error('Accept error:', err)
    }
  }

  return (
    <div className="space-y-6">

      {/* Network Overview Card */}
      <div className="bg-gradient-to-r from-indigo-900/60 to-purple-900/60 border border-indigo-500/30 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <FiUsers className="text-indigo-400" /> Professional Network
            </h2>
            <p className="text-gray-300 text-xs mt-1">
              Connect with alumni, mentors, professors, and peers from KMEC
            </p>
          </div>
          <div className="text-right">
            <span className="text-3xl font-extrabold text-white">{myConnections.length}</span>
            <p className="text-xs text-indigo-300">Active Connections</p>
          </div>
        </div>
      </div>

      {/* Pending Invitations */}
      {pending.length > 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h3 className="text-white font-semibold text-sm flex items-center gap-2 mb-4">
            <FiClock className="text-yellow-400" /> Pending Invitations ({pending.length})
          </h3>
          <div className="space-y-3">
            {pending.map(req => (
              <div key={req._id} className="flex items-center justify-between bg-gray-800/60 rounded-xl p-3 border border-gray-700">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">
                    {req.sender?.name?.charAt(0).toUpperCase() || 'P'}
                  </div>
                  <div>
                    <h4 className="text-white text-sm font-medium">{req.sender?.name || 'Peer Candidate'}</h4>
                    <p className="text-gray-400 text-xs">{req.sender?.email || 'KMEC Student'}</p>
                  </div>
                </div>
                <button
                  onClick={() => handleAccept(req._id)}
                  className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs px-3 py-1.5 rounded-lg font-medium transition"
                >
                  <FiCheck size={14} /> Accept
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Discover People */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <h3 className="text-white font-semibold text-sm mb-4">
          People You May Know from Keshav Memorial Engineering College
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {discover.map(person => {
            const isSent = sentRequests.includes(person._id)
            return (
              <div key={person._id} className="bg-gray-800/50 border border-gray-800 hover:border-gray-700 rounded-2xl p-4 flex flex-col justify-between transition">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white font-bold text-base shadow">
                      {person.name?.charAt(0).toUpperCase() || 'P'}
                    </div>
                    <div>
                      <h4 className="text-white text-sm font-semibold">{person.name}</h4>
                      <p className="text-gray-400 text-xs line-clamp-1">{person.bio || 'KMEC CSE'}</p>
                    </div>
                  </div>

                  {person.skills && person.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2 mb-3">
                      {person.skills.slice(0, 3).map((s, idx) => (
                        <span key={idx} className="bg-gray-700/60 text-gray-300 text-[10px] px-2 py-0.5 rounded-md">
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => handleSend(person._id)}
                  disabled={isSent}
                  className={`w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition ${
                    isSent
                      ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow'
                  }`}
                >
                  {isSent ? (
                    <>
                      <FiCheck size={13} /> Request Sent
                    </>
                  ) : (
                    <>
                      <FiUserPlus size={13} /> Connect
                    </>
                  )}
                </button>
              </div>
            )
          })}
        </div>
      </div>

    </div>
  )
}
