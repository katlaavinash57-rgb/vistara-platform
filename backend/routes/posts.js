import express from 'express'
import Post from '../models/Post.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()

// Create post
router.post('/create', protect, async (req, res) => {
  try {
    const { content } = req.body
    const post = await Post.create({ author: req.userId, content })
    await post.populate('author', 'name email profilePicture')
    res.status(201).json(post)
  } catch {
    res.status(500).json({ message: 'Server error' })
  }
})

// Get feed (all posts for now)
router.get('/feed', protect, async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('author', 'name email profilePicture')
      .sort({ createdAt: -1 })
    res.json(posts)
  } catch {
    res.status(500).json({ message: 'Server error' })
  }
})

// Like / unlike post
router.post('/:id/like', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
    const liked = post.likes.includes(req.userId)
    if (liked) {
      post.likes = post.likes.filter(id => id.toString() !== req.userId)
    } else {
      post.likes.push(req.userId)
    }
    await post.save()
    res.json({ likes: post.likes.length, liked: !liked })
  } catch {
    res.status(500).json({ message: 'Server error' })
  }
})

// Comment on post
router.post('/:id/comment', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
    post.comments.push({ user: req.userId, text: req.body.text })
    await post.save()
    await post.populate('comments.user', 'name')
    res.json(post.comments)
  } catch {
    res.status(500).json({ message: 'Server error' })
  }
})

// Delete post
router.delete('/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
    if (post.author.toString() !== req.userId)
      return res.status(403).json({ message: 'Not authorized' })
    await post.deleteOne()
    res.json({ message: 'Post deleted' })
  } catch {
    res.status(500).json({ message: 'Server error' })
  }
})

export default router
