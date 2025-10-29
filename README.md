# 📰 Blog API (Express + Prisma + Swagger)

A simple RESTful **Blog API** built with **Express.js**, **Prisma ORM**, and **PostgreSQL**.  
Includes **Swagger documentation** and a persistent `blog_activity.log` file that records server lifecycle events and blog post activity (create / delete).

---

## 🚀 Features

- CRUD operations for **Users** and **Posts**
- Automatic **Swagger UI** documentation
- Persistent **activity log** stored in `blog_activity.log`
- Graceful shutdown (clean Prisma disconnection)
- PostgreSQL integration via Prisma ORM

---

## 🧩 Tech Stack

- **Node.js** (v18+ recommended)
- **Express.js** — REST API framework
- **Prisma ORM** — type-safe database ORM
- **PostgreSQL** — relational database
- **Swagger UI Express + Swagger JSDoc** — live API documentation
- **Node File System (fs/promises)** — persistent logging

---

## 🗂️ Project Structure

```
.
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── blog_activity.log
├── .env
├── index.js
└── README.md
```

---

## ⚙️ Setup Instructions

### 1️⃣ Clone and install dependencies

```bash
git clone https://github.com/yourusername/blog-api.git
cd blog-api
pnpm install
# or
npm install
```

---

### 2️⃣ Configure environment variables

Create a `.env` file in the project root:

```env
DATABASE_URL="postgresql://postgres:yourpassword@localhost:5432/blogdb"
PORT=5004
```

---

### 3️⃣ Create and start the PostgreSQL database

If PostgreSQL is already installed locally:

```bash
sudo -u postgres psql
CREATE DATABASE blogdb;
\q
```

Or directly:

```bash
sudo -u postgres createdb blogdb
```

---

### 4️⃣ Prisma setup

Run initial migration and generate the Prisma client:

```bash
npx prisma migrate dev --name init
npx prisma generate
```

(Optional) open the Prisma Studio web interface:

```bash
npx prisma studio
```

---

### 5️⃣ Start the server

```bash
node index.js (or)
nodemon index.js (or)
npm start
```

Expected output:

```
✅ Server is up on PORT: 5004
```

Swagger docs available at  
👉 **http://localhost:5004/docs**

---

## 📘 Swagger Endpoints Overview

| Endpoint      | Method | Description                          |
| ------------- | ------ | ------------------------------------ |
| `/`           | GET    | Welcome message                      |
| `/docs`       | GET    | Swagger UI documentation             |
| `/users`      | GET    | Retrieve all users                   |
| `/users`      | POST   | Create a new user                    |
| `/users/{id}` | GET    | Retrieve user by ID                  |
| `/posts`      | GET    | Retrieve all posts                   |
| `/posts`      | POST   | Create a new post                    |
| `/posts/{id}` | GET    | Retrieve a single post (with author) |
| `/posts/{id}` | PUT    | Update post title or content         |
| `/posts/{id}` | DELETE | Delete a post by ID                  |

---

## 🧠 API Usage Examples

### ➤ Create a User

```bash
curl -X POST http://localhost:5004/users   -H "Content-Type: application/json"   -d '{"username":"alice","email":"alice@example.com","password":"secret"}'
```

### ➤ Get All Users

```bash
curl http://localhost:5004/users
```

### ➤ Create a Post

```bash
curl -X POST http://localhost:5004/posts   -H "Content-Type: application/json"   -d '{"title":"My first post","content":"Hello world","authorId":1}'
```

### ➤ Get All Posts

```bash
curl http://localhost:5004/posts
```

### ➤ Delete a Post

```bash
curl -X DELETE http://localhost:5004/posts/1
```

---

## 🪵 Persistent Logging

All significant events are logged to **`blog_activity.log`**.  
The log persists across server restarts and includes:

- Server start and restart detection
- Server stopping / stopped messages
- Post creation and deletion events

Example log:

```
[2025-10-29T08:40:02.102Z] Server started
[2025-10-29T08:41:55.511Z] Post created: id=1, title="My first post", authorId=1
[2025-10-29T08:43:11.231Z] Server stopping
[2025-10-29T08:43:12.012Z] Server stopped
[2025-10-29T08:44:20.900Z] Server restarted
```

View logs in real time:

```bash
tail -f blog_activity.log
```

---

## 🧹 Graceful Shutdown

The server handles process signals for clean shutdown:

```js
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
```

During shutdown:

- Active server closes
- Prisma disconnects cleanly
- Event logged to `blog_activity.log`

---

## 🧪 Testing the API

You can test using:

- **Swagger UI:** [http://localhost:5004/docs](http://localhost:5004/docs)
- **curl / Postman**: run manual requests
- **Prisma Studio:** `npx prisma studio` for GUI inspection

---

## 🧱 Development Tips

Reset the database (if needed):

```bash
npx prisma migrate reset
```

Seed the database (optional):

```bash
npx prisma db seed
```

Open Swagger directly in browser:

```
http://localhost:5004/docs
```

---

## 🐳 (Optional) Run with Docker

If you prefer Dockerized setup:

```yaml
version: "3.8"
services:
  postgres:
    image: postgres:16
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: yourpassword
      POSTGRES_DB: blogdb
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data

  app:
    build: .
    command: node index.js
    ports:
      - "5004:5004"
    environment:
      DATABASE_URL: "postgresql://postgres:yourpassword@postgres:5432/blogdb"
    volumes:
      - .:/usr/src/app
      - ./blog_activity.log:/usr/src/app/blog_activity.log
    depends_on:
      - postgres

volumes:
  pgdata:
```

Then run:

```bash
docker compose up --build
```

---

## 🧾 License

MIT © 2025 — Blog API Demo  
Developed for educational purposes.
