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

const DEFAULT_CONTACTS = [
  {
    _id: 'contact_jeetaj',
    name: 'A. Jeetaj',
    roleTag: 'Backend Developer',
    subtitle: 'CSE | KMEC · Working on VISTARA',
    online: true,
    lastMessage: 'Bro, I pushed the APIs. Check once and let me know if it\'s working.',
    time: '10:24 PM',
    unreadCount: 2,
    category: 'All',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=120&q=80'
  },
  {
    _id: 'contact_anil',
    name: 'V. Anil',
    roleTag: 'Frontend Developer',
    subtitle: 'CSE | KMEC · Working on VISTARA',
    online: true,
    lastMessage: 'Let\'s connect tomorrow for the UI review',
    time: '9:56 PM',
    unreadCount: 1,
    category: 'All',
    avatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?auto=format&fit=crop&w=120&q=80'
  },
  {
    _id: 'contact_malathi',
    name: 'Mrs. N. Malathi',
    roleTag: 'Project Guide',
    subtitle: 'Faculty Mentor | CSE KMEC',
    online: true,
    lastMessage: 'Please share the final report draft...',
    time: '7:14 PM',
    unreadCount: 0,
    category: 'Mentors',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80'
  },
  {
    _id: 'contact_harika',
    name: 'Harika Reddy',
    roleTag: 'Student',
    subtitle: 'CSE • 3rd Year',
    online: true,
    lastMessage: 'Got it 👍',
    time: '6:02 PM',
    unreadCount: 0,
    category: 'All',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80'
  },
  {
    _id: 'contact_team_vistara',
    name: 'Project Team (VISTARA)',
    roleTag: '5 members',
    subtitle: 'KMEC CSE Major Project 2026-B-017',
    online: false,
    lastMessage: 'Anil: Updated the Figma designs',
    time: '4:30 PM',
    unreadCount: 0,
    category: 'Groups',
    avatar: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=120&q=80'
  },
  {
    _id: 'contact_placement_cell',
    name: 'Placement Cell - KMEC',
    roleTag: 'Official · 245 members',
    subtitle: 'Campus Recruitment Updates',
    online: false,
    lastMessage: 'New internship opportunity at TCS...',
    time: '2:18 PM',
    unreadCount: 0,
    category: 'Groups',
    avatar: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=120&q=80'
  },
  {
    _id: 'contact_praneeth',
    name: 'Praneeth',
    roleTag: 'ML Enthusiast',
    subtitle: 'CSE • 3rd Year',
    online: true,
    lastMessage: 'Share the dataset bro',
    time: 'Yesterday',
    unreadCount: 0,
    category: 'All',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=120&q=80'
  },
  {
    _id: 'contact_sneha',
    name: 'Sneha Varma',
    roleTag: 'UI/UX Designer',
    subtitle: 'Design Club Lead',
    online: true,
    lastMessage: 'Thanks! Looks great ✨',
    time: 'Yesterday',
    unreadCount: 0,
    category: 'All',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80'
  }
]

const JEETAJ_CHAT_HISTORY = [
  { id: '1', sender: 'them', text: 'Hey Avinash 👋', time: '10:12 PM' },
  { id: '2', sender: 'them', text: 'Bro, I pushed the APIs. Check once and let me know if it\'s working.', time: '10:13 PM' },
  { id: '3', sender: 'them', text: 'Also added authentication and JWT token handling.', time: '10:13 PM' },
  { id: '4', sender: 'me', text: 'Nice bro! 🔥', time: '10:14 PM', status: 'read' },
  { id: '5', sender: 'me', text: 'Let me pull the latest changes and test it.', time: '10:14 PM', status: 'read' },
  { id: '6', sender: 'me', text: 'Did you also push the MongoDB schema updates?', time: '10:15 PM', status: 'read' },
  { id: '7', sender: 'them', text: 'Yes, the updated schema is in the models folder.', time: '10:16 PM' },
  { id: '8', sender: 'them', text: 'I\'ve also created a .env.example file.', time: '10:16 PM' },
  { id: '9', sender: 'me', text: 'Perfect.', time: '10:18 PM', status: 'read' },
  { id: '10', sender: 'me', text: 'I\'ll check everything and deploy it on the test server.', time: '10:19 PM', status: 'read' },
  { id: '11', sender: 'me', text: 'Let\'s connect on a call in 30 mins?', time: '10:19 PM', status: 'read' },
  { id: '12', sender: 'them', text: 'Sure bro 👍', time: '10:20 PM' },
  { id: '13', sender: 'them', text: 'I\'ll be online. Ping me when you\'re ready.', time: '10:20 PM' },
  { id: '14', sender: 'me', text: 'Cool! See you then.', time: '10:21 PM', status: 'read' }
]

