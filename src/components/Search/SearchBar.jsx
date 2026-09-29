import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import {
  FiSearch,
  FiX,
  FiUser,
  FiBriefcase,
  FiFileText,
  FiUserPlus,
  FiCheck,
  FiExternalLink
} from 'react-icons/fi'

export default function SearchBar({ onNavigate, user }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState({ users: [], posts: [], jobs: [] })
  const [loading, setLoading] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [activeFilter, setActiveFilter] = useState('all') // 'all' | 'people' | 'jobs' | 'posts'
  const searchRef = useRef(null)

  // Close search dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Debounced search
  useEffect(() => {
    if (!query.trim()) {
      setResults({ users: [], posts: [], jobs: [] })
      setIsOpen(false)
      return
    }

    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        const res = await axios.get(`/api/search?q=${encodeURIComponent(query)}`)
        setResults(res.data)
        setIsOpen(true)
      } catch (err) {
        console.error('Search query error:', err)
      }
      setLoading(false)
    }, 250)

    return () => clearTimeout(timer)
  }, [query])

  const totalResults =
    (results.users?.length || 0) + (results.jobs?.length || 0) + (results.posts?.length || 0)

  return (
    <div ref={searchRef} className="relative w-full max-w-md">
      {/* Search Input Box */}
      <div className="relative flex items-center">
        <FiSearch className="absolute left-3.5 text-gray-500 text-sm" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.trim() && setIsOpen(true)}
          placeholder="Search KMEC students, skills (React, Node), or jobs..."
          className="w-full bg-gray-900 border border-gray-800 focus:border-indigo-500 rounded-2xl pl-10 pr-9 py-2 text-xs text-white placeholder-gray-500 focus:outline-none transition shadow-inner"
        />
        {query && (
          <button
            onClick={() => {
              setQuery('')
              setIsOpen(false)
            }}
            className="absolute right-3 text-gray-400 hover:text-white"
          >
            <FiX size={14} />
          </button>
        )}
      </div>

      {/* Floating Results Popover */}
      {isOpen && (
        <div className="absolute left-0 right-0 mt-2 bg-gray-900/95 backdrop-blur-xl border border-gray-800 rounded-3xl shadow-2xl z-50 overflow-hidden divide-y divide-gray-800/80 animate-in fade-in duration-150">

          {/* Filter Pills Header */}
          <div className="p-3 bg-gray-950/70 flex items-center justify-between text-xs">
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
              {[
                { id: 'all', label: `All (${totalResults})` },
                { id: 'people', label: `People (${results.users?.length || 0})` },
                { id: 'jobs', label: `Jobs (${results.jobs?.length || 0})` },
                { id: 'posts', label: `Posts (${results.posts?.length || 0})` }
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setActiveFilter(f.id)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold transition ${
                    activeFilter === f.id
                      ? 'bg-indigo-600 text-white'
                      : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {loading && <span className="text-[10px] text-indigo-400 animate-pulse">Searching...</span>}
          </div>

          {/* Results Container */}
          <div className="max-h-96 overflow-y-auto p-2 space-y-3 text-xs">

            {totalResults === 0 && !loading && (
              <div className="p-6 text-center text-gray-500">
                <p className="font-semibold text-gray-400">No matches found for "{query}"</p>
                <p className="text-[11px] text-gray-500 mt-1">Try searching for "Avinash", "React", or "Engineer"</p>
              </div>
            )}

            {/* PEOPLE SECTION */}
            {(activeFilter === 'all' || activeFilter === 'people') && results.users?.length > 0 && (
              <div>
                <p className="px-3 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  Students & Faculty
                </p>
                <div className="space-y-1">
                  {results.users.map(u => (
                    <div
                      key={u._id}
                      className="flex items-center justify-between p-2.5 rounded-2xl hover:bg-gray-800/60 transition group cursor-pointer"
                      onClick={() => {
                        onNavigate('profile')
                        setIsOpen(false)
                      }}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                          {u.name?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-white truncate text-xs group-hover:text-indigo-300 transition">
                            {u.name}
                          </p>
                          <p className="text-[10px] text-gray-400 truncate">{u.bio || u.email}</p>
                        </div>
                      </div>

                      <span className="text-[10px] bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 px-2 py-0.5 rounded-full font-medium">
                        View Profile
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* JOBS SECTION */}
            {(activeFilter === 'all' || activeFilter === 'jobs') && results.jobs?.length > 0 && (
              <div>
                <p className="px-3 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  Open Opportunities
                </p>
                <div className="space-y-1">
                  {results.jobs.map(j => (
                    <div
                      key={j._id}
                      className="p-2.5 rounded-2xl hover:bg-gray-800/60 transition cursor-pointer"
                      onClick={() => {
                        onNavigate('jobs')
                        setIsOpen(false)
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-white text-xs hover:text-indigo-300 transition">
                          {j.title}
                        </h4>
                        <span className="text-[10px] text-green-400 font-semibold">{j.salary}</span>
                      </div>
                      <p className="text-[11px] text-indigo-300 mt-0.5">{j.company} · {j.location}</p>
                      {j.skillsRequired && (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {j.skillsRequired.slice(0, 3).map((s, idx) => (
                            <span key={idx} className="bg-gray-800 text-[9px] text-gray-400 px-1.5 py-0.5 rounded">
                              {s}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* POSTS SECTION */}
            {(activeFilter === 'all' || activeFilter === 'posts') && results.posts?.length > 0 && (
              <div>
                <p className="px-3 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  Network Posts
                </p>
                <div className="space-y-1">
                  {results.posts.map(p => (
                    <div
                      key={p._id}
                      className="p-2.5 rounded-2xl hover:bg-gray-800/60 transition cursor-pointer"
                      onClick={() => {
                        onNavigate('home')
                        setIsOpen(false)
                      }}
                    >
                      <p className="text-[11px] text-gray-300 line-clamp-2">{p.content}</p>
                      <p className="text-[10px] text-gray-500 mt-1">
                        Posted by {p.author?.name || 'Vistara Peer'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Quick Footer */}
          <div className="p-2.5 bg-gray-950/80 text-[10px] text-gray-500 text-center">
            Press <kbd className="bg-gray-800 text-gray-300 px-1.5 py-0.5 rounded border border-gray-700">ESC</kbd> to close · Live query powered by MongoDB Atlas
          </div>

        </div>
      )}
    </div>
  )
}
