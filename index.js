import "dotenv/config";
import express from 'express';
import {PrismaClient}  from '@prisma/client';

import fs from "node:fs/promises";

import swaggerJSDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

import path from "node:path";

const LOG_FILE = path.resolve(process.cwd(), "blog_activity.log");

async function logActivity(message) {
  const line = `[${new Date().toISOString()}] ${message}\n`;
  try {
    await fs.appendFile(LOG_FILE, line, { encoding: "utf8" });
  } catch (err) {
    console.error("❌ Failed to write activity log:", err);
  }
}
 
// async function main() {

//     try {
//       await prisma.$connect();
//       console.log("✅ Database connection successful!");
//     } catch (err) {
//       console.error("❌ Database connection failed:", err);
//     } finally {
//       await prisma.$disconnect();
//     }
// }

const prisma = new PrismaClient();

const app = express();

app.use(express.json());

/* ----------------------- Swagger setup ----------------------- */
const PORT = Number(process.env.PORT) || 5004;

const swaggerSpec = swaggerJSDoc({
  definition: {
    openapi: "3.0.3",
    info: {
      title: "Blog API (Users & Posts)",
      version: "1.0.0",
      description: "Express + Prisma demo with Swagger docs",
    },
    servers: [{ url: `http://localhost:${PORT}` }],
    components: {
      schemas: {
        User: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            username: { type: "string", example: "alice" },
            email: { type: "string", example: "alice@example.com" },
            createdAt: { type: "string", format: "date-time" },
          },
        },
        CreateUserInput: {
          type: "object",
          required: ["username", "email", "password"],
          properties: {
            username: { type: "string" },
            email: { type: "string", format: "email" },
            password: { type: "string" },
          },
        },
        Post: {
          type: "object",
          properties: {
            id: { type: "integer", example: 10 },
            title: { type: "string", example: "My first post" },
            content: { type: "string", example: "Hello world" },
            authorId: { type: "integer", example: 1 },
            createdAt: { type: "string", format: "date-time" },
          },
        },
        CreatePostInput: {
          type: "object",
          required: ["title", "authorId"],
          properties: {
            title: { type: "string" },
            content: { type: "string" },
            authorId: { type: "integer" },
          },
        },
        ErrorResponse: {
          type: "object",
          properties: { error: { type: "string" } },
        },
      },
    },
    paths: {
      "/users": {
        post: {
          summary: "Create a new user (author)",
          requestBody: {
            required: true,
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/CreateUserInput" } },
            },
          },
          responses: {
            201: { description: "Created", content: { "application/json": { schema: { $ref: "#/components/schemas/User" } } } },
            409: { description: "Email exists", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
            400: { description: "Bad request" },
          },
        },
      },
      "/users/{id}": {
        get: {
          summary: "Get user by id",
          parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }],
          responses: {
            200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/User" } } } },
            404: { description: "Not found" },
          },
        },
      },
      "/posts": {
        post: {
          summary: "Create a new post",
          requestBody: {
            required: true,
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/CreatePostInput" } },
            },
          },
          responses: {
            201: { description: "Created", content: { "application/json": { schema: { $ref: "#/components/schemas/Post" } } } },
            400: { description: "Invalid authorId/title" },
          },
        },
        get: {
          summary: "List all posts",
          responses: {
            200: {
              description: "OK",
              content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/Post" } } } },
            },
          },
        },
      },
      "/posts/{id}": {
        get: {
          summary: "Get a single post (with author)",
          parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }],
          responses: { 200: { description: "OK" }, 404: { description: "Not found" } },
        },
        put: {
          summary: "Update post title/content",
          parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }],
          requestBody: {
            required: true,
            content: { "application/json": { schema: { type: "object", properties: { title: { type: "string" }, content: { type: "string" } } } } },
          },
          responses: { 200: { description: "OK" }, 404: { description: "Not found" } },
        },
        delete: {
          summary: "Delete post by id",
          parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }],
          responses: { 204: { description: "No Content" }, 404: { description: "Not found" } },
        },
      },
    },
  },
  apis: [], // δεν χρειαζόμαστε JSDoc paths γιατί τα βάλαμε στο definition
});

app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

/* --------------------------- Routes --------------------------- */





app.get("/", (_req, res) => res.json({ message: "Welcome to Prisma Blog API" }));


// Users
app.post("/users", async (req, res) => {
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
  });

  app.get("/users/:id", async (req, res) => {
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
  });

  // Posts
app.post("/posts", async (req, res) => {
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
});

app.get("/posts", async (_req, res) => {
  try {
    const posts = await prisma.post.findMany({
      orderBy: { id: "desc" },
      select: { id: true, title: true, content: true, authorId: true, createdAt: true },
    });
    res.json(posts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch posts" });
  }
});

app.get("/posts/:id", async (req, res) => {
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
});

app.put("/posts/:id", async (req, res) => {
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
});

app.delete("/posts/:id", async (req, res) => {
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
});


app.get('/users', async (req, res)=>{
    console.log("Response from /users");
    let data = await prisma.user.findMany();
    res.send(data);
})

// app.get('/schools', async (req, res)=>{
//     console.log("Response from /schools");
//     let data = await prisma.school.findMany();
//     res.send(data);
// })

const server = app.listen(PORT, async () => {
  console.log(`✅ Server is up on PORT: ${PORT}`);

  // Έλεγχος αν το αρχείο log υπάρχει ήδη
  try {
    await fs.access(LOG_FILE);
    // Αν υπάρχει -> θεωρούμε ότι είναι επανεκκίνηση
    await logActivity("Server restarted");
  } catch {
    // Αν δεν υπάρχει -> πρώτη εκκίνηση
    await logActivity("Server started");
  }
});


const shutdown = async () => {
  console.log("Shutting down…");
  await logActivity("Server stopping");
  server.close(async () => {
    await prisma.$disconnect();
    await logActivity("Server stopped");
    console.log("✅ Prisma disconnected. Server stopped.");
    process.exit(0);
  });
};


process.on("SIGINT", shutdown);   // <-- ενεργοποιείται με Ctrl + C

