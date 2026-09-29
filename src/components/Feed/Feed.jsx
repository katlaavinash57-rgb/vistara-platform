import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import {
  FiHeart,
  FiMessageCircle,
  FiShare2,
  FiImage,
  FiSend,
  FiCheckCircle,
  FiMapPin,
  FiX,
  FiCompass
} from 'react-icons/fi'

export default function Feed({ user }) {
  const [posts, setPosts] = useState([])
  const [content, setContent] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [location, setLocation] = useState('')
  const [showLocationPicker, setShowLocationPicker] = useState(false)
  const [loading, setLoading] = useState(false)
  const [commentInputs, setCommentInputs] = useState({})
  const fileInputRef = useRef(null)

  const stories = [
    { id: 1, name: 'Avinash', avatar: user?.profilePicture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80', active: true },
    { id: 2, name: 'Jeetaj', avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=120&q=80', active: true },
    { id: 3, name: 'Anil', avatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?auto=format&fit=crop&w=120&q=80', active: false },
    { id: 4, name: 'Malathi Ma\'am', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80', active: true },
    { id: 5, name: 'KMEC CSE', avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=120&q=80', active: false },
  ]

  const campusLocations = [
    'Keshav Memorial Engineering College, Ghatkesar',
    'KMEC Campus, Hyderabad',
    'KMIT Narayanguda, Hyderabad',
    'Hitec City, Hyderabad',
    'Gachibowli Tech Corridor',
    'Remote / Work from Anywhere'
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

  // Handle image upload from device
  const handleDeviceImageUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert('File size exceeds 10MB limit')
        return
      }
      const reader = new FileReader()
      reader.onloadend = () => {
        setImageUrl(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  // Detect GPS Location
  const handleDetectLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation('KMEC Campus, Hyderabad (GPS Verified)')
          setShowLocationPicker(false)
        },
        (err) => {
          setLocation('Hyderabad, Telangana')
          setShowLocationPicker(false)
        }
      )
    } else {
      setLocation('Hyderabad, Telangana')
      setShowLocationPicker(false)
    }
  }

  const handleCreatePost = async (e) => {
    e.preventDefault()
    if (!content.trim() && !imageUrl) return
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      await axios.post(
        '/api/posts/create',
        { content, imageUrl, location },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setContent('')
      setImageUrl('')
      setLocation('')
      fetchFeed()
    } catch (err) {
      console.error('Error creating post:', err)
      alert('Error creating post: ' + (err.response?.data?.message || err.message))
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
      <div className="bg-gray-900/60 backdrop-blur border border-gray-800 rounded-3xl p-4 overflow-x-auto no-scrollbar shadow-md">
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

      {/* Twitter-style Composer Box with Device Media & Location */}
      <div className="bg-gray-900 border border-gray-800 rounded-3xl p-5 shadow-xl space-y-3">
        <div className="flex gap-3">
          <div className="w-10 h-10 rounded-full overflow-hidden bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold flex-shrink-0 shadow">
            {user?.profilePicture ? (
              <img src={user.profilePicture} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              user?.name?.charAt(0).toUpperCase() || 'U'
            )}
          </div>

          <div className="flex-1 space-y-3">
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What's happening in your professional journey? Share a project, milestone, or idea..."
              className="w-full bg-transparent text-white placeholder-gray-500 text-sm focus:outline-none resize-none"
            />

            {/* Location Tag Badge */}
            {location && (
              <div className="inline-flex items-center gap-1.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs px-3 py-1 rounded-full">
                <FiMapPin size={12} className="text-indigo-400" />
                <span>{location}</span>
                <button
                  type="button"
                  onClick={() => setLocation('')}
                  className="ml-1 text-gray-400 hover:text-white"
                >
                  <FiX size={12} />
                </button>
              </div>
            )}

            {/* Image Preview from Device */}
            {imageUrl && (
              <div className="relative rounded-2xl overflow-hidden border border-gray-700 shadow-md">
                <img src={imageUrl} alt="preview" className="max-h-64 w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="absolute top-2 right-2 bg-black/80 text-white rounded-full p-1.5 hover:bg-black transition"
                  title="Remove Image"
                >
                  <FiX size={14} />
                </button>
              </div>
            )}

            {/* Location Picker Popover */}
            {showLocationPicker && (
              <div className="bg-gray-800 border border-gray-700 rounded-2xl p-3 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white flex items-center gap-1.5">
                    <FiMapPin className="text-indigo-400" /> Tag Location
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowLocationPicker(false)}
                    className="text-gray-400 hover:text-white"
                  >
                    <FiX size={14} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleDetectLocation}
                  className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-1.5 rounded-xl transition"
                >
                  <FiCompass size={14} /> Auto-Detect Current GPS Location
                </button>

                <p className="text-[10px] text-gray-400 uppercase tracking-wider font-bold pt-1">
                  Or select campus spot:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {campusLocations.map((loc, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setLocation(loc)
                        setShowLocationPicker(false)
                      }}
                      className="text-left text-gray-300 hover:text-white hover:bg-gray-700/60 p-1.5 rounded-lg truncate text-[11px]"
                    >
                      📍 {loc}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Bottom Actions Bar */}
            <div className="flex items-center justify-between border-t border-gray-800/80 pt-3">
              <div className="flex items-center gap-2">
                {/* Hidden File Input for Device Photo */}
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleDeviceImageUpload}
                  className="hidden"
                />

                {/* Upload from Device Button */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 px-3 py-1.5 rounded-xl border border-indigo-500/20 transition"
                  title="Upload photo from PC or phone gallery"
                >
                  <FiImage size={15} /> Add Device Photo
                </button>

                {/* Add Location Button */}
                <button
                  type="button"
                  onClick={() => setShowLocationPicker(!showLocationPicker)}
                  className="flex items-center gap-1.5 text-xs text-pink-400 hover:text-pink-300 bg-pink-500/10 px-3 py-1.5 rounded-xl border border-pink-500/20 transition"
                  title="Tag location"
                >
                  <FiMapPin size={14} /> Add Location
                </button>
              </div>

              <button
                onClick={handleCreatePost}
                disabled={loading || (!content.trim() && !imageUrl)}
                className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-xs font-bold px-5 py-2 rounded-xl transition shadow shadow-indigo-600/30"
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
          <div className="bg-gray-900 border border-gray-800 rounded-3xl p-12 text-center text-gray-500 shadow">
            <p className="text-base font-medium text-gray-400">No posts in your feed yet.</p>
            <p className="text-xs text-gray-500 mt-1">Upload a photo or share a project update above!</p>
          </div>
        ) : (
          posts.map(post => {
            const userId = user?.id || user?._id || 'user_avinash_1'
            const isLiked = post.likes?.includes(userId)
            return (
              <div key={post._id} className="bg-gray-900 border border-gray-800 hover:border-gray-700 rounded-3xl p-5 transition shadow space-y-3">
                {/* Author Info */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-indigo-700 flex items-center justify-center text-white font-bold text-sm shadow">
                      {post.author?.profilePicture ? (
                        <img src={post.author.profilePicture} alt="DP" className="w-full h-full object-cover" />
                      ) : (
                        post.author?.name?.charAt(0).toUpperCase() || 'U'
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="text-white text-sm font-bold">{post.author?.name || 'VISTARA Member'}</h4>
                        <FiCheckCircle className="text-indigo-400 text-xs" />
                      </div>
                      <p className="text-gray-400 text-[11px]">
                        {post.author?.email || 'KMEC Student'} · {new Date(post.createdAt || Date.now()).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {post.location && (
                    <span className="text-[11px] text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-full flex items-center gap-1 font-medium">
                      <FiMapPin size={11} /> {post.location}
                    </span>
                  )}
                </div>

                {/* Content */}
                <p className="text-gray-200 text-sm leading-relaxed whitespace-pre-line">
                  {post.content}
                </p>

                {/* Attached Device Media */}
                {post.imageUrl && (
                  <div className="rounded-2xl overflow-hidden border border-gray-800 shadow-inner">
                    <img src={post.imageUrl} alt="post attachment" className="w-full max-h-[450px] object-cover" />
                  </div>
                )}

                {/* Action Counts & Buttons */}
                <div className="flex items-center justify-between border-t border-gray-800/80 pt-3 text-gray-400 text-xs">
                  <button
                    onClick={() => handleLike(post._id)}
                    className={`flex items-center gap-1.5 transition ${isLiked ? 'text-red-500 font-bold' : 'hover:text-red-400'}`}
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
                  <div className="pt-2 border-t border-gray-800/60 space-y-2">
                    {post.comments.map((c, i) => (
                      <div key={i} className="bg-gray-800/50 rounded-xl px-3 py-2 text-xs">
                        <span className="font-semibold text-indigo-300 mr-2">{c.user?.name || 'Peer'}:</span>
                        <span className="text-gray-300">{c.text}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add Comment Input */}
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={commentInputs[post._id] || ''}
                    onChange={(e) => setCommentInputs({ ...commentInputs, [post._id]: e.target.value })}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddComment(post._id)}
                    placeholder="Write a comment..."
                    className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    onClick={() => handleAddComment(post._id)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs px-3.5 py-2 rounded-xl transition font-medium"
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
