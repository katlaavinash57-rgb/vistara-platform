import express from 'express'
import mongoose from 'mongoose'
import Post from '../models/Post.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()

// In-memory fallback posts
const memoryPosts = [
  {
    _id: 'post_1',
    author: {
      _id: 'user_avinash_1',
      name: 'K. Sai Avinash',
      email: 'avinash@kmec.edu'
    },
    content: '🎉 Welcoming everyone to VISTARA! Excited to introduce our new professional networking platform built with React, Node.js, and MongoDB. #Vistara #KMEC #FullStack',
    imageUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
    likes: ['user_avinash_1'],
    comments: [
      {
        _id: 'c_1',
        user: { name: 'A. Jeetaj' },
        text: 'Great work team! Backend REST APIs are fully ready.',
        createdAt: new Date()
      }
    ],
    createdAt: new Date()
  },
  {
    _id: 'post_2',
    author: {
      _id: 'user_anil_2',
      name: 'V. Anil',
      email: 'anil@kmec.edu'
    },
    content: 'Completed the MongoDB schema models and connection architecture. Ready for testing with 50+ concurrent users! 🚀',
    imageUrl: '',
    likes: [],
    comments: [],
    createdAt: new Date(Date.now() - 3600000)
  }
]

// Create post
router.post('/create', protect, async (req, res) => {
  try {
    const { content, imageUrl } = req.body
    if (!content) return res.status(400).json({ message: 'Content is required' })

    const isConnected = mongoose.connection.readyState === 1
    if (isConnected) {
      const post = await Post.create({ author: req.userId, content, imageUrl: imageUrl || '' })
      await post.populate('author', 'name email profilePicture')
      return res.status(201).json(post)
    } else {
      const newPost = {
        _id: 'post_' + Date.now(),
        author: {
          _id: req.userId,
          name: req.userName || 'K. Sai Avinash',
          email: req.userEmail || 'avinash@kmec.edu'
        },
        content,
        imageUrl: imageUrl || '',
        likes: [],
        comments: [],
        createdAt: new Date()
      }
      memoryPosts.unshift(newPost)
      return res.status(201).json(newPost)
    }
  } catch (err) {
    console.error('Create post error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Get feed
router.get('/feed', async (req, res) => {
  try {
    const isConnected = mongoose.connection.readyState === 1
    if (isConnected) {
      const posts = await Post.find()
        .populate('author', 'name email profilePicture')
        .sort({ createdAt: -1 })
      return res.json(posts)
    } else {
      return res.json(memoryPosts)
    }
  } catch (err) {
    console.error('Feed error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Like / unlike
router.post('/:id/like', protect, async (req, res) => {
  try {
    const isConnected = mongoose.connection.readyState === 1
    if (isConnected) {
      const post = await Post.findById(req.params.id)
      if (!post) return res.status(404).json({ message: 'Post not found' })
      const index = post.likes.indexOf(req.userId)
      if (index > -1) {
        post.likes.splice(index, 1)
      } else {
        post.likes.push(req.userId)
      }
      await post.save()
      return res.json({ likes: post.likes.length, liked: index === -1 })
    } else {
      const post = memoryPosts.find(p => p._id === req.params.id)
      if (!post) return res.status(404).json({ message: 'Post not found' })
      const index = post.likes.indexOf(req.userId)
      if (index > -1) {
        post.likes.splice(index, 1)
      } else {
        post.likes.push(req.userId)
      }
      return res.json({ likes: post.likes.length, liked: index === -1 })
    }
  } catch (err) {
    console.error('Like error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Comment
router.post('/:id/comment', protect, async (req, res) => {
  try {
    const { text } = req.body
    if (!text) return res.status(400).json({ message: 'Comment text required' })

    const isConnected = mongoose.connection.readyState === 1
    if (isConnected) {
      const post = await Post.findById(req.params.id)
      if (!post) return res.status(404).json({ message: 'Post not found' })
      post.comments.push({ user: req.userId, text, createdAt: new Date() })
      await post.save()
      await post.populate('comments.user', 'name')
      return res.json(post.comments)
    } else {
      const post = memoryPosts.find(p => p._id === req.params.id)
      if (!post) return res.status(404).json({ message: 'Post not found' })
      const newComment = {
        _id: 'comm_' + Date.now(),
        user: { name: req.userName || 'Student User' },
        text,
        createdAt: new Date()
      }
      post.comments.push(newComment)
      return res.json(post.comments)
    }
  } catch (err) {
    console.error('Comment error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

export default router
