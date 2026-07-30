import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Clean existing data
  await prisma.comment.deleteMany();
  await prisma.post.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.user.deleteMany();

  // Create tags
  const tags = await Promise.all([
    prisma.tag.create({ data: { name: "JavaScript" } }),
    prisma.tag.create({ data: { name: "TypeScript" } }),
    prisma.tag.create({ data: { name: "Node.js" } }),
    prisma.tag.create({ data: { name: "React" } }),
    prisma.tag.create({ data: { name: "Database" } }),
  ]);

  console.log(`Created ${tags.length} tags`);

  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 10);
  const admin = await prisma.user.create({
    data: {
      email: "admin@blog.com",
      name: "Admin User",
      password: adminPassword,
      role: Role.ADMIN,
    },
  });

  // Create author user
  const authorPassword = await bcrypt.hash("author123", 10);
  const author = await prisma.user.create({
    data: {
      email: "john@blog.com",
      name: "John Doe",
      password: authorPassword,
      role: Role.AUTHOR,
    },
  });

  console.log(`Created users: ${admin.email}, ${author.email}`);

  // Create posts
  const post1 = await prisma.post.create({
    data: {
      title: "Getting Started with TypeScript",
      slug: "getting-started-with-typescript",
      content: `TypeScript is a strongly typed programming language that builds on JavaScript, giving you better tooling at any scale.

## Why TypeScript?

TypeScript adds optional static typing and class-based object-oriented programming to the language. TypeScript compiles to plain JavaScript, which runs on any browser, any host, and any OS.

## Key Features

- **Static typing** — Catch errors at compile time, not runtime
- **IDE support** — Better autocompletion, refactoring, and navigation
- **Modern JavaScript** — Supports ES6+ features and compiles to older versions
- **Interfaces & Generics** — Write reusable, type-safe code

## Getting Started

\`\`\`bash
npm install -g typescript
tsc --init
\`\`\`

Start writing \`.ts\` files and enjoy the safety of static types!`,
      excerpt:
        "Learn how to get started with TypeScript and why it's worth adding to your project.",
      published: true,
      authorId: author.id,
      tags: { connect: [{ id: tags[1].id }, { id: tags[0].id }] },
    },
  });

  const post2 = await prisma.post.create({
    data: {
      title: "Building REST APIs with Express and Node.js",
      slug: "building-rest-apis-express-nodejs",
      content: `Express is a minimal and flexible Node.js web application framework that provides a robust set of features for web and mobile applications.

## Setting Up Express

\`\`\`bash
npm init -y
npm install express
npm install -D @types/express typescript tsx
\`\`\`

## Creating Your First Route

\`\`\`typescript
import express from 'express';

const app = express();
app.use(express.json());

app.get('/api/posts', (req, res) => {
  res.json({ posts: [] });
});

app.listen(3000, () => console.log('Server running on port 3000'));
\`\`\`

## REST API Best Practices

- Use proper HTTP methods (GET, POST, PUT, DELETE, PATCH)
- Return consistent response structures
- Implement proper error handling
- Use middleware for cross-cutting concerns
- Validate all input data`,
      excerpt:
        "A practical guide to building RESTful APIs using Express.js and Node.js with TypeScript.",
      published: true,
      authorId: author.id,
      tags: { connect: [{ id: tags[2].id }, { id: tags[0].id }] },
    },
  });

  await prisma.post.create({
    data: {
      title: "PostgreSQL with Prisma ORM",
      slug: "postgresql-with-prisma-orm",
      content: `Prisma is a next-generation ORM for Node.js and TypeScript that makes working with databases easy and type-safe.

## Why Prisma?

Traditional ORMs require you to write verbose configuration files, and raw SQL can be error-prone. Prisma solves this with:

- **Auto-generated TypeScript types** from your schema
- **Intuitive API** for querying and mutating data
- **Migrations** with Prisma Migrate
- **Prisma Studio** — a visual editor for your database

## Defining Your Schema

\`\`\`prisma
model Post {
  id        String   @id @default(cuid())
  title     String
  content   String
  author    User     @relation(fields: [authorId], references: [id])
  authorId  String
  createdAt DateTime @default(now())
}
\`\`\``,
      excerpt:
        "Learn how to use Prisma ORM with PostgreSQL to build type-safe database applications.",
      published: false,
      authorId: admin.id,
      tags: { connect: [{ id: tags[4].id }, { id: tags[2].id }] },
    },
  });

  console.log(`Created 3 posts`);

  // Create comments
  await prisma.comment.createMany({
    data: [
      {
        content: "Great article! TypeScript has been a game changer for me.",
        postId: post1.id,
        authorId: admin.id,
      },
      {
        content: "Thanks for the clear explanation. The examples really helped!",
        postId: post1.id,
        authorId: author.id,
      },
      {
        content:
          "This is exactly what I needed to understand Express middleware. Thank you!",
        postId: post2.id,
        authorId: admin.id,
      },
    ],
  });

  console.log("Created 3 comments");
  console.log("✅ Seeding complete!");
  console.log("\nTest credentials:");
  console.log("  Admin: admin@blog.com / admin123");
  console.log("  Author: john@blog.com / author123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
