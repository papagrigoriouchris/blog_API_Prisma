import "dotenv/config";
import express from 'express';

import fs from "node:fs/promises";

import swaggerJSDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

import path from "node:path";

import usersRouter from './routes/usersRouter.js';
import postsRouter from './routes/postsRouter.js';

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
app.use("/users", usersRouter);

  // Posts
app.use("/posts", postsRouter);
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

