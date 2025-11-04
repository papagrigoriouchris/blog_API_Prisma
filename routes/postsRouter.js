import express from 'express';
import prisma from '../lib/prisma.js';
import { logActivity } from '../lib/activityLogger.js';
import { deletePost, editPost, getPostById, getPosts } from '../controllers/postsController.js';

const router = express.Router();

// Define your posts routes here
router.get('/', async (req, res) => {
    try {
    const posts = await prisma.post.findMany({
      orderBy: { id: "desc" },
      select: { id: true, title: true, content: true, authorId: true, createdAt: true },
    });
    res.json(posts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch posts" });
  }});

router.post('/', getPosts);

router.get('/:id', getPostById);

router.put('/:id', editPost);

router.delete('/:id', deletePost);


export default router;
