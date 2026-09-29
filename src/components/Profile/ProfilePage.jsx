export default function ProfilePage({ user }) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-16 h-16 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-2xl">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <h2 className="text-white text-xl font-bold">{user?.name}</h2>
          <p className="text-gray-400 text-sm">{user?.email}</p>
          <p className="text-gray-500 text-xs mt-1">KMEC · CSE · B.Tech</p>
        </div>
      </div>
      <div className="border-t border-gray-800 pt-4 text-gray-500 text-sm">
        Profile editing coming soon...
      </div>
    </div>
  )
}