export default function MessagesPage({ user }) {
  const [contacts, setContacts] = useState(DEFAULT_CONTACTS)
  const [activeContact, setActiveContact] = useState(DEFAULT_CONTACTS[0])
  const [chatMessages, setChatMessages] = useState(JEETAJ_CHAT_HISTORY)
  const [inputText, setInputText] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')
  const [searchTerm, setSearchTerm] = useState('')
  const [isVideoCallOpen, setIsVideoCallOpen] = useState(false)
  const [isAudioCallOpen, setIsAudioCallOpen] = useState(false)
  const [isCameraActive, setIsCameraActive] = useState(true)
  const [isMicActive, setIsMicActive] = useState(true)

  const messagesEndRef = useRef(null)
  const callVideoRef = useRef(null)
  const callStreamRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [chatMessages])

  // Handle Video Call Start
  const startVideoCall = async () => {
    setIsVideoCallOpen(true)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      callStreamRef.current = stream
      if (callVideoRef.current) {
        callVideoRef.current.srcObject = stream
      }
    } catch (err) {
      console.warn('Camera/Mic permission denied or unavailable, using mock video feed.')
    }
  }

  // Handle End Call
  const endCall = () => {
    if (callStreamRef.current) {
      callStreamRef.current.getTracks().forEach(t => t.stop())
      callStreamRef.current = null
    }
    setIsVideoCallOpen(false)
    setIsAudioCallOpen(false)
  }

  // Handle Send Message
  const handleSendMessage = (e) => {
    e?.preventDefault()
    if (!inputText.trim()) return

    const now = new Date()
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

    const newMsg = {
      id: 'msg_' + Date.now(),
      sender: 'me',
      text: inputText.trim(),
      time: timeStr,
      status: 'read'
    }

    setChatMessages([...chatMessages, newMsg])
    setInputText('')

    // Update last message in contacts list
    setContacts(contacts.map(c => c._id === activeContact._id ? { ...c, lastMessage: inputText.trim(), time: timeStr } : c))
  }

  const filteredContacts = contacts.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.roleTag.toLowerCase().includes(searchTerm.toLowerCase())
    if (activeFilter === 'Unread (3)') return matchesSearch && c.unreadCount > 0
    if (activeFilter === 'Groups') return matchesSearch && c.category === 'Groups'
    if (activeFilter === 'Mentors') return matchesSearch && c.category === 'Mentors'
    return matchesSearch
  })

  return (
    <div className="bg-[#12131C] border border-gray-800/90 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row h-[720px] relative">

      {/* 1. Left Sidebar: Contacts List (Matches media_1790720302262.png) */}
      <div className="w-full md:w-80 border-r border-gray-800/80 flex flex-col bg-[#0E0F17]/95">

        {/* Contacts Header */}
        <div className="p-4 border-b border-gray-800/80 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              Messages <span className="text-xs bg-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded-full font-bold">12</span>
            </h2>
            <button className="text-indigo-400 hover:text-white p-1.5 rounded-xl hover:bg-gray-800 transition">
              <FiEdit size={16} />
            </button>
          </div>

          {/* Search Box */}
          <div className="relative">
            <FiSearch className="absolute left-3 top-2.5 text-gray-500 text-xs" />
            <input
              type="text"
              placeholder="Search contacts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#181926] border border-gray-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/60"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1 text-xs">
            {['All', 'Unread (3)', 'Groups', 'Mentors'].map(filter => (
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

        {/* Contacts List Scrollable */}
        <div className="flex-1 overflow-y-auto no-scrollbar divide-y divide-gray-800/40">
          {filteredContacts.map(contact => {
            const isSelected = activeContact._id === contact._id
            return (
              <div
                key={contact._id}
                onClick={() => {
                  setActiveContact(contact)
                  if (contact._id === 'contact_jeetaj') {
                    setChatMessages(JEETAJ_CHAT_HISTORY)
                  } else {
                    setChatMessages([
                      { id: '1', sender: 'them', text: `Hi Avinash, let's sync up regarding ${contact.name}!`, time: '10:00 AM' }
                    ])
                  }
                }}
                className={`p-3.5 flex items-start gap-3 cursor-pointer transition ${
                  isSelected
                    ? 'bg-gradient-to-r from-indigo-950/60 via-purple-950/40 to-transparent border-l-4 border-indigo-500'
                    : 'hover:bg-gray-800/30'
                }`}
              >
                <div className="relative flex-shrink-0">
                  <img src={contact.avatar} alt={contact.name} className="w-10 h-10 rounded-full object-cover border border-gray-700" />
                  {contact.online && (
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-[#0E0F17] rounded-full" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-white truncate">{contact.name}</h4>
                    <span className="text-[10px] text-gray-500 font-mono">{contact.time}</span>
                  </div>

                  <p className="text-[10px] text-indigo-400 font-medium truncate mt-0.5">
                    {contact.roleTag} {contact.online && '• Online'}
                  </p>

                  <div className="flex items-center justify-between mt-1">
                    <p className="text-[11px] text-gray-400 truncate max-w-[160px]">
                      {contact.lastMessage}
                    </p>
                    {contact.unreadCount > 0 && (
                      <span className="bg-indigo-600 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 ml-1">
                        {contact.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

      </div>

      {/* 2. Right Pane: Chat Window (Matches media_1790720302262.png) */}
      <div className="flex-1 flex flex-col bg-[#0A0B10]/95 justify-between">

        {/* Chat Header */}
        <div className="p-4 border-b border-gray-800/80 flex items-center justify-between bg-[#12131C]">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img src={activeContact.avatar} alt={activeContact.name} className="w-10 h-10 rounded-full object-cover border border-gray-700" />
              {activeContact.online && (
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-[#12131C] rounded-full" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white">{activeContact.name}</h3>
                <span className="text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-md font-semibold">
                  {activeContact.roleTag}
                </span>
                {activeContact.online && (
                  <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Online now
                  </span>
                )}
              </div>
              <p className="text-[10px] text-gray-400">{activeContact.subtitle}</p>
            </div>
          </div>

          {/* Action icons: Call, Video, Info */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsAudioCallOpen(true)}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-xl transition"
              title="Start Voice Call"
            >
              <FiPhone size={17} />
            </button>
            <button
              onClick={startVideoCall}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-xl transition"
              title="Start Video Call"
            >
              <FiVideo size={18} />
            </button>
            <button className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-xl transition">
              <FiInfo size={17} />
            </button>
          </div>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3 no-scrollbar">
          {/* Today Separator Badge */}
          <div className="flex justify-center my-2">
            <span className="bg-[#181926] text-gray-400 text-[10px] font-semibold px-3 py-1 rounded-full border border-gray-800">
              Today
            </span>
          </div>

          {chatMessages.map(msg => {
            const isMe = msg.sender === 'me'
            return (
              <div
                key={msg.id}
                className={`flex items-end gap-2 ${isMe ? 'justify-end' : 'justify-start'}`}
              >
                {!isMe && (
                  <img
                    src={activeContact.avatar}
                    alt="Them"
                    className="w-6 h-6 rounded-full object-cover mb-1"
                  />
                )}

                <div
                  className={`max-w-[75%] sm:max-w-md rounded-2xl px-4 py-2.5 text-xs shadow-md leading-relaxed ${
                    isMe
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-br-none'
                      : 'bg-[#181926] text-gray-200 border border-gray-800 rounded-bl-none'
                  }`}
                >
                  <p>{msg.text}</p>
                  <div className={`flex items-center gap-1 mt-1 text-[9px] ${isMe ? 'justify-end text-blue-200' : 'text-gray-500'}`}>
                    <span>{msg.time}</span>
                    {isMe && <span className="text-cyan-300 font-bold">✓✓</span>}
                  </div>
                </div>
              </div>
            )
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input Bar (Matches media_1790720302262.png) */}
        <form onSubmit={handleSendMessage} className="p-3 sm:p-4 border-t border-gray-800/80 bg-[#12131C] flex items-center gap-2">
          <button type="button" className="text-gray-400 hover:text-white p-2 rounded-xl transition">
            <FiPaperclip size={18} />
          </button>
          <button type="button" className="text-gray-400 hover:text-yellow-400 p-2 rounded-xl transition">
            <FiSmile size={18} />
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={`Message ${activeContact.name}...`}
            className="flex-1 bg-[#181926] border border-gray-800 rounded-2xl px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/60"
          />

          <button
            type="submit"
            disabled={!inputText.trim()}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white p-2.5 rounded-2xl shadow-lg shadow-indigo-600/30 transition active:scale-95"
          >
            <FiSend size={16} />
          </button>
        </form>

      </div>

      {/* 3. WebRTC Video Call Modal */}
      {isVideoCallOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#12131C] border border-gray-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl space-y-4 p-5">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <h3 className="text-sm font-bold text-white">Live Call with {activeContact.name}</h3>
              </div>
              <button onClick={endCall} className="text-gray-400 hover:text-white">
                <FiX size={18} />
              </button>
            </div>

            {/* Video Streams Grid */}
            <div className="grid grid-cols-2 gap-3 h-72">
              {/* Remote Peer Stream */}
              <div className="relative bg-black rounded-2xl overflow-hidden border border-gray-800 flex items-center justify-center">
                <img src={activeContact.avatar} alt="Remote" className="w-20 h-20 rounded-full object-cover shadow-2xl" />
                <span className="absolute bottom-2 left-2 bg-black/60 px-2 py-0.5 rounded text-[10px] text-white font-medium">
                  {activeContact.name} (KMEC)
                </span>
              </div>

              {/* Local User Camera Stream */}
              <div className="relative bg-black rounded-2xl overflow-hidden border border-gray-800 flex items-center justify-center">
                <video ref={callVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                <span className="absolute bottom-2 left-2 bg-black/60 px-2 py-0.5 rounded text-[10px] text-white font-medium">
                  You ({user?.name || 'Avinash'})
                </span>
              </div>
            </div>

            {/* Call Action Bar */}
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

      {/* 4. Audio Call Modal */}
      {isAudioCallOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#12131C] border border-gray-800 rounded-3xl w-full max-w-sm p-6 text-center shadow-2xl space-y-4">
            <div className="w-20 h-20 rounded-full mx-auto overflow-hidden border-2 border-indigo-500 shadow-xl">
              <img src={activeContact.avatar} alt={activeContact.name} className="w-full h-full object-cover" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">{activeContact.name}</h3>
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
