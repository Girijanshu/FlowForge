# Relay

A real-time team messaging app inspired by Slack, built with Next.js 14 and Convex. Workspaces, channels, direct messages, threaded replies, emoji reactions, and image uploads — all synced live across clients with no polling or manual refresh.

> Built as a learning project to get hands-on with Convex's real-time database/backend model, Next.js App Router, and Convex Auth.

## Overview

Relay a **workspace** contains **members**, who communicate in **channels** (group, topic-based) or **direct messages** (1:1). Any message can be replied to in a **thread**, and any message can carry **emoji reactions**. Members join a workspace either by being invited directly or via a shareable join code, and each member holds an `admin` or `member` role that gates workspace-management actions (renaming/deleting the workspace, removing members, regenerating the join code, etc.).

Unlike a typical REST/GraphQL app, there's no separate API layer — the Next.js frontend talks directly to Convex functions (queries and mutations) defined in `convex/`, and Convex pushes updates to every subscribed client automatically. That's what makes new messages, reactions, and membership changes show up instantly for everyone in a channel without any manual refetching.

## Features

- **Workspaces**
  - Create a workspace (creator becomes `admin`)
  - Join via invite code, or generate a new join code to invalidate the old one
  - Rename or delete a workspace (admin only)
- **Channels**
  - Create, rename, and delete channels within a workspace
  - Channel list scoped per workspace, kept in sync in real time
- **Direct messages**
  - 1:1 conversations between any two workspace members
  - Conversations are created lazily the first time two members message each other
- **Messages**
  - Rich text via Quill (bold, italics, lists, etc. — stored as Quill Delta JSON)
  - Edit and delete your own messages
  - Optional image attachment per message
  - Cursor-based pagination for scrolling through message history
- **Threads**
  - Reply to any message in a dedicated thread panel
  - Parent message shows a live reply count, last-reply preview, and last-reply timestamp
- **Reactions**
  - Add/remove emoji reactions on any message
  - Reaction counts and who-reacted-with-what update live
- **Authentication**
  - Email/password, GitHub OAuth, and Google OAuth, all via Convex Auth
  - Route protection via Next.js middleware — unauthenticated users are redirected to `/auth`
- **Member management**
  - View member profiles
  - Admins can update member roles or remove members from a workspace

## Tech Stack

| Layer | Tech |
|---|---|
| Framework | [Next.js 14](https://nextjs.org/) (App Router) |
| Backend / Database | [Convex](https://www.convex.dev/) — schema, queries, mutations, and file storage all in one |
| Auth | [Convex Auth](https://labs.convex.dev/auth) |
| Styling | Tailwind CSS + [shadcn/ui](https://ui.shadcn.com/) (Radix primitives) |
| Client state | Jotai (UI state like open modals/panels), [nuqs](https://nuqs.47ng.com/) (state synced to the URL, e.g. active thread) |
| Rich text editor | Quill |
| Emoji picker | emoji-mart / emoji-picker-react |
| Panel layout | react-resizable-panels |

## Data Model

Defined in `convex/schema.ts`:

```
workspaces  → id, name, ownerId, joinCode
members     → userId, workspaceId, role (admin | member)
channels    → name, workspaceId
conversations → workspaceId, memberOneId, memberTwoId   (1:1 DMs)
messages    → body, image?, memberId, workspaceId,
              channelId? | conversationId?, parentMessageId? (for threads)
reactions   → workspaceId, messageId, memberId, value (emoji)
```

A `member` (not the raw `user`) is the unit that owns messages, reactions, and workspace roles — this keeps a user's identity workspace-scoped, the same way Slack profiles/roles are per-workspace rather than global.

## Getting Started

### Prerequisites

- Node.js 18+
- A free [Convex](https://www.convex.dev/) account

### 1. Install dependencies

```bash
npm install
```

### 2. Set up Convex

```bash
npx convex dev
```

This will prompt you to log in / create a Convex project and will generate a `.env.local` file with `NEXT_PUBLIC_CONVEX_URL`. Leave this command running in a terminal — it pushes your `convex/` functions and schema live as you edit them.

### 3. (Optional) Configure OAuth providers

Email/password auth works out of the box. To enable GitHub and Google sign-in, set the following in your Convex dashboard (Settings → Environment Variables), or via CLI:

```bash
npx convex env set AUTH_GITHUB_ID your_github_client_id
npx convex env set AUTH_GITHUB_SECRET your_github_client_secret
npx convex env set AUTH_GOOGLE_ID your_google_client_id
npx convex env set AUTH_GOOGLE_SECRET your_google_client_secret
```

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
convex/            # Backend: schema, queries, mutations (workspaces, channels, messages, etc.)
src/app/            # Next.js App Router pages (auth, workspace, channel, member DMs)
src/components/     # Shared UI components (shadcn/ui primitives, providers)
src/features/       # Feature-scoped hooks & components (workspaces, channels, messages, members, reactions, upload)
src/hooks/          # Generic reusable hooks
```

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |

## Notes

- All backend logic lives in `convex/` as Convex queries/mutations — there's no separate REST/GraphQL API layer.
- Data model: `workspaces → members → channels/conversations → messages → reactions`, defined in `convex/schema.ts`.