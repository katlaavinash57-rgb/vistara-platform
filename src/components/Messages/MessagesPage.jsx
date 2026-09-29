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
  FiMoreVertical
} from 'react-icons/fi'

export default function MessagesPage({ user }) {
  const [contacts, setContacts] = useState([])
  const [activeContact, setActiveContact] = useState(null)
  const [messages, setMessages] = useState([])
  const [inputText, setInputText] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [socket, setSocket] = useState(null)
  const messagesEndRef = useRef(null)

  const myId = user?.id || user?._id || 'user_avinash_1'

  // Scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Setup Socket.io client
  useEffect(() => {
    const newSocket = io('http://localhost:5000', {
      transports: ['websocket', 'polling']
    })

    newSocket.on('connect', () => {
      newSocket.emit('join_user', myId)
    })

    newSocket.on('receive_direct_message', (data) => {
      if (activeContact && (data.sender === activeContact._id || data.recipient === activeContact._id)) {
        setMessages((prev) => [...prev, data])
      }
    })

    setSocket(newSocket)

    return () => newSocket.disconnect()
  }, [myId, activeContact])

  // Fetch contacts
  const fetchContacts = async () => {
    try {
      const token = localStorage.getItem('token')
      const res = await axios.get('/api/messages/conversations', {
        headers: { Authorization: `Bearer ${token}` }
      })
      setContacts(res.data)
      if (res.data.length > 0 && !activeContact) {
        setActiveContact(res.data[0])
      }
    } catch (err) {
      console.error('Fetch contacts error:', err)
    }
  }

  // Fetch messages with activeContact
  const fetchMessages = async (contactId) => {
    try {
      const token = localStorage.getItem('token')
      const res = await axios.get(`/api/messages/${contactId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setMessages(res.data || [])
    } catch (err) {
      console.error('Fetch messages error:', err)
    }
  }

  useEffect(() => {
    fetchContacts()
  }, [])

  useEffect(() => {
    if (activeContact) {
      fetchMessages(activeContact._id)
    }
  }, [activeContact])

  // Send message
  const handleSendMessage = async (e) => {
    e?.preventDefault()
    if (!inputText.trim() || !activeContact) return

    const messageText = inputText.trim()
    setInputText('')

    // Optimistic UI update
    const tempMsg = {
      _id: 'temp_' + Date.now(),
      sender: myId,
      recipient: activeContact._id,
      text: messageText,
      createdAt: new Date()
    }
    setMessages((prev) => [...prev, tempMsg])

    // Emit over WebSocket
    if (socket) {
      socket.emit('send_direct_message', tempMsg)
    }

    // Persist via REST API
    try {
      const token = localStorage.getItem('token')
      await axios.post(
        '/api/messages/send',
        {
          recipientId: activeContact._id,
          text: messageText
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      )
    } catch (err) {
      console.error('Send message persistence error:', err)
    }
  }

  const filteredContacts = contacts.filter((c) =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.bio?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row h-[750px]">

      {/* 1. Left Sidebar: Contacts List */}
      <div className="w-full md:w-80 border-r border-gray-800 flex flex-col bg-gray-950/60">

        {/* Contacts Header */}
        <div className="p-4 border-b border-gray-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-white font-bold text-base flex items-center gap-2">
              <FiMessageSquare className="text-indigo-400" /> Messaging
            </h3>
            <span className="text-[10px] bg-green-500/20 text-green-400 border border-green-500/30 px-2 py-0.5 rounded-full font-bold">
              Live Real-Time
            </span>
          </div>

          {/* Search Contacts */}
          <div className="relative">
            <FiSearch className="absolute left-3 top-2.5 text-gray-500 text-xs" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search contacts..."
              className="w-full bg-gray-900 border border-gray-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Contacts Stream */}
        <div className="flex-1 overflow-y-auto divide-y divide-gray-800/60">
          {filteredContacts.length === 0 ? (
            <div className="p-8 text-center text-gray-500 text-xs">
              No contacts found
            </div>
          ) : (
            filteredContacts.map((contact) => {
              const isSelected = activeContact?._id === contact._id
              return (
                <div
                  key={contact._id}
                  onClick={() => setActiveContact(contact)}
                  className={`p-3.5 flex items-center gap-3 cursor-pointer transition ${
                    isSelected
                      ? 'bg-indigo-600/20 border-l-4 border-indigo-500'
                      : 'hover:bg-gray-900/60'
                  }`}
                >
                  <div className="relative flex-shrink-0">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow">
                      {contact.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    {contact.online && (
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-black rounded-full" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-white text-xs font-semibold truncate">
                        {contact.name}
                      </h4>
                      <span className="text-[10px] text-gray-500">Active</span>
                    </div>
                    <p className="text-gray-400 text-[11px] truncate mt-0.5">
                      {contact.initialMessage || contact.bio || 'KMEC CSE Network'}
                    </p>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

      {/* 2. Right Pane: Active Chat Window */}
      <div className="flex-1 flex flex-col bg-black/40">

        {/* Chat Header */}
        {activeContact ? (
          <div className="p-4 border-b border-gray-800 flex items-center justify-between bg-gray-950/40">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-indigo-700 flex items-center justify-center text-white font-bold text-sm shadow">
                  {activeContact.name?.charAt(0).toUpperCase() || 'U'}
                </div>
                {activeContact.online && (
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-black rounded-full" />
                )}
              </div>
              <div>
                <h4 className="text-white text-sm font-bold flex items-center gap-2">
                  {activeContact.name}
                  <span className="text-[10px] bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 px-2 py-0.5 rounded-full font-medium">
                    {activeContact.role || 'Student'}
                  </span>
                </h4>
                <p className="text-[11px] text-gray-400">
                  {activeContact.bio || 'Keshav Memorial Engineering College'} ·{' '}
                  <span className="text-green-400 font-medium">Online</span>
                </p>
              </div>
            </div>

            <button className="text-gray-400 hover:text-white p-2">
              <FiMoreVertical size={18} />
            </button>
          </div>
        ) : (
          <div className="p-4 border-b border-gray-800 text-gray-400 text-xs">
            Select a peer to start messaging
          </div>
        )}

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 space-y-2">
              <FiMessageSquare size={36} className="text-gray-600" />
              <p className="text-sm font-semibold text-gray-400">No conversation history yet</p>
              <p className="text-xs text-gray-500">Say hello and start collaborating on VISTARA!</p>
            </div>
          ) : (
            messages.map((m, idx) => {
              const isMine =
                m.sender === myId ||
                m.sender?._id === myId ||
                m.sender === 'user_avinash_1'

              return (
                <div
                  key={m._id || idx}
                  className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-xs md:max-w-md rounded-2xl px-4 py-2.5 text-xs shadow-sm leading-relaxed ${
                      isMine
                        ? 'bg-indigo-600 text-white rounded-br-sm'
                        : 'bg-gray-800 text-gray-200 rounded-bl-sm border border-gray-700/60'
                    }`}
                  >
                    {m.text}
                  </div>
                  <span className="text-[9px] text-gray-500 mt-1 px-1">
                    {m.createdAt
                      ? new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      : 'Just now'}
                  </span>
                </div>
              )
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input Form */}
        {activeContact && (
          <form
            onSubmit={handleSendMessage}
            className="p-3 border-t border-gray-800 bg-gray-950/60 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={`Message ${activeContact.name}...`}
              className="flex-1 bg-gray-900 border border-gray-800 focus:border-indigo-500 rounded-2xl px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none transition shadow-inner"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white p-2.5 rounded-2xl transition shadow shadow-indigo-600/30 flex-shrink-0"
            >
              <FiSend size={15} />
            </button>
          </form>
        )}

      </div>

    </div>
  )
}
