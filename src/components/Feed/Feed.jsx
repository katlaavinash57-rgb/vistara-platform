export default function Feed({ user }) {
  return (
    <div>
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <input
            type="text"
            placeholder="Share something with your network..."
            className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 text-sm"
          />
        </div>
      </div>
      <div className="flex items-center justify-center h-48 text-gray-600">
        <p>Your feed will appear here once you connect with people.</p>
      </div>
    </div>
  )
}
