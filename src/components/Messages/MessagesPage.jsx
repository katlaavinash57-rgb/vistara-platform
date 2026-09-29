import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import io from 'socket.io-client'
import {
  FiSend,
  FiUser,
  FiSearch,
  FiMessageSquare,
  FiCheck,
  FiCircle,
  FiMoreVertical,
  FiPhone,
  FiVideo,
  FiInfo,
  FiPaperclip,
  FiSmile,
  FiEdit,
  FiX,
  FiMic,
  FiMicOff,
  FiVideoOff,
  FiPhoneOff
} from 'react-icons/fi'

export default function MessagesPage({ user }) {
  const [contacts, setContacts] = useState([])
  const [activeContact, setActiveContact] = useState(null)
  const [chatMessages, setChatMessages] = useState([])
  const [inputText, setInputText] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')
  const [searchTerm, setSearchTerm] = useState('')
  const [isVideoCallOpen, setIsVideoCallOpen] = useState(false)
  const [isAudioCallOpen, setIsAudioCallOpen] = useState(false)
  const [isCameraActive, setIsCameraActive] = useState(true)
  const [isMicActive, setIsMicActive] = useState(true)
  const [socket, setSocket] = useState(null)

  const messagesEndRef = useRef(null)
  const callVideoRef = useRef(null)
  const callStreamRef = useRef(null)

  const myId = user?.id || user?._id || 'user_local'

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [chatMessages])

  // Setup Socket.io connection
  useEffect(() => {
    const s = io('http://localhost:5000', {
      transports: ['websocket', 'polling']
    })

    s.on('connect', () => {
      s.emit('join_user', myId)
    })

    s.on('receive_direct_message', (data) => {
      if (activeContact && (data.sender === activeContact._id || data.recipient === activeContact._id)) {
        setChatMessages((prev) => [...prev, data])
      }
    })

    setSocket(s)

    return () => s.disconnect()
  }, [myId, activeContact])

  // Fetch real contacts from MongoDB Atlas
  const fetchRealContacts = async () => {
    try {
      const token = localStorage.getItem('token')
      const res = await axios.get('/api/messages/conversations', {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.data && res.data.length > 0) {
        setContacts(res.data)
        if (!activeContact) {
          setActiveContact(res.data[0])
        }
      }
    } catch (err) {
      console.warn('Fetch real contacts warning:', err.message)
    }
  }

  // Fetch real messages with active contact
  const fetchMessagesWithUser = async (contactId) => {
    try {
      const token = localStorage.getItem('token')
      const res = await axios.get(`/api/messages/${contactId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setChatMessages(res.data || [])
    } catch (err) {
      console.warn('Fetch messages warning:', err.message)
      setChatMessages([])
    }
  }

  useEffect(() => {
    fetchRealContacts()
  }, [])

  useEffect(() => {
    if (activeContact && (activeContact._id || activeContact.id)) {
      fetchMessagesWithUser(activeContact._id || activeContact.id)
    }
  }, [activeContact])

  // Start Video Call with real WebRTC device camera
  const startVideoCall = async () => {
    setIsVideoCallOpen(true)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      callStreamRef.current = stream
      if (callVideoRef.current) {
        callVideoRef.current.srcObject = stream
      }
    } catch (err) {
      console.warn('Camera/Mic permission denied or not supported in this environment.')
    }
  }

  // End Call
  const endCall = () => {
    if (callStreamRef.current) {
      callStreamRef.current.getTracks().forEach(t => t.stop())
      callStreamRef.current = null
    }
    setIsVideoCallOpen(false)
    setIsAudioCallOpen(false)
  }

  // Handle Send Real Message
  const handleSendMessage = async (e) => {
    e?.preventDefault()
    if (!inputText.trim() || !activeContact) return

    const messageText = inputText.trim()
    setInputText('')

    const recipientId = activeContact._id || activeContact.id
    const tempMsg = {
      _id: 'msg_' + Date.now(),
      sender: myId,
      recipient: recipientId,
      text: messageText,
      createdAt: new Date().toISOString()
    }

    setChatMessages((prev) => [...prev, tempMsg])

    // Emit over Socket.io
    if (socket) {
      socket.emit('send_direct_message', tempMsg)
    }

    // Persist to MongoDB Atlas
    try {
      const token = localStorage.getItem('token')
      await axios.post(
        '/api/messages/send',
        { recipientId, text: messageText },
        { headers: { Authorization: `Bearer ${token}` } }
      )
    } catch (err) {
      console.warn('Message saved locally, server sync notice:', err.message)
    }
  }

  const filteredContacts = contacts.filter(c => {
    const name = c.name || ''
    const role = c.role || ''
    const matchesSearch = name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          role.toLowerCase().includes(searchTerm.toLowerCase())
    if (activeFilter === 'Mentors') return matchesSearch && (role.toLowerCase() === 'mentor' || name.includes('Mrs.') || name.includes('Prof.'))
    if (activeFilter === 'Groups') return matchesSearch && (role.toLowerCase().includes('group') || name.includes('Team'))
    return matchesSearch
  })

  return (
    <div className="bg-[#12131C] border border-gray-800/90 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row h-[720px] relative">

      {/* 1. Left Sidebar: Contacts List */}
      <div className="w-full md:w-80 border-r border-gray-800/80 flex flex-col bg-[#0E0F17]/95">

        {/* Contacts Header */}
        <div className="p-4 border-b border-gray-800/80 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              Messages <span className="text-xs bg-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded-full font-bold">{contacts.length}</span>
            </h2>
          </div>

          {/* Search Box */}
          <div className="relative">
            <FiSearch className="absolute left-3 top-2.5 text-gray-500 text-xs" />
            <input
              type="text"
              placeholder="Search real contacts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#181926] border border-gray-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/60"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1 text-xs">
            {['All', 'Mentors', 'Groups'].map(filter => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-3 py-1 rounded-xl font-semibold transition whitespace-nowrap text-[11px] ${
                  activeFilter === filter
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow shadow-indigo-600/20'
                    : 'bg-[#181926] text-gray-400 hover:text-white'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* Real Contacts List Scrollable */}
        <div className="flex-1 overflow-y-auto no-scrollbar divide-y divide-gray-800/40">
          {filteredContacts.length === 0 ? (
            <div className="p-6 text-center text-gray-500 text-xs">
              No contacts found yet. When other KMEC students sign in, they will appear here!
            </div>
          ) : (
            filteredContacts.map(contact => {
              const isSelected = activeContact && (activeContact._id === contact._id || activeContact.id === contact.id)
              return (
                <div
                  key={contact._id || contact.id}
                  onClick={() => setActiveContact(contact)}
                  className={`p-3.5 flex items-start gap-3 cursor-pointer transition ${
                    isSelected
                      ? 'bg-gradient-to-r from-indigo-950/60 via-purple-950/40 to-transparent border-l-4 border-indigo-500'
                      : 'hover:bg-gray-800/30'
                  }`}
                >
                  <div className="relative flex-shrink-0">
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-sm border border-gray-700">
                      {contact.profilePicture ? (
                        <img src={contact.profilePicture} alt={contact.name} className="w-full h-full object-cover" />
                      ) : (
                        contact.name?.charAt(0).toUpperCase() || 'U'
                      )}
                    </div>
                    {contact.online && (
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-[#0E0F17] rounded-full" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-white truncate">{contact.name}</h4>
                    </div>

                    <p className="text-[10px] text-indigo-400 font-medium truncate mt-0.5 capitalize">
                      {contact.role || 'KMEC Student'}
                    </p>

                    <p className="text-[11px] text-gray-400 truncate mt-1">
                      {contact.email || contact.bio || 'Available on VISTARA'}
                    </p>
                  </div>
                </div>
              )
            })
          )}
        </div>

      </div>

      {/* 2. Right Pane: Chat Window */}
      <div className="flex-1 flex flex-col bg-[#0A0B10]/95 justify-between">

        {/* Chat Header */}
        {activeContact ? (
          <div className="p-4 border-b border-gray-800/80 flex items-center justify-between bg-[#12131C]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full overflow-hidden bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-sm border border-gray-700">
                {activeContact.profilePicture ? (
                  <img src={activeContact.profilePicture} alt={activeContact.name} className="w-full h-full object-cover" />
                ) : (
                  activeContact.name?.charAt(0).toUpperCase() || 'U'
                )}
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-white">{activeContact.name}</h3>
                  <span className="text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-md font-semibold capitalize">
                    {activeContact.role || 'Student'}
                  </span>
                  <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Online
                  </span>
                </div>
                <p className="text-[10px] text-gray-400">{activeContact.email}</p>
              </div>
            </div>

            {/* Action icons */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsAudioCallOpen(true)}
                className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-xl transition"
                title="Voice Call"
              >
                <FiPhone size={17} />
              </button>
              <button
                onClick={startVideoCall}
                className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-xl transition"
                title="Video Call"
              >
                <FiVideo size={18} />
              </button>
            </div>
          </div>
        ) : (
          <div className="p-4 border-b border-gray-800/80 text-gray-400 text-xs">
            Select a contact to begin messaging
          </div>
        )}

        {/* Real Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3 no-scrollbar">
          {chatMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-gray-500 space-y-2">
              <FiMessageSquare size={32} className="text-gray-600 mb-1" />
              <p className="text-sm font-semibold text-gray-400">Direct message with {activeContact?.name}</p>
              <p className="text-xs text-gray-600 max-w-xs">
                Send a real-time message to connect. Messages are synced live via WebSockets.
              </p>
            </div>
          ) : (
            chatMessages.map((msg, idx) => {
              const isMe = msg.sender === myId || msg.sender?._id === myId || msg.sender?.id === myId
              return (
                <div
                  key={msg._id || msg.id || idx}
                  className={`flex items-end gap-2 ${isMe ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[75%] sm:max-w-md rounded-2xl px-4 py-2.5 text-xs shadow-md leading-relaxed ${
                      isMe
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-br-none'
                        : 'bg-[#181926] text-gray-200 border border-gray-800 rounded-bl-none'
                    }`}
                  >
                    <p>{msg.text}</p>
                    <div className={`flex items-center gap-1 mt-1 text-[9px] ${isMe ? 'justify-end text-blue-200' : 'text-gray-500'}`}>
                      <span>{new Date(msg.createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      {isMe && <span className="text-cyan-300 font-bold">✓✓</span>}
                    </div>
                  </div>
                </div>
              )
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input Bar */}
        <form onSubmit={handleSendMessage} className="p-3 sm:p-4 border-t border-gray-800/80 bg-[#12131C] flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={activeContact ? `Message ${activeContact.name}...` : 'Select a contact...'}
            disabled={!activeContact}
            className="flex-1 bg-[#181926] border border-gray-800 rounded-2xl px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/60 disabled:opacity-40"
          />

          <button
            type="submit"
            disabled={!inputText.trim() || !activeContact}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white p-2.5 rounded-2xl shadow-lg shadow-indigo-600/30 transition active:scale-95"
          >
            <FiSend size={16} />
          </button>
        </form>

      </div>

      {/* WebRTC Real Video Call Modal */}
      {isVideoCallOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#12131C] border border-gray-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl space-y-4 p-5">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <h3 className="text-sm font-bold text-white">Live Call with {activeContact?.name}</h3>
              </div>
              <button onClick={endCall} className="text-gray-400 hover:text-white">
                <FiX size={18} />
              </button>
            </div>

            <div className="relative aspect-video bg-black rounded-2xl overflow-hidden border border-gray-800 flex items-center justify-center">
              <video ref={callVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
              <span className="absolute bottom-2 left-2 bg-black/60 px-2 py-0.5 rounded text-[10px] text-white font-medium">
                You ({user?.name || 'Avinash'}) · Real Camera
              </span>
            </div>

            <div className="flex items-center justify-center gap-4 pt-2">
              <button
                onClick={() => setIsMicActive(!isMicActive)}
                className={`p-3 rounded-full transition ${isMicActive ? 'bg-gray-800 text-white' : 'bg-red-500/20 text-red-400 border border-red-500'}`}
              >
                {isMicActive ? <FiMic size={18} /> : <FiMicOff size={18} />}
              </button>
              <button
                onClick={() => setIsCameraActive(!isCameraActive)}
                className={`p-3 rounded-full transition ${isCameraActive ? 'bg-gray-800 text-white' : 'bg-red-500/20 text-red-400 border border-red-500'}`}
              >
                {isCameraActive ? <FiVideo size={18} /> : <FiVideoOff size={18} />}
              </button>
              <button
                onClick={endCall}
                className="p-3 bg-red-600 hover:bg-red-700 text-white rounded-full shadow-lg transition active:scale-95"
                title="End Call"
              >
                <FiPhoneOff size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Audio Call Modal */}
      {isAudioCallOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#12131C] border border-gray-800 rounded-3xl w-full max-w-sm p-6 text-center shadow-2xl space-y-4">
            <div className="w-20 h-20 rounded-full mx-auto overflow-hidden border-2 border-indigo-500 shadow-xl flex items-center justify-center bg-indigo-700 font-bold text-2xl text-white">
              {activeContact?.profilePicture ? (
                <img src={activeContact.profilePicture} alt={activeContact.name} className="w-full h-full object-cover" />
              ) : (
                activeContact?.name?.charAt(0).toUpperCase() || 'U'
              )}
            </div>
            <div>
              <h3 className="text-base font-bold text-white">{activeContact?.name}</h3>
              <p className="text-xs text-indigo-400 font-medium mt-0.5">Calling via VISTARA WebRTC...</p>
            </div>

            <div className="flex items-center justify-center gap-4 pt-4">
              <button onClick={() => setIsMicActive(!isMicActive)} className="p-3 bg-gray-800 text-white rounded-full">
                {isMicActive ? <FiMic size={18} /> : <FiMicOff size={18} />}
              </button>
              <button onClick={endCall} className="p-3 bg-red-600 text-white rounded-full shadow-lg">
                <FiPhoneOff size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
