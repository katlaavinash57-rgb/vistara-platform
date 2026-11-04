import { useState } from 'react'
import { FiCalendar, FiMapPin, FiClock, FiCheck, FiUsers, FiTag, FiPlus } from 'react-icons/fi'

export default function EventsPage({ user }) {
  const [events, setEvents] = useState(() => {
    try {
      const saved = localStorage.getItem('vistara_events')
      if (saved) return JSON.parse(saved)
    } catch {}
    return [
      {
        id: 'e1',
        title: 'KMEC Annual Hackathon 2026',
        category: 'Hackathon',
        date: 'Nov 18, 2026',
        time: '9:00 AM - 6:00 PM',
        location: 'KMEC Main Auditorium, Hyderabad',
        attendees: 142,
        isRegistered: true,
        description: '24-hour rapid development sprint addressing Smart Cities, FinTech, and Generative AI problem statements.'
      },
      {
        id: 'e2',
        title: 'Google Cloud & AI Workshop',
        category: 'Technical Workshop',
        date: 'Nov 22, 2026',
        time: '2:00 PM - 5:00 PM',
        location: 'Lab 4, CSE Department',
        attendees: 88,
        isRegistered: false,
        description: 'Hands-on session on Gemini Multimodal APIs, Vertex AI fine-tuning, and scalable microservices architecture.'
      },
      {
        id: 'e3',
        title: 'Campus Placements Mock Interview Drive',
        category: 'Career Prep',
        date: 'Dec 02, 2026',
        time: '10:00 AM - 4:00 PM',
        location: 'Placement Cell & Seminar Hall',
        attendees: 210,
        isRegistered: false,
        description: 'Alumni-led 1-on-1 mock technical and HR rounds with personalized feedback reports for 2026 batch candidates.'
      }
    ]
  })

  const toggleRegister = (id) => {
    const updated = events.map(e => {
      if (e.id === id) {
        const nextState = !e.isRegistered
        return {
          ...e,
          isRegistered: nextState,
          attendees: nextState ? e.attendees + 1 : e.attendees - 1
        }
      }
      return e
    })
    setEvents(updated)
    localStorage.setItem('vistara_events', JSON.stringify(updated))
  }

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-emerald-900/40 via-teal-900/30 to-indigo-900/30 border border-emerald-500/30 rounded-3xl p-6">
        <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">
          <FiCalendar size={14} /> Campus Life & Hackathons
        </div>
        <h2 className="text-2xl font-black text-white">Upcoming Events & Workshops</h2>
        <p className="text-gray-300 text-xs mt-1 max-w-xl">
          Register for technical seminars, cultural events, hackathons, and placement drives organized at KMEC and partner institutions.
        </p>
      </div>

      {/* Events List */}
      <div className="space-y-4">
        {events.map((ev) => (
          <div key={ev.id} className="bg-[#12131C] border border-gray-800/90 hover:border-emerald-500/40 p-5 rounded-2xl transition shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-2 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {ev.category}
                </span>
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <FiUsers size={12} /> {ev.attendees} Registered
                </span>
              </div>
              <h3 className="text-white font-bold text-base">{ev.title}</h3>
              <p className="text-gray-400 text-xs leading-relaxed">{ev.description}</p>
              <div className="flex flex-wrap gap-4 text-xs text-gray-400 pt-1">
                <span className="flex items-center gap-1.5 text-gray-300">
                  <FiCalendar size={13} className="text-emerald-400" /> {ev.date}
                </span>
                <span className="flex items-center gap-1.5 text-gray-300">
                  <FiClock size={13} className="text-emerald-400" /> {ev.time}
                </span>
                <span className="flex items-center gap-1.5 text-gray-300">
                  <FiMapPin size={13} className="text-rose-400" /> {ev.location}
                </span>
              </div>
            </div>

            <div className="flex-shrink-0">
              <button
                onClick={() => toggleRegister(ev.id)}
                className={`w-full md:w-auto px-5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition ${
                  ev.isRegistered
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/30'
                }`}
              >
                {ev.isRegistered ? (
                  <>
                    <FiCheck size={14} /> Registered (RSVPed)
                  </>
                ) : (
                  'RSVP / Register'
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
