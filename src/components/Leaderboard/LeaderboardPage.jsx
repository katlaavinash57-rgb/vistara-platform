import { useState } from 'react'
import { FiAward, FiTrendingUp, FiCheckCircle, FiStar, FiShield, FiUsers } from 'react-icons/fi'

export default function LeaderboardPage({ user }) {
  const [filter, setFilter] = useState('All')

  const topStudents = [
    {
      rank: 1,
      name: 'K. Sai Avinash',
      role: 'Full Stack & Lead',
      department: 'CSE 2026',
      score: 98,
      projects: 6,
      streak: '18 Days',
      badge: 'Gold Contributor'
    },
    {
      rank: 2,
      name: 'A. Jeetaj',
      role: 'Backend Architect',
      department: 'CSE 2026',
      score: 94,
      projects: 5,
      streak: '14 Days',
      badge: 'Silver Contributor'
    },
    {
      rank: 3,
      name: 'V. Anil',
      role: 'Database & Cloud Engineer',
      department: 'CSE 2026',
      score: 91,
      projects: 4,
      streak: '12 Days',
      badge: 'Bronze Contributor'
    },
    {
      rank: 4,
      name: 'P. Sneha Reddy',
      role: 'AI / Data Science Enthusiast',
      department: 'CSE-AIML',
      score: 87,
      projects: 3,
      streak: '9 Days',
      badge: 'Top Coder'
    },
    {
      rank: 5,
      name: 'M. Rahul Varma',
      role: 'DevOps & Cloud Specialist',
      department: 'IT 2026',
      score: 84,
      projects: 3,
      streak: '7 Days',
      badge: 'Innovator'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-amber-900/40 via-yellow-900/30 to-purple-900/30 border border-yellow-500/30 rounded-3xl p-6">
        <div className="flex items-center gap-2 text-yellow-400 text-xs font-bold uppercase tracking-wider mb-1">
          <FiAward size={14} /> KMEC Engineering Rankings
        </div>
        <h2 className="text-2xl font-black text-white">Campus Talent Leaderboard</h2>
        <p className="text-gray-300 text-xs mt-1 max-w-xl">
          Recognizing outstanding student developers, project contributors, and coding sprint champions across KMEC batches.
        </p>
      </div>

      {/* Podium Top 3 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Rank 2 */}
        <div className="bg-[#12131C] border border-gray-800 p-5 rounded-2xl flex flex-col items-center text-center order-2 sm:order-1 sm:mt-6 shadow-xl">
          <span className="w-8 h-8 rounded-full bg-slate-600/30 text-slate-300 border border-slate-500/40 flex items-center justify-center font-black text-sm mb-2">2</span>
          <h4 className="text-white font-bold text-sm">{topStudents[1].name}</h4>
          <p className="text-gray-400 text-[10px]">{topStudents[1].department}</p>
          <div className="mt-3 bg-gray-800/80 px-3 py-1 rounded-full text-indigo-300 font-extrabold text-xs">
            {topStudents[1].score} pts
          </div>
        </div>

        {/* Rank 1 */}
        <div className="bg-gradient-to-b from-yellow-950/30 to-[#12131C] border border-yellow-500/40 p-6 rounded-2xl flex flex-col items-center text-center order-1 sm:order-2 shadow-2xl relative">
          <div className="absolute -top-3 bg-yellow-500 text-black text-[10px] font-black px-3 py-0.5 rounded-full uppercase tracking-wider shadow-lg">
            Champion
          </div>
          <span className="w-10 h-10 rounded-full bg-yellow-500/30 text-yellow-300 border border-yellow-400/50 flex items-center justify-center font-black text-base mb-2">1</span>
          <h4 className="text-white font-black text-base">{topStudents[0].name}</h4>
          <p className="text-yellow-400/80 text-[11px] font-medium">{topStudents[0].department}</p>
          <div className="mt-3 bg-yellow-500/20 text-yellow-300 border border-yellow-500/30 px-4 py-1 rounded-full font-black text-sm">
            {topStudents[0].score} pts
          </div>
        </div>

        {/* Rank 3 */}
        <div className="bg-[#12131C] border border-gray-800 p-5 rounded-2xl flex flex-col items-center text-center order-3 sm:order-3 sm:mt-8 shadow-xl">
          <span className="w-8 h-8 rounded-full bg-amber-800/30 text-amber-400 border border-amber-600/40 flex items-center justify-center font-black text-sm mb-2">3</span>
          <h4 className="text-white font-bold text-sm">{topStudents[2].name}</h4>
          <p className="text-gray-400 text-[10px]">{topStudents[2].department}</p>
          <div className="mt-3 bg-gray-800/80 px-3 py-1 rounded-full text-indigo-300 font-extrabold text-xs">
            {topStudents[2].score} pts
          </div>
        </div>
      </div>

      {/* Full Leaderboard Table */}
      <div className="bg-[#12131C] border border-gray-800/90 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-gray-800 flex items-center justify-between">
          <h3 className="text-xs font-bold text-white flex items-center gap-2">
            <FiTrendingUp className="text-yellow-400" /> Complete Student Standings
          </h3>
          <span className="text-[10px] text-gray-400">Refreshed from Real Projects & Activity</span>
        </div>

        <div className="divide-y divide-gray-800/60">
          {topStudents.map((s) => (
            <div key={s.rank} className="p-3.5 flex items-center justify-between hover:bg-gray-800/30 transition text-xs">
              <div className="flex items-center gap-3">
                <span className={`w-6 text-center font-black ${
                  s.rank === 1 ? 'text-yellow-400' : s.rank === 2 ? 'text-slate-300' : s.rank === 3 ? 'text-amber-500' : 'text-gray-500'
                }`}>
                  #{s.rank}
                </span>
                <div>
                  <h4 className="text-white font-bold flex items-center gap-1.5">
                    {s.name}
                    {s.rank <= 3 && <FiCheckCircle size={12} className="text-blue-400" />}
                  </h4>
                  <p className="text-gray-400 text-[10px]">{s.role} • {s.department}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="hidden sm:inline text-[10px] text-gray-400 bg-gray-800 px-2 py-0.5 rounded">
                  {s.streak} streak
                </span>
                <span className="font-extrabold text-white bg-indigo-600/30 border border-indigo-500/40 px-3 py-1 rounded-xl text-xs">
                  {s.score} pts
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
