import { useState, useEffect } from 'react'
import axios from 'axios'
import { FiHeart, FiMessageCircle, FiShare2, FiImage, FiSend, FiCheckCircle } from 'react-icons/fi'

export default function Feed({ user }) {
  const [posts, setPosts] = useState([])
  const [content, setContent] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [commentInputs, setCommentInputs] = useState({})

  const stories = [
    { id: 1, name: 'Avinash', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80', active: true },
    { id: 2, name: 'Jeetaj', avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=120&q=80', active: true },
    { id: 3, name: 'Anil', avatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?auto=format&fit=crop&w=120&q=80', active: false },
    { id: 4, name: 'Malathi Ma\'am', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80', active: true },
    { id: 5, name: 'KMEC CSE', avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=120&q=80', active: false },
  ]

  const fetchFeed = async () => {
    try {
      const res = await axios.get('/api/posts/feed')
      setPosts(res.data)
    } catch (err) {
      console.error('Error fetching feed:', err)
    }
  }

  useEffect(() => {
    fetchFeed()
  }, [])

  const handleCreatePost = async (e) => {
    e.preventDefault()
    if (!content.trim()) return
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      await axios.post(
        '/api/posts/create',
        { content, imageUrl },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setContent('')
      setImageUrl('')
      fetchFeed()
    } catch (err) {
      console.error('Error creating post:', err)
    }
    setLoading(false)
  }

  const handleLike = async (postId) => {
    try {
      const token = localStorage.getItem('token')
      const res = await axios.post(
        `/api/posts/${postId}/like`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setPosts(posts.map(p => {
        if (p._id === postId) {
          const userId = user?.id || user?._id || 'user_avinash_1'
          const liked = res.data.liked
          const newLikes = liked
            ? [...(p.likes || []), userId]
            : (p.likes || []).filter(id => id !== userId)
          return { ...p, likes: newLikes }
        }
        return p
      }))
    } catch (err) {
      console.error('Like error:', err)
    }
  }

  const handleAddComment = async (postId) => {
    const text = commentInputs[postId]
    if (!text || !text.trim()) return
    try {
      const token = localStorage.getItem('token')
      const res = await axios.post(
        `/api/posts/${postId}/comment`,
        { text },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setPosts(posts.map(p => (p._id === postId ? { ...p, comments: res.data } : p)))
      setCommentInputs({ ...commentInputs, [postId]: '' })
    } catch (err) {
      console.error('Comment error:', err)
    }
  }

  return (
    <div className="space-y-6">

      {/* Instagram-style Stories Bar */}
      <div className="bg-gray-900/60 backdrop-blur border border-gray-800 rounded-2xl p-4 overflow-x-auto no-scrollbar">
        <div className="flex gap-4">
          {stories.map(s => (
            <div key={s.id} className="flex flex-col items-center gap-1.5 flex-shrink-0 cursor-pointer group">
              <div className={`p-0.5 rounded-full ${s.active ? 'bg-gradient-to-tr from-yellow-500 via-pink-500 to-purple-500' : 'bg-gray-700'}`}>
                <img
                  src={s.avatar}
                  alt={s.name}
                  className="w-14 h-14 rounded-full object-cover border-2 border-black group-hover:scale-105 transition duration-200"
                />
              </div>
              <span className="text-xs text-gray-300 font-medium truncate max-w-[64px]">{s.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Twitter-style Composer Box */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 shadow-lg">
        <div className="flex gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold flex-shrink-0 shadow-md">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="flex-1 space-y-3">
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What's happening in your professional journey? Share a project, milestone, or idea..."
              className="w-full bg-transparent text-white placeholder-gray-500 text-sm focus:outline-none resize-none"
            />

            {imageUrl && (
              <div className="relative rounded-xl overflow-hidden border border-gray-700">
                <img src={imageUrl} alt="preview" className="max-h-48 w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="absolute top-2 right-2 bg-black/70 text-white rounded-full px-2 py-0.5 text-xs hover:bg-black"
                >
                  ✕
                </button>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-gray-800/80 pt-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const url = prompt('Enter Image URL for your post:')
                    if (url) setImageUrl(url)
                  }}
                  className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 px-3 py-1.5 rounded-lg border border-indigo-500/20 transition"
                >
                  <FiImage size={15} /> Add Media
                </button>
                <span className="text-xs text-gray-500">Public · Everyone</span>
              </div>
              <button
                onClick={handleCreatePost}
                disabled={loading || !content.trim()}
                className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-xs font-semibold px-4 py-2 rounded-xl transition shadow"
              >
                <FiSend size={13} /> {loading ? 'Posting...' : 'Post'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Feed Stream */}
      <div className="space-y-4">
        {posts.length === 0 ? (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-12 text-center text-gray-500">
            <p className="text-base font-medium text-gray-400">No posts in your feed yet.</p>
            <p className="text-xs text-gray-500 mt-1">Be the first to share your thoughts or connect with peers!</p>
          </div>
        ) : (
          posts.map(post => {
            const userId = user?.id || user?._id || 'user_avinash_1'
            const isLiked = post.likes?.includes(userId)
            return (
              <div key={post._id} className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-gray-700 transition">
                {/* Author Info */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-700 flex items-center justify-center text-white font-bold text-sm shadow">
                      {post.author?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="text-white text-sm font-semibold">{post.author?.name || 'Vistara Member'}</h4>
                        <FiCheckCircle className="text-indigo-400 text-xs" />
                      </div>
                      <p className="text-gray-500 text-xs">
                        {post.author?.email || 'KMEC CSE Student'} · {new Date(post.createdAt || Date.now()).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <p className="text-gray-200 text-sm leading-relaxed whitespace-pre-line mb-3">
                  {post.content}
                </p>

                {/* Image if any */}
                {post.imageUrl && (
                  <div className="rounded-xl overflow-hidden mb-3 border border-gray-800">
                    <img src={post.imageUrl} alt="post attachment" className="w-full max-h-96 object-cover" />
                  </div>
                )}

                {/* Action Counts & Buttons */}
                <div className="flex items-center justify-between border-t border-gray-800/80 pt-3 text-gray-400 text-xs">
                  <button
                    onClick={() => handleLike(post._id)}
                    className={`flex items-center gap-1.5 transition ${isLiked ? 'text-red-500 font-semibold' : 'hover:text-red-400'}`}
                  >
                    <FiHeart size={16} className={isLiked ? 'fill-red-500' : ''} />
                    <span>{post.likes?.length || 0} Likes</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <FiMessageCircle size={16} />
                    <span>{post.comments?.length || 0} Comments</span>
                  </div>

                  <button
                    onClick={() => alert('Post link copied to clipboard!')}
                    className="flex items-center gap-1.5 hover:text-indigo-400 transition"
                  >
                    <FiShare2 size={16} />
                    <span>Share</span>
                  </button>
                </div>

                {/* Comments List */}
                {post.comments && post.comments.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-gray-800/60 space-y-2">
                    {post.comments.map((c, i) => (
                      <div key={i} className="bg-gray-800/50 rounded-xl px-3 py-2 text-xs">
                        <span className="font-semibold text-indigo-300 mr-2">{c.user?.name || 'Peer'}:</span>
                        <span className="text-gray-300">{c.text}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add Comment Input */}
                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={commentInputs[post._id] || ''}
                    onChange={(e) => setCommentInputs({ ...commentInputs, [post._id]: e.target.value })}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddComment(post._id)}
                    placeholder="Write a comment..."
                    className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    onClick={() => handleAddComment(post._id)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs px-3 py-1.5 rounded-xl transition"
                  >
                    Reply
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

    </div>
  )
}
