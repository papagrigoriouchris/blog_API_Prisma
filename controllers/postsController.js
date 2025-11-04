
import prisma from '../lib/prisma.js';

export const getPosts = async (req, res) => {
    try {
        const { title, content, authorId } = req.body || {};
        if (!title || authorId == null) return res.status(400).json({ error: "title and authorId are required" });
    
        const post = await prisma.post.create({
          data: { title, content: content ?? "", authorId: Number(authorId) },
          include: { author: { select: { id: true, username: true, email: true } } },
        });
    
        await logActivity(`Post created: id=${post.id}, title="${post.title}", authorId=${post.authorId}`);
    
    
        res.status(201).json(post);
      } catch (err) {
        if (err?.code === "P2003") return res.status(400).json({ error: "Invalid authorId" });
        console.error(err);
        res.status(500).json({ error: "Failed to create post" });
      }
}

export const getPostById = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid post id" });
    
        const post = await prisma.post.findUnique({
          where: { id },
          include: { author: { select: { id: true, username: true, email: true } } },
        });
        if (!post) return res.sendStatus(404);
        res.json(post);
      } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch post" });
      }
}

export const editPost = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid post id" });
    
        const { title, content } = req.body || {};
        if (title == null && content == null)
          return res.status(400).json({ error: "Provide title and/or content" });
    
        const updated = await prisma.post.update({
          where: { id },
          data: { ...(title != null ? { title } : {}), ...(content != null ? { content } : {}) },
          select: { id: true, title: true, content: true, authorId: true, updatedAt: true },
        });
        res.json(updated);
      } catch (err) {
        if (err?.code === "P2025") return res.sendStatus(404);
        console.error(err);
        res.status(500).json({ error: "Failed to update post" });
      }
}

export const deletePost = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid post id" });
        await prisma.post.delete({ where: { id } });
        await logActivity(`Post deleted: id=${id}`);
        res.send({ message: `Post with ID ${id} deleted` }).status(204);
    
      } catch (err) {
        if (err?.code === "P2025") return res.sendStatus(404);
        console.error(err);
        res.status(500).json({ error: "Failed to delete post" });
      }
}
