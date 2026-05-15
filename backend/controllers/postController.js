const Post = require('../models/Post');
const Club = require('../models/Club');

// @desc Create a post
const createPost = async (req, res) => {
  try {
    const { content, image, type, clubId } = req.body;
    const club = await Club.findById(clubId);
    if (!club) return res.status(404).json({ message: 'Club not found' });
    
    if (club.admin.toString() !== req.user._id.toString() && req.user.role !== 'superadmin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const post = await Post.create({
      content, image, type, club: clubId, author: req.user._id,
      university: req.user.university
    });
    
    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get all posts for feed
const getFeed = async (req, res) => {
  try {
    let query = {};
    if (req.user && req.user.role !== 'superadmin') {
      query.university = req.user.university;
    }

    const posts = await Post.find(query)
      .populate('club', 'name logo')
      .populate('author', 'name avatar')
      .populate('comments.user', 'name avatar')
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Like/Unlike a post
const toggleLike = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const index = post.likes.indexOf(req.user._id);
    if (index === -1) {
      post.likes.push(req.user._id);
    } else {
      post.likes.splice(index, 1);
    }

    await post.save();
    res.json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Add a comment
const addComment = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    post.comments.push({
      user: req.user._id,
      text: req.body.text
    });

    await post.save();
    const updatedPost = await Post.findById(req.params.id).populate('comments.user', 'name avatar');
    res.json(updatedPost);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createPost, getFeed, toggleLike, addComment };
