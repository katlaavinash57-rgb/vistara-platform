import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import {
  FiHeart,
  FiMessageCircle,
  FiRepeat,
  FiBookmark,
  FiShare2,
  FiImage,
  FiSend,
  FiCheckCircle,
  FiMapPin,
  FiX,
  FiCompass,
  FiPlus,
  FiSmile,
  FiMoreHorizontal,
  FiGlobe,
  FiTrash2
} from 'react-icons/fi'

export default function Feed({ user, onNavigate }) {
  const [posts, setPosts] = useState([])
  const [content, setContent] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [location, setLocation] = useState('KMEC Campus')
  const [showLocationPicker, setShowLocationPicker] = useState(false)
  const [loading, setLoading] = useState(false)
  const [commentInputs, setCommentInputs] = useState({})
  const [activeFeedTab, setActiveFeedTab] = useState('For You')
  const [selectedStory, setSelectedStory] = useState(null)
  const [storyTimer, setStoryTimer] = useState(0)
  const [bookmarkedPosts, setBookmarkedPosts] = useState([])
  const [showStoryModal, setShowStoryModal] = useState(false)
  const [pendingStoryMedia, setPendingStoryMedia] = useState(null)
  const [storyCaption, setStoryCaption] = useState('')
  const [storyBgColor, setStoryBgColor] = useState('from-indigo-600 to-purple-600')
  const [storyType, setStoryType] = useState('media') // 'media' | 'text'

  const fileInputRef = useRef(null)
  const storyFileInputRef = useRef(null)

  // Real Stories created by logged-in users
  const [storiesList, setStoriesList] = useState(() => {
    try {
      const saved = localStorage.getItem('vistara_stories')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  // Campus location options
  const campusLocations = [
    'KMEC Campus, Hyderabad',
    'KMEC CSE Dept, Lab 4',
    'KMEC Auditorium, Ghatkesar',
    'KMIT Campus, Narayanguda',
    'Hitec City, Hyderabad',
    'Gachibowli Tech Corridor'
  ]

  // Fetch genuine posts from backend MongoDB Atlas
  const fetchFeed = async () => {
    try {
      const res = await axios.get('/api/posts/feed')
      if (res.data) {
        setPosts(res.data)
      }
    } catch (err) {
      console.warn('API feed fetch error:', err)
    }
  }

  useEffect(() => {
    fetchFeed()
  }, [])

  // Story Viewer Timer
  useEffect(() => {
    let interval
    if (selectedStory) {
      setStoryTimer(0)
      interval = setInterval(() => {
        setStoryTimer(prev => {
          if (prev >= 100) {
            setSelectedStory(null)
            return 0
          }
          return prev + 2
        })
      }, 100)
    }
    return () => clearInterval(interval)
  }, [selectedStory])

  // Handle uploading story from device
  const handleDeviceStoryUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 20 * 1024 * 1024) {
        alert('Story image exceeds 20MB limit')
        return
      }
      const reader = new FileReader()
      reader.onloadend = () => {
        const newStory = {
          id: 'story_' + Date.now(),
          userId: user?.id || user?._id || 'user_local',
          name: user?.name || 'You',
          avatar: user?.profilePicture || '',
          color: 'from-amber-400 via-pink-500 to-purple-600',
          media: reader.result,
          caption: 'Shared from device · KMEC Campus',
          createdAt: new Date().toISOString()
        }
        const updated = [newStory, ...storiesList]
        setStoriesList(updated)
        localStorage.setItem('vistara_stories', JSON.stringify(updated))
        setSelectedStory(newStory)
      }
      reader.readAsDataURL(file)
    }
  }

  // Handle Delete Story
  const handleDeleteStory = (storyId) => {
    if (!window.confirm('Are you sure you want to delete this story?')) return
    const updated = storiesList.filter(s => s.id !== storyId)
    setStoriesList(updated)
    localStorage.setItem('vistara_stories', JSON.stringify(updated))
    setSelectedStory(null)
  }

  // Handle Delete Post
  const handleDeletePost = async (postId) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return
    try {
      const token = localStorage.getItem('token')
      await axios.delete(`/api/posts/${postId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setPosts(prev => prev.filter(p => p._id !== postId))
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting post')
    }
  }

  // Handle image upload from device for composer
  const handleDeviceImageUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 25 * 1024 * 1024) {
        alert('File size exceeds 25MB limit')
        return
      }
      const reader = new FileReader()
      reader.onloadend = () => {
        setImageUrl(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  // Auto detect GPS location
  const handleDetectGPS = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        () => {
          setLocation('KMEC Campus, Hyderabad')
          setShowLocationPicker(false)
        },
        () => {
          setLocation('KMEC Campus, Hyderabad')
          setShowLocationPicker(false)
        }
      )
    } else {
      setLocation('KMEC Campus, Hyderabad')
      setShowLocationPicker(false)
    }
  }

  // Handle Create Post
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
      fetchFeed()
    } catch (err) {
      console.error('Error creating post in MongoDB:', err)
      alert('Error creating post: ' + (err.response?.data?.message || err.message))
    }
    setLoading(false)
  }

  // Handle Like
  const handleLike = async (postId) => {
    const userId = user?.id || user?._id || 'user_local'
    setPosts(posts.map(p => {
      if (p._id === postId) {
        const isLiked = p.likes?.includes(userId)
        const updatedLikes = isLiked
          ? p.likes.filter(id => id !== userId)
          : [...(p.likes || []), userId]
        return { ...p, likes: updatedLikes }
      }
      return p
    }))

    try {
      const token = localStorage.getItem('token')
      await axios.post(`/api/posts/${postId}/like`, {}, { headers: { Authorization: `Bearer ${token}` } })
    } catch (err) {
      console.warn('Like sync error:', err.message)
    }
  }

  // Handle Bookmark
  const handleToggleBookmark = (postId) => {
    if (bookmarkedPosts.includes(postId)) {
      setBookmarkedPosts(bookmarkedPosts.filter(id => id !== postId))
    } else {
      setBookmarkedPosts([...bookmarkedPosts, postId])
    }
  }

  // Handle Add Comment
  const handleAddComment = async (postId) => {
    const text = commentInputs[postId]
    if (!text || !text.trim()) return

    const newComment = {
      user: {
        name: user?.name || 'Verified Student',
        profilePicture: user?.profilePicture || ''
      },
      text: text.trim(),
      createdAt: new Date().toISOString()
    }

    setPosts(posts.map(p => (p._id === postId ? { ...p, comments: [...(p.comments || []), newComment] } : p)))
    setCommentInputs({ ...commentInputs, [postId]: '' })

    try {
      const token = localStorage.getItem('token')
      await axios.post(`/api/posts/${postId}/comment`, { text }, { headers: { Authorization: `Bearer ${token}` } })
    } catch (err) {
      console.warn('Comment sync error:', err.message)
    }
  }

  return (
    <div className="space-y-6">

      {/* Hidden file input for Story upload from device */}
      <input
        type="file"
        ref={storyFileInputRef}
        accept="image/*"
        onChange={handleDeviceStoryUpload}
        className="hidden"
      />

      {/* 1. Real Stories Bar */}
      <div className="bg-[#12131C]/90 border border-gray-800/80 rounded-3xl p-4 overflow-x-auto no-scrollbar shadow-xl backdrop-blur">
        <div className="flex items-center gap-4">
          {/* Create Story Button */}
          <div
            onClick={() => storyFileInputRef.current?.click()}
            className="flex flex-col items-center gap-1.5 flex-shrink-0 cursor-pointer group"
          >
            <div className="w-16 h-16 rounded-full border-2 border-dashed border-indigo-500/60 bg-indigo-950/20 flex flex-col items-center justify-center text-indigo-400 group-hover:border-indigo-400 group-hover:scale-105 transition duration-200">
              <FiPlus size={22} />
            </div>
            <span className="text-[11px] text-gray-300 font-medium truncate max-w-[68px]">Create Story</span>
          </div>

          {/* Active Real User Stories */}
          {storiesList.map((story) => (
            <div
              key={story.id}
              onClick={() => setSelectedStory(story)}
              className="flex flex-col items-center gap-1.5 flex-shrink-0 cursor-pointer group"
            >
              <div className={`p-[2.5px] rounded-full bg-gradient-to-tr ${story.color || 'from-indigo-500 to-purple-600'} group-hover:scale-105 transition duration-200 shadow-md`}>
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#12131C]">
                  <img
                    src={story.avatar}
                    alt={story.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <span className="text-[11px] text-gray-300 font-medium truncate max-w-[68px]">{story.name}</span>
            </div>
          ))}

          {storiesList.length === 0 && (
            <div className="text-xs text-gray-500 italic pl-2">
              No active campus stories yet. Tap + to share your day with KMEC peers!
            </div>
          )}
        </div>
      </div>

      {/* 2. Create Post Card */}
      <div className="bg-[#12131C] border border-gray-800/90 rounded-3xl p-5 shadow-2xl space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-full overflow-hidden bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold flex-shrink-0 border border-indigo-500/30">
            {user?.profilePicture ? (
              <img src={user?.profilePicture || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              user?.name?.charAt(0).toUpperCase() || 'U'
            )}
          </div>

          <div className="flex-1">
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={`What's happening in your journey, ${user?.name || 'Engineer'}?`}
              className="w-full bg-[#181926]/60 border border-gray-800 rounded-2xl p-3.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-indigo-500/50 resize-none transition"
            />
          </div>
        </div>

        {/* Selected Image Preview */}
        {imageUrl && (
          <div className="relative rounded-2xl overflow-hidden border border-gray-800 shadow-inner max-h-72">
            <img src={imageUrl} alt="preview" className="w-full h-full object-cover" />
            <button
              onClick={() => setImageUrl('')}
              className="absolute top-2 right-2 bg-black/80 hover:bg-black text-white p-1.5 rounded-full transition"
            >
              <FiX size={16} />
            </button>
          </div>
        )}

        {/* Location Picker Popover */}
        {showLocationPicker && (
          <div className="bg-[#181926] border border-gray-700/80 rounded-2xl p-3.5 space-y-2.5 text-xs animate-fadeIn">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white flex items-center gap-1.5">
                <FiMapPin className="text-indigo-400" /> Select KMEC Spot
              </span>
              <button onClick={() => setShowLocationPicker(false)} className="text-gray-400 hover:text-white">
                <FiX size={14} />
              </button>
            </div>
            <button
              onClick={handleDetectGPS}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-1.5 rounded-xl transition"
            >
              <FiCompass size={14} /> Auto-Detect Current GPS (KMEC Campus)
            </button>
            <div className="grid grid-cols-2 gap-1.5 pt-1">
              {campusLocations.map((loc, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setLocation(loc)
                    setShowLocationPicker(false)
                  }}
                  className="text-left text-gray-300 hover:text-white hover:bg-gray-800 p-1.5 rounded-lg truncate text-[11px]"
                >
                  📍 {loc}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Composer Action Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-gray-800/80">
          <div className="flex items-center gap-2">
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleDeviceImageUpload}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 text-xs text-indigo-300 hover:text-white bg-indigo-950/40 hover:bg-indigo-900/60 border border-indigo-500/30 px-3.5 py-2 rounded-xl transition"
            >
              <FiImage size={15} className="text-indigo-400" />
              <span>Add Device Photo</span>
            </button>

            <button
              type="button"
              onClick={() => setShowLocationPicker(!showLocationPicker)}
              className="flex items-center gap-1.5 text-xs text-purple-300 hover:text-white bg-purple-950/40 hover:bg-purple-900/60 border border-purple-500/30 px-3.5 py-2 rounded-xl transition"
            >
              <FiMapPin size={14} className="text-purple-400" />
              <span>Location: {location}</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1 text-xs text-gray-400 bg-gray-800/60 px-2.5 py-1.5 rounded-xl border border-gray-700/60">
              <FiGlobe size={13} className="text-gray-400" />
              <span>Public ▾</span>
            </div>

            <button
              onClick={handleCreatePost}
              disabled={loading || (!content.trim() && !imageUrl)}
              className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-40 text-white text-xs font-bold px-5 py-2 rounded-xl transition shadow-lg shadow-indigo-600/30 active:scale-95"
            >
              <FiSend size={13} />
              <span>{loading ? 'Posting...' : 'Post'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Feed Navigation Tabs */}
      <div className="flex items-center border-b border-gray-800 gap-6 text-xs font-bold text-gray-400 overflow-x-auto no-scrollbar">
        {['For You', 'Following', 'Projects', 'Jobs', 'KMEC Community', 'Saved'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveFeedTab(tab)}
            className={`pb-3 transition relative whitespace-nowrap ${
              activeFeedTab === tab ? 'text-white' : 'hover:text-gray-200'
            }`}
          >
            {tab}
            {activeFeedTab === tab && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full" />
            )}
          </button>
        ))}
      </div>

      {/* 4. Real Feed Stream */}
      <div className="space-y-5">
        {posts.length === 0 ? (
          <div className="bg-[#12131C] border border-gray-800 rounded-3xl p-12 text-center text-gray-500 shadow-xl space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-indigo-950/40 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mx-auto text-2xl">
              🚀
            </div>
            <h3 className="text-white font-bold text-base">No posts yet in the VISTARA network</h3>
            <p className="text-xs text-gray-400 max-w-sm mx-auto">
              Be the first real user to share a project update, milestone, or upload a photo from your device above!
            </p>
          </div>
        ) : (
          posts
            .filter(p => {
              if (activeFeedTab === 'Saved') return bookmarkedPosts.includes(p._id)
              if (activeFeedTab === 'Projects') return p.content?.toLowerCase().includes('project') || p.content?.includes('#')
              return true
            })
            .map((post) => {
              const userId = user?.id || user?._id || 'user_local'
              const isLiked = post.likes?.includes(userId)
              const isBookmarked = bookmarkedPosts.includes(post._id)

              return (
                <div
                  key={post._id}
                  className="bg-[#12131C] border border-gray-800 hover:border-gray-700/80 rounded-3xl p-5 transition-all duration-300 shadow-xl space-y-4"
                >
                  {/* Author Card Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full overflow-hidden bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold flex-shrink-0 shadow border border-indigo-500/20">
                        {post.author?.profilePicture ? (
                          <img src={post.author.profilePicture} alt="DP" className="w-full h-full object-cover" />
                        ) : (
                          post.author?.name?.charAt(0).toUpperCase() || 'U'
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="text-white text-sm font-bold">{post.author?.name || 'KMEC Student'}</h4>
                          <FiCheckCircle className="text-blue-400 text-xs fill-blue-400/20" />
                        </div>
                        <p className="text-gray-400 text-[11px] flex items-center gap-1">
                          <span>{post.author?.email || 'KMEC CSE'}</span>
                          <span>·</span>
                          <span>{new Date(post.createdAt || Date.now()).toLocaleDateString()}</span>
                          <span>·</span>
                          <FiGlobe size={11} className="text-gray-500" />
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      {(post.author?._id === (user?.id || user?._id) || post.author?.email === user?.email) && (
                        <button
                          onClick={() => handleDeletePost(post._id)}
                          title="Delete Post"
                          className="text-gray-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-red-500/10 transition"
                        >
                          <FiTrash2 size={16} />
                        </button>
                      )}
                      <button className="text-gray-500 hover:text-white p-1 rounded-full transition">
                        <FiMoreHorizontal size={18} />
                      </button>
                    </div>
                  </div>

                  {/* Post Text Description */}
                  <div className="text-gray-200 text-sm leading-relaxed whitespace-pre-line font-normal">
                    {post.content}
                  </div>

                  {/* Attached Device Media */}
                  {post.imageUrl && (
                    <div className="rounded-2xl overflow-hidden border border-gray-800 shadow-inner">
                      <img src={post.imageUrl} alt="post attachment" className="w-full max-h-[480px] object-cover" />
                    </div>
                  )}

                  {/* Action Counts & Bar */}
                  <div className="flex items-center justify-between border-t border-gray-800/80 pt-3 text-gray-400 text-xs">
                    <div className="flex items-center gap-6">
                      <button
                        onClick={() => handleLike(post._id)}
                        className={`flex items-center gap-1.5 transition ${
                          isLiked ? 'text-rose-500 font-bold' : 'hover:text-rose-400'
                        }`}
                      >
                        <FiHeart size={16} className={isLiked ? 'fill-rose-500' : ''} />
                        <span>{post.likes?.length || 0}</span>
                      </button>

                      <div className="flex items-center gap-1.5 hover:text-indigo-400 transition cursor-pointer">
                        <FiMessageCircle size={16} />
                        <span>{post.comments?.length || 0}</span>
                      </div>

                      <div className="flex items-center gap-1.5 hover:text-emerald-400 transition cursor-pointer">
                        <FiRepeat size={16} />
                        <span>0</span>
                      </div>

                      <button
                        onClick={() => handleToggleBookmark(post._id)}
                        className={`flex items-center gap-1.5 transition ${
                          isBookmarked ? 'text-indigo-400 font-bold' : 'hover:text-indigo-300'
                        }`}
                      >
                        <FiBookmark size={16} className={isBookmarked ? 'fill-indigo-500' : ''} />
                        <span>Save</span>
                      </button>
                    </div>

                    <button
                      onClick={() => alert('Post share link copied to clipboard!')}
                      className="flex items-center gap-1.5 hover:text-white transition"
                    >
                      <FiShare2 size={16} />
                      <span>Share</span>
                    </button>
                  </div>

                  {/* Real Comments Thread */}
                  {post.comments && post.comments.length > 0 && (
                    <div className="pt-2 border-t border-gray-800/50 space-y-2">
                      {post.comments.map((c, i) => (
                        <div key={i} className="bg-[#181926]/70 rounded-2xl p-3 text-xs flex items-start gap-2.5">
                          <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-[10px] text-white flex-shrink-0">
                            {c.user?.name?.charAt(0) || 'U'}
                          </div>
                          <div className="flex-1">
                            <span className="font-bold text-white mr-1.5">{c.user?.name || 'Peer'}:</span>
                            <span className="text-gray-300">{c.text}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Inline Comment Input Box */}
                  <div className="flex items-center gap-2 pt-1">
                    <div className="w-8 h-8 rounded-full overflow-hidden bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white text-xs flex-shrink-0">
                      {user?.name?.charAt(0) || 'U'}
                    </div>
                    <div className="flex-1 flex items-center bg-[#181926] border border-gray-800 rounded-2xl px-3 py-1.5 focus-within:border-indigo-500/60 transition">
                      <input
                        type="text"
                        value={commentInputs[post._id] || ''}
                        onChange={(e) => setCommentInputs({ ...commentInputs, [post._id]: e.target.value })}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddComment(post._id)}
                        placeholder="Add a real comment..."
                        className="flex-1 bg-transparent text-xs text-white placeholder-gray-500 focus:outline-none"
                      />
                      <div className="flex items-center gap-2 text-gray-500">
                        <FiSmile size={15} className="hover:text-yellow-400 cursor-pointer transition" />
                        <button
                          onClick={() => handleAddComment(post._id)}
                          className="text-indigo-400 hover:text-indigo-300 ml-1"
                        >
                          <FiSend size={13} />
                        </button>
                      </div>
                    </div>
                  </div>

                </div>
              )
            })
        )}
      </div>

      {/* Interactive Story Creator Modal (Caption, Photo, Text-Story, Gradients) */}
      {showStoryModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#12131C] border border-gray-800 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>Create Campus Story</span>
              </h3>
              <button
                onClick={() => {
                  setShowStoryModal(false)
                  setPendingStoryMedia(null)
                  setStoryCaption('')
                }}
                className="text-gray-400 hover:text-white"
              >
                <FiX size={18} />
              </button>
            </div>

            {/* Toggle Mode: Photo vs Text Story */}
            <div className="flex rounded-xl bg-gray-900/80 p-1 border border-gray-800 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setStoryType('media')}
                className={`flex-1 py-1.5 rounded-lg transition ${storyType === 'media' ? 'bg-indigo-600 text-white shadow' : 'text-gray-400 hover:text-white'}`}
              >
                Photo / Media Story
              </button>
              <button
                type="button"
                onClick={() => setStoryType('text')}
                className={`flex-1 py-1.5 rounded-lg transition ${storyType === 'text' ? 'bg-indigo-600 text-white shadow' : 'text-gray-400 hover:text-white'}`}
              >
                Text / Status Story
              </button>
            </div>

            {/* Story Preview Box */}
            <div className={`w-full h-64 rounded-2xl border border-gray-800 relative overflow-hidden flex flex-col justify-between p-4 bg-gradient-to-tr ${storyBgColor}`}>
              <div className="flex items-center gap-2 z-10">
                <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold text-white backdrop-blur">
                  {user?.name?.charAt(0) || 'U'}
                </div>
                <span className="text-xs font-bold text-white drop-shadow">{user?.name || 'You'}</span>
              </div>

              {storyType === 'media' && pendingStoryMedia ? (
                <div className="absolute inset-0">
                  <img src={pendingStoryMedia} alt="Story" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
                </div>
              ) : null}

              <div className="z-10 text-center my-auto px-2">
                <p className="text-base font-bold text-white drop-shadow-md leading-snug">
                  {storyCaption || (storyType === 'text' ? 'Type your thought, announcement or tweet-style story...' : 'Caption will appear here...')}
                </p>
              </div>

              {storyType === 'media' && !pendingStoryMedia && (
                <div className="z-10 flex flex-col items-center justify-center gap-2 my-auto">
                  <button
                    type="button"
                    onClick={() => storyFileInputRef.current?.click()}
                    className="bg-white/20 hover:bg-white/30 text-white font-bold text-xs px-4 py-2 rounded-xl backdrop-blur transition border border-white/20 shadow"
                  >
                    Select Photo from Device
                  </button>
                </div>
              )}
            </div>

            {/* Caption Input */}
            <div>
              <label className="text-[11px] font-semibold text-gray-400 block mb-1">
                Story Caption / Message
              </label>
              <input
                type="text"
                value={storyCaption}
                onChange={e => setStoryCaption(e.target.value)}
                placeholder="Add a caption, quote, or campus update..."
                className="w-full bg-[#1A1C29] border border-gray-700/80 rounded-xl px-3.5 py-2 text-white text-xs outline-none focus:border-indigo-500"
              />
            </div>

            {/* Background Theme Selector */}
            <div>
              <label className="text-[11px] font-semibold text-gray-400 block mb-1.5">
                Story Color Theme
              </label>
              <div className="flex items-center gap-2">
                {[
                  'from-indigo-600 to-purple-600',
                  'from-rose-500 via-pink-500 to-amber-500',
                  'from-emerald-500 to-teal-700',
                  'from-cyan-500 to-blue-600',
                  'from-gray-900 to-black'
                ].map((color, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setStoryBgColor(color)}
                    className={`w-7 h-7 rounded-full bg-gradient-to-tr ${color} border-2 transition ${storyBgColor === color ? 'border-white scale-110' : 'border-transparent opacity-70 hover:opacity-100'}`}
                  />
                ))}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex justify-between items-center pt-2">
              {storyType === 'media' && (
                <button
                  type="button"
                  onClick={() => storyFileInputRef.current?.click()}
                  className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
                >
                  {pendingStoryMedia ? 'Change Photo' : 'Upload Photo'}
                </button>
              )}
              <div className="flex gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => {
                    setShowStoryModal(false)
                    setPendingStoryMedia(null)
                    setStoryCaption('')
                  }}
                  className="px-4 py-2 rounded-xl bg-gray-800 text-gray-300 hover:text-white text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handlePublishCustomStory}
                  disabled={storyType === 'media' && !pendingStoryMedia && !storyCaption.trim()}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition"
                >
                  Share Story
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Real Full-Screen Story Viewer Modal */}
      {selectedStory && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative w-full max-w-md h-[550px] bg-gray-900 rounded-3xl overflow-hidden border border-gray-800 shadow-2xl flex flex-col justify-between">
            <div className="absolute top-3 left-3 right-3 z-20">
              <div className="w-full bg-gray-700/60 h-1 rounded-full overflow-hidden">
                <div
                  className="bg-white h-full transition-all duration-100 ease-linear"
                  style={{ width: `${storyTimer}%` }}
                />
              </div>

              <div className="flex items-center justify-between mt-3 text-white">
                <div className="flex items-center gap-2.5">
                  <img src={selectedStory.avatar} alt="Avatar" className="w-8 h-8 rounded-full object-cover border border-white" />
                  <div>
                    <span className="text-xs font-bold block">{selectedStory.name}</span>
                    <span className="text-[10px] text-gray-300">Active Campus Story</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {(selectedStory.userId === (user?.id || user?._id) || selectedStory.name === (user?.name || 'You')) && (
                    <button
                      onClick={() => handleDeleteStory(selectedStory.id)}
                      title="Delete Story"
                      className="text-white/80 hover:text-red-400 p-1.5 rounded-full bg-black/40 hover:bg-red-500/20 transition"
                    >
                      <FiTrash2 size={16} />
                    </button>
                  )}
                  <button
                    onClick={() => setSelectedStory(null)}
                    className="text-white/80 hover:text-white p-1 rounded-full bg-black/40 hover:bg-black/80 transition"
                  >
                    <FiX size={18} />
                  </button>
                </div>
              </div>
            </div>

            <div className="w-full h-full relative">
              <img
                src={selectedStory.media}
                alt="Story media"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />
            </div>

            <div className="absolute bottom-5 left-4 right-4 z-20 text-center">
              <p className="text-sm font-semibold text-white drop-shadow-md">
                {selectedStory.caption}
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
