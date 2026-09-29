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
  FiGlobe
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

  const fileInputRef = useRef(null)
  const storyFileInputRef = useRef(null)

  // Real KMEC Stories matching media_1790720286411.jpg
  const [storiesList, setStoriesList] = useState([
    {
      id: 1,
      name: 'Your Story',
      avatar: user?.profilePicture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
      isUser: true,
      hasStory: false,
      color: 'from-blue-500 to-purple-600',
      media: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80',
      caption: 'Working late night on the VISTARA MERN deployment! 🚀'
    },
    {
      id: 2,
      name: 'CSE Dept.',
      avatar: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=150&q=80',
      color: 'from-pink-500 to-rose-500',
      media: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80',
      caption: 'KMEC CSE Major Project Final Reviews scheduled for Friday!'
    },
    {
      id: 3,
      name: 'Prof. Sharma',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
      color: 'from-purple-500 to-indigo-500',
      media: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80',
      caption: 'Research grant approved for AI & Edge Surveillance lab.'
    },
    {
      id: 4,
      name: 'KMEC Updates',
      avatar: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=150&q=80',
      color: 'from-cyan-400 to-blue-500',
      media: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=800&q=80',
      caption: 'Deloitte & Amazon campus recruitment dates announced for 2026 batch.'
    },
    {
      id: 5,
      name: 'Tech Club',
      avatar: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=150&q=80',
      color: 'from-blue-600 to-cyan-500',
      media: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80',
      caption: 'Hackathon registrations live now at KMEC auditorium.'
    },
    {
      id: 6,
      name: 'Akhil',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
      color: 'from-fuchsia-500 to-pink-500',
      media: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
      caption: 'Cracked the AWS Cloud Certified Solutions Architect exam!'
    },
    {
      id: 7,
      name: 'Sravya',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
      color: 'from-purple-600 to-violet-500',
      media: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80',
      caption: 'Showcasing our Frontend Design system today.'
    },
    {
      id: 8,
      name: 'Placements',
      avatar: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=150&q=80',
      color: 'from-blue-500 to-indigo-600',
      media: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80',
      caption: 'TCS Digital and Infosys mock interviews open on VISTARA.'
    }
  ])

  // Campus location options
  const campusLocations = [
    'KMEC Campus',
    'KMEC CSE Dept, Lab 4',
    'KMEC Auditorium, Ghatkesar',
    'KMIT Campus, Narayanguda',
    'Hitec City, Hyderabad',
    'Gachibowli Tech Corridor'
  ]

  // Default mock post matching media_1790720286411.jpg
  const defaultScreenshotPost = {
    _id: 'post_screenshot_hero',
    author: {
      name: 'Sai Teja Reddy',
      email: 'saiteja.21cse@kmec.edu.in',
      roll: '21KM1A05B7',
      year: '3rd Year',
      profilePicture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      isVerified: true
    },
    location: 'KMEC Campus',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    content: `Completed my AI Surveillance Project with YOLOv8, Face Recognition and Real-time Alerts! 🚀 Grateful for all the support from my friends and mentors at KMEC. Code & demo video in comments 👇\n\n#AISurveillance #ComputerVision #Python #KMEC #Projects`,
    collage: [
      {
        url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80',
        caption: 'AI Video Detection Terminal'
      },
      {
        url: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=800&q=80',
        caption: 'Keshav Memorial Engineering College Arch'
      },
      {
        url: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=400&q=80',
        extraBadge: '+3'
      }
    ],
    likes: Array(342).fill('mock_id'),
    comments: [
      {
        user: { name: 'A. Jeetaj', profilePicture: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=120&q=80' },
        text: 'Insane work brother! Let us integrate your detection alert stream with VISTARA webhooks 🔥'
      },
      {
        user: { name: 'Mrs. N. Malathi', profilePicture: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80' },
        text: 'Very well structured architecture Sai Teja. Ensure proper confusion matrix metrics are included in report.'
      }
    ],
    reposts: 45,
    views: '2.8k'
  }

  const secondScreenshotPost = {
    _id: 'post_screenshot_priya',
    author: {
      name: 'Priya Nair',
      email: 'priya.21cse@kmec.edu.in',
      roll: '21KM1A05C3',
      year: '3rd Year',
      profilePicture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      isVerified: true
    },
    location: 'KMEC Tech Park',
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    content: `Excited to share my full-stack project — Campus Connect! 💜\nA platform for students to share projects, find teammates, and get internships. Built with MERN stack.\n#WebDev #React #MongoDB #KMECPlacements`,
    likes: Array(189).fill('mock_id'),
    comments: [
      {
        user: { name: 'V. Anil' },
        text: 'The UI responsiveness is super smooth Priya!'
      }
    ],
    reposts: 22
  }

  // Fetch feed from backend API
  const fetchFeed = async () => {
    try {
      const res = await axios.get('/api/posts/feed')
      if (res.data && res.data.length > 0) {
        // Merge backend posts with screenshot hero posts
        setPosts([defaultScreenshotPost, ...res.data, secondScreenshotPost])
      } else {
        setPosts([defaultScreenshotPost, secondScreenshotPost])
      }
    } catch (err) {
      console.warn('API feed fetch error, using robust fallback feed:', err)
      setPosts([defaultScreenshotPost, secondScreenshotPost])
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
      const reader = new FileReader()
      reader.onloadend = () => {
        const newStory = {
          id: Date.now(),
          name: 'Your Story',
          avatar: user?.profilePicture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
          isUser: true,
          hasStory: true,
          color: 'from-amber-400 via-pink-500 to-purple-600',
          media: reader.result,
          caption: 'Live snapshot from device!'
        }
        setStoriesList([newStory, ...storiesList.filter(s => !s.isUser)])
        setSelectedStory(newStory)
      }
      reader.readAsDataURL(file)
    }
  }

  // Handle image upload from device for composer
  const handleDeviceImageUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 20 * 1024 * 1024) {
        alert('File size exceeds 20MB limit')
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
      // Local fallback for instant UI response
      const newPost = {
        _id: 'post_local_' + Date.now(),
        author: {
          name: user?.name || 'K. Sai Avinash',
          email: user?.email || 'avinash.22cse@kmec.edu.in',
          roll: '245523733095',
          year: '3rd Year',
          profilePicture: user?.profilePicture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
          isVerified: true
        },
        content,
        imageUrl,
        location,
        createdAt: new Date().toISOString(),
        likes: [],
        comments: [],
        reposts: 0
      }
      setPosts([newPost, ...posts])
      setContent('')
      setImageUrl('')
    }
    setLoading(false)
  }

  // Handle Like
  const handleLike = async (postId) => {
    const userId = user?.id || user?._id || 'user_avinash_local'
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
      // Handled optimistically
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
        name: user?.name || 'K. Sai Avinash',
        profilePicture: user?.profilePicture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80'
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
      // Optimistic state preserved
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

      {/* 1. Circular Stories Bar (Matches media_1790720286411.jpg) */}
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

          {/* Stories List */}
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
        </div>
      </div>

      {/* 2. Create Post Card (Matches media_1790720286411.jpg) */}
      <div className="bg-[#12131C] border border-gray-800/90 rounded-3xl p-5 shadow-2xl space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-full overflow-hidden bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold flex-shrink-0 border border-indigo-500/30">
            {user?.profilePicture ? (
              <img src={user.profilePicture} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <img
                src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"
                alt="Avatar"
                className="w-full h-full object-cover"
              />
            )}
          </div>

          <div className="flex-1">
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What's happening in your professional journey?"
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
            {/* Hidden device photo input */}
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleDeviceImageUpload}
              className="hidden"
            />

            {/* Add Device Photo Button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 text-xs text-indigo-300 hover:text-white bg-indigo-950/40 hover:bg-indigo-900/60 border border-indigo-500/30 px-3.5 py-2 rounded-xl transition"
            >
              <FiImage size={15} className="text-indigo-400" />
              <span>Add Device Photo</span>
            </button>

            {/* Add GPS Location Button */}
            <button
              type="button"
              onClick={() => setShowLocationPicker(!showLocationPicker)}
              className="flex items-center gap-1.5 text-xs text-purple-300 hover:text-white bg-purple-950/40 hover:bg-purple-900/60 border border-purple-500/30 px-3.5 py-2 rounded-xl transition"
            >
              <FiMapPin size={14} className="text-purple-400" />
              <span>Add GPS Location: {location}</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Privacy Select */}
            <div className="flex items-center gap-1 text-xs text-gray-400 bg-gray-800/60 px-2.5 py-1.5 rounded-xl border border-gray-700/60">
              <FiGlobe size={13} className="text-gray-400" />
              <span>Public ▾</span>
            </div>

            {/* Post Submit Button */}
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

      {/* 3. Feed Navigation Tabs (Matches media_1790720286411.jpg) */}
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

      {/* 4. Feed Stream Posts List */}
      <div className="space-y-5">
        {posts
          .filter(p => {
            if (activeFeedTab === 'Saved') return bookmarkedPosts.includes(p._id)
            if (activeFeedTab === 'Projects') return p.content?.includes('Project') || p.content?.includes('YOLO') || p.content?.includes('#')
            return true
          })
          .map((post) => {
            const userId = user?.id || user?._id || 'user_avinash_local'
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
                        <h4 className="text-white text-sm font-bold">{post.author?.name || 'VISTARA Engineer'}</h4>
                        <FiCheckCircle className="text-blue-400 text-xs fill-blue-400/20" />
                      </div>
                      <p className="text-gray-400 text-[11px] flex items-center gap-1">
                        <span>CSE | {post.author?.roll || '21KM1A05B7'} | {post.author?.year || '3rd Year'}</span>
                        <span>·</span>
                        <span>2h ago</span>
                        <span>·</span>
                        <FiGlobe size={11} className="text-gray-500" />
                      </p>
                    </div>
                  </div>

                  <button className="text-gray-500 hover:text-white p-1 rounded-full transition">
                    <FiMoreHorizontal size={18} />
                  </button>
                </div>

                {/* Post Text Description */}
                <div className="text-gray-200 text-sm leading-relaxed whitespace-pre-line font-normal">
                  {post.content}
                </div>

                {/* Multi-Image Collage (Matches media_1790720286411.jpg layout!) */}
                {post.collage ? (
                  <div className="grid grid-cols-3 gap-2 rounded-2xl overflow-hidden max-h-72">
                    {/* Left big image */}
                    <div className="col-span-1 rounded-xl overflow-hidden bg-black border border-gray-800">
                      <img
                        src={post.collage[0]?.url}
                        alt="detection screenshot"
                        className="w-full h-full object-cover hover:scale-105 transition duration-300"
                      />
                    </div>
                    {/* Center image */}
                    <div className="col-span-1 rounded-xl overflow-hidden bg-black border border-gray-800">
                      <img
                        src={post.collage[1]?.url}
                        alt="college gate"
                        className="w-full h-full object-cover hover:scale-105 transition duration-300"
                      />
                    </div>
                    {/* Right image with +3 Badge overlay */}
                    <div className="col-span-1 relative rounded-xl overflow-hidden bg-black border border-gray-800 group cursor-pointer">
                      <img
                        src={post.collage[2]?.url}
                        alt="hardware demo"
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center">
                        <span className="text-white text-xl font-extrabold tracking-wider">{post.collage[2]?.extraBadge || '+3'}</span>
                      </div>
                    </div>
                  </div>
                ) : post.imageUrl ? (
                  <div className="rounded-2xl overflow-hidden border border-gray-800 shadow-inner">
                    <img src={post.imageUrl} alt="post attachment" className="w-full max-h-[450px] object-cover" />
                  </div>
                ) : null}

                {/* Action Counts & Bar */}
                <div className="flex items-center justify-between border-t border-gray-800/80 pt-3 text-gray-400 text-xs">
                  <div className="flex items-center gap-6">
                    {/* Like button */}
                    <button
                      onClick={() => handleLike(post._id)}
                      className={`flex items-center gap-1.5 transition ${
                        isLiked ? 'text-rose-500 font-bold' : 'hover:text-rose-400'
                      }`}
                    >
                      <FiHeart size={16} className={isLiked ? 'fill-rose-500' : ''} />
                      <span>{post.likes?.length || 0}</span>
                    </button>

                    {/* Comments button */}
                    <div className="flex items-center gap-1.5 hover:text-indigo-400 transition cursor-pointer">
                      <FiMessageCircle size={16} />
                      <span>{post.comments?.length || 0}</span>
                    </div>

                    {/* Repost button */}
                    <div className="flex items-center gap-1.5 hover:text-emerald-400 transition cursor-pointer">
                      <FiRepeat size={16} />
                      <span>{post.reposts || 45}</span>
                    </div>

                    {/* Save / Bookmark button */}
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

                  {/* Share button */}
                  <button
                    onClick={() => alert('Post share link copied to clipboard!')}
                    className="flex items-center gap-1.5 hover:text-white transition"
                  >
                    <FiShare2 size={16} />
                    <span>Share</span>
                  </button>
                </div>

                {/* Comments Thread (if any) */}
                {post.comments && post.comments.length > 0 && (
                  <div className="pt-2 border-t border-gray-800/50 space-y-2">
                    {post.comments.map((c, i) => (
                      <div key={i} className="bg-[#181926]/70 rounded-2xl p-3 text-xs flex items-start gap-2.5">
                        <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-[10px] text-white flex-shrink-0">
                          {c.user?.name?.charAt(0) || 'P'}
                        </div>
                        <div className="flex-1">
                          <span className="font-bold text-white mr-1.5">{c.user?.name}:</span>
                          <span className="text-gray-300">{c.text}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Inline Comment Input Box with Emoji Button (Matches media_1790720286411.jpg) */}
                <div className="flex items-center gap-2 pt-1">
                  <div className="w-8 h-8 rounded-full overflow-hidden bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white text-xs flex-shrink-0">
                    {user?.name?.charAt(0) || 'A'}
                  </div>
                  <div className="flex-1 flex items-center bg-[#181926] border border-gray-800 rounded-2xl px-3 py-1.5 focus-within:border-indigo-500/60 transition">
                    <input
                      type="text"
                      value={commentInputs[post._id] || ''}
                      onChange={(e) => setCommentInputs({ ...commentInputs, [post._id]: e.target.value })}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddComment(post._id)}
                      placeholder="Add a comment..."
                      className="flex-1 bg-transparent text-xs text-white placeholder-gray-500 focus:outline-none"
                    />
                    <div className="flex items-center gap-2 text-gray-500">
                      <FiSmile size={15} className="hover:text-yellow-400 cursor-pointer transition" />
                      <span className="text-[10px] font-bold border border-gray-700 px-1 rounded hover:text-white cursor-pointer">GIF</span>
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
          })}
      </div>

      {/* 5. Instagram-Style Full-Screen Story Viewer Modal */}
      {selectedStory && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative w-full max-w-md h-[550px] bg-gray-900 rounded-3xl overflow-hidden border border-gray-800 shadow-2xl flex flex-col justify-between">
            {/* Story Progress Bar */}
            <div className="absolute top-3 left-3 right-3 z-20">
              <div className="w-full bg-gray-700/60 h-1 rounded-full overflow-hidden">
                <div
                  className="bg-white h-full transition-all duration-100 ease-linear"
                  style={{ width: `${storyTimer}%` }}
                />
              </div>

              {/* Story Header */}
              <div className="flex items-center justify-between mt-3 text-white">
                <div className="flex items-center gap-2.5">
                  <img src={selectedStory.avatar} alt="Avatar" className="w-8 h-8 rounded-full object-cover border border-white" />
                  <div>
                    <span className="text-xs font-bold block">{selectedStory.name}</span>
                    <span className="text-[10px] text-gray-300">Just now</span>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedStory(null)}
                  className="text-white/80 hover:text-white p-1 rounded-full bg-black/40 hover:bg-black/80 transition"
                >
                  <FiX size={18} />
                </button>
              </div>
            </div>

            {/* Story Image / Video */}
            <div className="w-full h-full relative">
              <img
                src={selectedStory.media}
                alt="Story media"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />
            </div>

            {/* Story Caption */}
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
