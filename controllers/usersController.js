import prisma from '../lib/prisma.js';

export const getUsers = async (req, res) => {
  console.log("Response from /users");
  const data = await prisma.user.findMany();
  res.send(data);
};

export const createUser = async (req, res) => {
    try {
        const { username, email, password } = req.body || {};
        if (!username || !email || !password)
          return res.status(400).json({ error: "username, email, password are required" });
    
        const user = await prisma.user.create({
          data: { username, email, password },
          select: { id: true, username: true, email: true, createdAt: true },
        });
        res.status(201).json(user);
      } catch (err) {
        if (err?.code === "P2002") return res.status(409).json({ error: "User with this email already exists" });
        console.error(err);
        res.status(500).json({ error: "Failed to create user" });
      }
}

export const getUserById = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid user id" });
    
        const user = await prisma.user.findUnique({
          where: { id },
          select: { id: true, username: true, email: true, createdAt: true },
        });
        if (!user) return res.sendStatus(404);
        res.json(user);
      } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch user" });
      }
}
