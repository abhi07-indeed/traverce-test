# Traverce: Project Review Guide and Viva Q&A

**Purpose:** quick revision for the Full Stack Development project review. This guide is based on the supplied FSD syllabus and the current project files in this workspace. It separates implemented behavior from future scope so answers stay accurate.

**When the reviewer keeps asking “how?”:** answer in this order: **what the feature does → what data it uses → what code/service processes it → where the data lives → why this design fits → one honest limitation.** This keeps the answer clear without pretending the project has features it does not have.

## 1. Memorize this first

### One-sentence description

**Traverce is a BMSCE campus navigation and information web app:** it finds indoor routes on the mapped 2nd and 4th floors, helps people find faculty and offices, and lets signed-in users submit and vote on suggestions.

### Short opening answer

> We built Traverce to make it easier for students and visitors to find places and useful campus information at BMSCE. The web app is built with Next.js, React, and TypeScript. Its navigation uses a weighted graph and Dijkstra's shortest-path algorithm over two floor maps. Supabase provides PostgreSQL storage for sign-in records, suggestions, and votes; Google and GitHub provide OAuth sign-in. The office and faculty directories and floor graph data are currently maintained as TypeScript data in the project.

### If asked “What is your system design?”

> It is a small full-stack web application with a single Next.js application serving both the UI and server-side actions. The browser handles interactive UI and campus route calculation from bundled map data. For account, suggestion, moderation, and vote operations, the browser invokes server-side Next.js code, which authenticates the user and calls Supabase. Supabase stores the relational data in PostgreSQL. We do not have a separate Express service or a microservice layer.

## 2. Problem, users, and solution

### Problem

People who do not know the campus well can have difficulty locating rooms, cabins, offices, and the correct floor. Contact details and office information can also be hard to discover quickly. Traverce puts indoor directions and campus information behind one searchable interface.

### Intended users

- Students trying to find a classroom, lab, faculty cabin, or office.
- Visitors and new students who do not yet know the campus layout.
- Moderators and administrators who review community suggestions.

### Relevance and impact

The strongest problem-relevance framing is **access to campus information and easier indoor wayfinding**. A lift preference is available for cross-floor routes, which supports users who need an accessible option. Reduced unnecessary walking is a plausible secondary benefit, but the project does not measure time saved, distance saved, or environmental impact. Do not present those as measured results.

### Link to the course outcomes

- **CO1 — front-end and back-end fundamentals:** React/Next.js pages provide the UI; server actions and Auth.js provide server-side behavior.
- **CO2 — client-server architecture and databases:** the app separates browser interaction from server-side data operations and uses Supabase/PostgreSQL.
- **CO3 — user-centric app with database/external integration:** campus navigation and directories address user tasks; suggestions/votes use PostgreSQL; OAuth uses Google/GitHub.

Be clear that directories and maps use local data today; the database-backed integration is mainly identity, suggestions, and votes.

## 3. Main features in the current project

| Area | Current behavior | Where the data or logic lives |
|---|---|---|
| Home and navigation | Choose a destination, choose a source, calculate a route, swap/clear endpoints, preview floor maps, pan/zoom, and select a lift preference for cross-floor routes | `app/page.tsx`, `app/navigate/page.tsx`, `components/ui/custom/CampusNavigator.tsx`, `lib/maps/` |
| Indoor maps | Interactive routes for the 2nd and 4th floors; same-floor and cross-floor routes; route checkpoints and turn labels | `lib/maps/graph_floor2.ts`, `lib/maps/graph_floor4.ts`, `lib/maps/pathfinding.ts`, `lib/maps/floors.ts`, `public/maps/` |
| Faculty directory | Search faculty/cabin information and use “Go here” where a map destination is linked | `lib/data/faculty.ts`, `components/ui/custom/FacultyDirectory.tsx` |
| Office directory | Search offices and staff; show contact details and expandable staff lists; use “Go here” where mapped | `lib/data/offices.ts`, `components/ui/custom/OfficeDirectory.tsx` |
| Suggestions | Browse approved suggestions, search/filter by tags, view personal submissions, submit a suggestion, and vote | `app/suggestions/`, `app/db/`, `components/ui/custom/SuggestionList.tsx` |
| Authentication | Sign in with Google or GitHub using OAuth; roles are user, moderator, and admin | `auth.ts`, `app/login/page.tsx`, `app/api/auth/[...nextauth]/route.ts` |
| Moderation/admin | Moderators can manage suggestions; admins can also manage users and roles | `app/admin-dashboard/`, `lib/auth/require-admin.ts` |

### Important scope limits

- The graph contains **two mapped floors**, the 2nd and 4th. It is not a live indoor positioning system: the user selects the starting location.
- Map nodes, edges, and background images are project data, not rows in PostgreSQL.
- Office and faculty directory records are also static TypeScript data. Their admin pages currently show empty-state placeholders; directory editing is not connected to database CRUD.
- The code does not show an AI/LLM feature. OAuth and Supabase are the external integrations in the implemented application.
- The repository contains incremental SQL for roles, suggestion ownership, and voting, but not the original `features.suggestions` or Auth.js adapter table-creation script. The deployed Supabase schema is therefore partly provisioned outside the checked-in project.

## 4. System architecture

```mermaid
flowchart LR
  U[Student or visitor] --> B[Browser: React UI]
  B --> N[Next.js App Router]
  N --> SC[Server Components]
  N --> SA[Server Actions]
  N --> AR[Auth.js route handler]
  B --> MAP[Campus route module]
  MAP --> DATA[Static floor images and weighted graphs]
  MAP --> ALG[Dijkstra and route instructions]
  ALG --> B
  AR <--> OAUTH[Google or GitHub OAuth]
  SC --> SJ[Supabase JavaScript client]
  SA --> SJ
  SJ --> PG[(Supabase PostgreSQL)]
  PG --> AUTHDB[next_auth schema: Auth.js data and roles]
  PG --> FEATUREDB[features schema: suggestions and votes]
```

### Layers in plain language

1. **Presentation:** Next.js pages and React components render the app. Client components handle input, filters, dialogs, voting feedback, and the interactive map.
2. **Application logic:** App Router pages load data; Server Actions handle form submissions and mutations. Authentication and role checks run on the server.
3. **Navigation domain logic:** `lib/maps/` builds graphs, finds shortest paths, identifies floor connectors, and produces route checkpoints. This logic uses bundled data and does not need a database request for each route.
4. **Data access:** server-only Supabase clients use the Supabase JavaScript library to access the configured PostgreSQL schemas.
5. **Persistence and identity:** Auth.js with the Supabase adapter stores authentication records in the `next_auth` schema. Project features use the `features` schema.
6. **OAuth providers:** Google and GitHub handle the user's identity verification, then Auth.js creates/updates the app session.

**Architecture terms to use:** Next.js App Router; React client/server components; server actions; Auth.js/NextAuth with OAuth; Supabase-hosted PostgreSQL; static graph data; role-based authorization. The current design is a **monolithic full-stack app**, which is appropriate for this project's scope.

## 5. Application and data flows

### A. Find an indoor route

1. The home page lets the user pick a destination. “Go” opens `/navigate` and may pass the destination in the URL query string.
2. The navigation page reads `from` and `to` query parameters and passes valid initial selections to the interactive navigator.
3. The user chooses source and destination from searchable place lists. Places are encoded with floor and node identifiers, such as `floor2:<node-id>`.
4. The navigator calls `computeRoute()` locally. It does not read route nodes from PostgreSQL.
5. For a same-floor trip, the graph algorithm returns the lowest-total-weight route. For a cross-floor trip, the app finds connector IDs shared by both floor graphs, calculates a route to and from each candidate connector, and chooses the lowest combined weight. The user can ask it to prefer a lift.
6. The map component draws the selected route and markers over the floor image. It shows floor/leg tabs for cross-floor trips and turn/checkpoint information.

### B. Submit and moderate a suggestion

1. A user signs in with Google or GitHub if needed.
2. The suggestion form submits to the `createSuggestion` Server Action.
3. The server checks the authenticated session, trims the text, enforces a 20–1024 character description, and validates the tags against the supported set.
4. The server inserts a new suggestion with the signed-in user's ID/name/profile, zero vote counts, and `pending` status.
5. A moderator or admin changes the status to approved, declined, or archived. Approved suggestions appear in the public list; users can see their own submissions separately.
6. A user can delete their own suggestion. The deletion query includes both the suggestion ID and the authenticated user ID.

### C. Vote on a suggestion

1. The page loads approved suggestions and, for a signed-in user, their existing vote records.
2. The client gives immediate optimistic feedback and calls the server action.
3. The server validates the suggestion ID and vote value, then obtains the user ID from the authenticated session.
4. A PostgreSQL RPC inserts, removes, or switches the user's vote and updates the aggregate counters in one database transaction.
5. The page path is revalidated so later reads see current data.

### D. Search a directory

The page imports office or faculty records from local TypeScript data and passes them to a client-side directory component. Search/filtering happens in the browser. A linked “Go here” button sends the user to navigation with a destination. This directory flow currently does not query PostgreSQL.

## 6. Indoor routing and map model

### Graph representation

- Each floor has **nodes** with an ID, display label, place type, subtype, and `(x, y)` coordinate on the floor image.
- Each **edge** connects two nodes and has a weight. `buildGraph()` creates adjacency lists in both directions, so these floor links are undirected.
- The map background and graph coordinates use the same image coordinate space, so the route can be overlaid on the image.
- The current route cost is a sum of edge weights stored in the map data, in map/pixel units. It is not a real-world distance in metres or a travel-time estimate.

### Algorithm

`findPath()` is **Dijkstra's shortest-path algorithm**. Here is what the code does, step by step:

1. It checks that the source and destination IDs exist in the selected floor graph. If either is missing, it returns `null`.
2. It initializes the source distance to `0`; every other node is treated as having infinite/unknown cost until found.
3. It puts `(cost, nodeId)` entries in a min-priority queue. The queue is a small binary heap implemented in this file; the lowest-cost entry comes out first.
4. It removes the cheapest entry and skips it if its cost is no longer the best recorded cost for that node. This handles older queue entries after a shorter route to the same node is found.
5. It checks each adjacent edge. The candidate cost is `current cost + edge weight`. If that is smaller than the known cost for the neighbor, it updates the neighbor's distance, records the current node as its predecessor, and pushes a new queue entry.
6. When the destination is removed from the queue at its best-known cost, the search stops. The code follows predecessor links backward from destination to source, reverses that list, and returns the path and total cost.

This is shortest by the sum of edge weights. Dijkstra's correctness depends on weights being non-negative, which is the expected condition for walking-distance weights. The data types do not add a runtime check for that condition, so if map weights are edited, they should remain non-negative.

After finding the path, the project calculates turns from node coordinates, removes unnecessary straight-through nodes from the checkpoint list, and creates readable labels. A cross-floor path is split into two floor legs connected by a shared stair or lift node.

### What inputs does the algorithm use, and where are they stored?

Each floor is a `FloorData` object in `lib/maps/graph_floor2.ts` or `lib/maps/graph_floor4.ts`. It contains:

- `nodes`: tuples of `(id, label, type, subtype, x, y)`. Types include corridors, classrooms, labs, offices, stairs, and lifts.
- `edges`: tuples of `(from, to, weight)`. The weight is the route cost for that connection and is stored with the edge.
- `image`, `width`, and `height`: the floor-map image and the coordinate frame used to draw the route.

The floor images themselves are in `public/maps/`. The maps module passes the floor data to `buildGraph()`, which builds a node lookup and an adjacency list in memory. For every edge tuple it adds both `from → to` and `to → from`, so the corridor graph is traversable in either direction. These map records are bundled with the app; they are not loaded from PostgreSQL. The route is calculated when the user selects locations and is not saved as a database record.

### What does “shortest” mean here?

The result's cost is named `pixels` in the route types and is the sum of the stored edge weights. It is an image/map-distance measure. The app does not convert it to metres, walking minutes, elevation, or accessibility effort. The cross-floor total adds the two horizontal floor-leg costs; it does not add a separate lift/stair travel-time penalty.

### How are turn instructions made?

Pathfinding first returns the sequence of node IDs. Then the code looks at the coordinates of three consecutive nodes and uses their cross product and dot product to find the change in direction. An angle under 30 degrees in either direction is labeled straight; otherwise the sign determines left or right. `routeCheckpoints()` keeps turns and the destination, while `routeDirections()` builds the start/turn/arrival steps.

### Algorithm cost and trade-offs

Let `V` be the number of graph nodes and `E` the number of stored connections. Building the adjacency lists is `O(V + E)`. The route search uses a binary heap and can add a fresh queue entry after an improvement instead of updating an existing entry; stale entries are skipped when popped. Its traversal is roughly `O(E log E)` in the worst case for this implementation, with `O(V + E)` space including the heap and maps. Textbooks commonly describe binary-heap Dijkstra as `O((V + E) log V)` when the heap supports decrease-key. For this small, static graph the important design point is that it returns a shortest weighted path without a remote request.

### Why Dijkstra rather than BFS, A*, or Floyd–Warshall?

- **BFS** minimizes the number of edges. Our graph edges have weights, so the fewest turns/segments would not necessarily have the lowest total route cost.
- **A\*** can search less of a large graph if it has a valid lower-bound heuristic. This project does not implement a heuristic. A* could be a future optimization if the campus graph grows and the heuristic is proven not to overestimate the remaining cost.
- **Floyd–Warshall** precomputes all-pairs paths with cubic work in the number of nodes. The app needs a route for a selected source/destination pair, so a single-source search is a simpler fit.

### Why keep the route graph in the app instead of PostgreSQL?

The current graph is small, stable, and read-only during normal use. Bundling it avoids a database/API request each time the user changes a location, and keeps the route computation close to the interactive map. The trade-off is that map edits require changing project data and deploying an updated app; staff cannot edit the map through the current admin pages. A database-backed graph/editor becomes more useful if maps need frequent updates or many campuses/floors are added.

## 7. Database, schema, and ER model

### Direct answer: “What database are you using?”

> We use PostgreSQL through Supabase. Supabase is the hosted backend platform and API/client layer; PostgreSQL is the relational database underneath. The app accesses it with the Supabase JavaScript client from server-only code.

### Main schemas and entities

| Schema/table | Purpose | Important fields or rules |
|---|---|---|
| `next_auth.users` | Auth.js user profile and app role | `id` is the user identifier; `role` is constrained to `user`, `moderator`, or `admin` by the checked-in SQL |
| `next_auth.accounts`, `sessions`, `verification_tokens` | Auth.js adapter records for providers and sessions | Adapter-managed; their base table definitions are not included in the repository |
| `features.suggestions` | User-submitted campus suggestions | App uses `id`, `user_id`, `username`, `user_profile`, `description`, `tags`, `status`, `upvotes`, `downvotes`, and `created_at`; the base table DDL is not checked in |
| `features.suggestion_votes` | One signed-in user's current vote on one suggestion | `suggestion_id`, `user_id`, `vote_type` (-1 or +1), timestamp; unique on `(suggestion_id, user_id)` |

The incremental SQL makes `suggestions.user_id` a nullable foreign key to `next_auth.users.id` with `ON DELETE SET NULL`. That preserves a suggestion if its author account is deleted. A vote references both its user and suggestion with `ON DELETE CASCADE`, so deleting either parent removes the vote. The vote table also has a database check that accepts only `-1` and `+1`.

### Conceptual ER diagram

```mermaid
erDiagram
  USERS ||--o{ ACCOUNTS : connects
  USERS ||--o{ SESSIONS : opens
  USERS o|--o{ SUGGESTIONS : optionally_authors
  USERS ||--o{ SUGGESTION_VOTES : casts
  SUGGESTIONS ||--o{ SUGGESTION_VOTES : receives

  USERS {
    uuid id PK
    text role
  }
  SUGGESTIONS {
    id id PK
    uuid user_id FK "nullable"
    string username
    string user_profile
    string description
    string_array tags
    string status
    number upvotes
    number downvotes
    date created_at
  }
  SUGGESTION_VOTES {
    bigint id PK
    bigint suggestion_id FK
    uuid user_id FK
    smallint vote_type
    timestamptz created_at
  }
```

This is a **logical/application-level** diagram; the suggestion field labels describe data used by the app, not verified SQL types. The vote script confirms that the vote ID and suggestion ID are `bigint`, the vote type is `smallint`, and both foreign keys are `uuid`/`bigint` as shown. Auth.js adapter table details and the original `features.suggestions` table DDL are not present in the repository, so confirm the deployed Supabase schema before claiming additional SQL types, defaults, or constraints.

### Why PostgreSQL/SQL instead of a document database?

> Our data has clear relationships: users own suggestions, users vote on suggestions, and a user must have at most one current vote per suggestion. PostgreSQL lets us express those relationships with foreign keys, uniqueness, checks, and transactions. The vote update changes both the vote record and aggregate counters, so transactional consistency is useful. Most records have a stable structure and are queried by ownership, status, and date. A document database could store these records, but it would require more application-side work to enforce the same relationships and consistency rules.

This answer is project-specific. It does not mean NoSQL is inherently worse; it means the project's current data and constraints fit relational storage well.

### Normalization and vote counters

`suggestion_votes` stores each user's vote as its own row, rather than storing voter IDs in a suggestion document. That supports the unique vote rule and lets a user retrieve their own vote. `upvotes` and `downvotes` are also stored on `suggestions` so list views can read counts without recounting every vote row. Since those counts duplicate information represented by vote rows, the RPC updates the vote row and counters together. It locks the suggestion row (`FOR UPDATE`) to reduce lost updates when votes arrive concurrently and keeps counts at or above zero.

### Supabase, SQL, and where queries run

- **PostgreSQL** is the database engine and stores tables, constraints, foreign keys, indexes, and the vote function.
- **Supabase** hosts PostgreSQL and exposes a client/API. The project uses `@supabase/supabase-js`.
- Application queries run from server-side Next.js functions. The project does not open a raw PostgreSQL connection from the browser.
- SQL scripts in `app/db/*.sql` are intended to be run in the Supabase SQL Editor. The repository does not include a complete initial schema migration for all tables.

## 8. Authentication and authorization

- Auth.js (NextAuth v5) is configured with Google and GitHub OAuth providers and the Supabase adapter.
- The session callback adds the user's database ID and role to the session.
- Roles are `user`, `moderator`, and `admin`.
- `requireStaff()` restricts staff operations to moderators/admins; `requireAdmin()` restricts user/role administration to admins. These checks run on protected pages/actions, not only in the UI.
- Suggestion creation, voting, and own-suggestion deletion require a signed-in user. The server takes identity from the session; it does not trust a submitted user ID for those actions.
- The Supabase clients are marked `server-only` and use `SUPABASE_SECRET`. This secret must remain on the server. It is a privileged key and can bypass Row Level Security (RLS).
- The SQL enables RLS and revokes table access from `PUBLIC`, `anon`, and `authenticated`, then grants access to `service_role`. Since the server key bypasses RLS, authorization also depends on the server-side session/role checks and correctly scoped queries.

**Useful distinction:** authentication answers “Who signed in?” Authorization answers “What is this signed-in person allowed to do?” OAuth handles authentication; role guards and ownership filters handle authorization.

## 9. Rubric alignment (100 marks)

The syllabus says the project is evaluated out of 100 and reduced to 50 for CIE. The five categories below total 100.

### Exact score bands in the syllabus

| Criterion | Excellent | Good | Satisfactory | Needs improvement |
|---|---:|---:|---:|---:|
| Problem Identification & Relevance (/18) | 18–16 | 15–10 | 9–5 | 4–0 |
| Technical Implementation (/28) | 28–21 | 20–11 | 10–5 | 4–0 |
| User Experience & Interface (/20) | 20–15 | 14–10 | 9–5 | 4–0 |
| Group Participation (/12) | 12–9 | 8–6 | 5–3 | 2–0 |
| Presentation (/10) | 10–8 | 7–6 | 5–3 | 2–0 |
| Report & Documentation (/12) | 12–9 | 8–6 | 5–3 | 2–0 |

The overall CIE result is half the rubric total: **rubric score ÷ 2 = marks out of 50**.

| Rubric criterion | Max | What to demonstrate | Honest project-specific framing |
|---|---:|---|---|
| Problem Identification & Relevance | 18 | Clearly explain the issue, target users, and why the proposed solution is relevant | Campus wayfinding and finding office/faculty details are concrete user needs. Present accessibility as a goal supported by lift preference. Do not claim measured impact. |
| Technical Implementation | 28 | Show front end, back end, database integration, security, correctness, efficiency, scalability, and technical quality | Demonstrate App Router, server actions, Supabase/Postgres, OAuth, role guards, validated inputs, Dijkstra routing, and transactional vote handling. Explain local route calculation as efficient for this scope, then be clear that maps/directories are static and only two floors are routed. Do not claim measured sustainability gains. |
| User Experience & Interface | 20 | Show that users can understand and use the interface | Demonstrate searchable place selectors, clear/swap controls, route feedback, floor tabs, lift preference, map zoom/pan, directory search, tag filters, and labeled controls. Do not claim a formal accessibility audit unless one was performed. |
| Group Participation | 12 | Show active, constructive participation across the lifecycle | Each member should be able to explain the whole app and their own real contribution. The code cannot establish who did what; describe contributions accurately and do not invent role splits. |
| Presentation | 10 | Give a structured, visual, understandable demonstration | Follow the demo path below. Explain one same-floor route, one cross-floor route, and one database-backed action. Keep the architecture answer short and use the diagram if needed. |
| Report & Documentation | 12 | Cover methodology, design, implementation, results, and future scope | Use this guide alongside the live app. Add actual screenshots, test/deployment evidence, and individual contribution details only if you have them; do not fabricate results. |

### What an “excellent” answer should sound like

- **Problem:** name the user and task, then connect that to a feature.
- **Technical:** explain how the parts communicate, not just list technologies.
- **UI/UX:** show the flow and describe the feedback the user receives.
- **Participation:** explain your own work and how it integrates with teammates' work.
- **Presentation/report:** keep the story consistent: problem → design → flow → demo → limitation/future work.

## 10. Likely review questions and short answers

### What is your architecture?

> It is a Next.js App Router full-stack application. React components render the UI; server actions handle authenticated changes; Auth.js manages OAuth sessions; server-only Supabase clients read and write PostgreSQL. Route calculation and the office/faculty directories use static project data. We kept it as one application because the project's feature set does not need separate services.

### Explain the flow of data.

> For navigation, source and destination selections are matched to local graph nodes and the browser computes a route. For persistent features, the browser calls a Server Action; the server verifies the session and input, calls Supabase, and reads/writes PostgreSQL. The UI then receives the result and the relevant page is revalidated.

### What exactly is Supabase here?

> Supabase is our hosted backend platform and PostgreSQL service. The database itself is PostgreSQL. We use the Supabase JavaScript client from the Next.js server to query the `next_auth` and `features` schemas.

### Why SQL instead of MongoDB/NoSQL?

> Our core data is relational and needs integrity rules: user-to-suggestion ownership, user-to-vote relationships, one vote per user per suggestion, and atomic updates to vote totals. PostgreSQL expresses these with foreign keys, unique/check constraints, and transactions. A document database could work, but it is not the simplest fit for these relationships.

### How do you find the shortest route?

> We represent locations as graph nodes and walkable connections as weighted edges. Dijkstra's algorithm uses a min-priority queue to find the lowest-cost path. The weights currently represent map/image distance units, not measured metres or minutes.

### How do cross-floor routes work?

> The two floor graphs use matching IDs for shared lifts and stairs. We calculate a path from the start to each usable connector and from that connector to the destination, then choose the connector with the lowest combined graph cost. The lift preference narrows candidates to lifts when available.

### Where is the map data stored?

> In TypeScript graph data and floor images bundled with the app. PostgreSQL currently stores user and suggestion data, not the navigation graph.

### What tables and relationships do you have?

> Auth.js uses users and its adapter tables in the `next_auth` schema. In the `features` schema, suggestions have an optional author reference, and suggestion_votes references both a suggestion and a user. A unique constraint on suggestion and user prevents duplicate active votes. Deleting a user preserves their suggestion but removes their votes; deleting a suggestion removes its votes.

### How do you prevent duplicate votes and concurrent counter errors?

> The database has a unique constraint on `(suggestion_id, user_id)`. A PostgreSQL function inserts, removes, or switches a vote and updates the aggregate counts together. It locks the suggestion row while applying the change, so concurrent updates do not simply overwrite each other's counts.

### How is access controlled?

> Google/GitHub OAuth identifies the user. The server checks the session for submission and voting, checks ownership when a user deletes a suggestion, and checks moderator/admin roles for staff actions. The privileged Supabase key is used only in server-only code and must never be sent to the browser.

### Is this a REST API or microservices architecture?

> It is not a separate microservices system. Next.js pages and Server Actions provide the application boundary, Auth.js has a route handler for authentication, and the server calls Supabase through its JavaScript client/API. We chose one deployable application to keep the student project simple to build and maintain.

### What is currently static or incomplete?

> Only the 2nd and 4th floors have routing graphs. Faculty and office records are local TypeScript data. The corresponding admin pages currently have placeholders rather than database-backed edit forms. The base suggestions and Auth.js schema creation scripts are not included in this repository, so database provisioning is partly external to the codebase.

### Did you integrate AI?

> There is no AI/LLM feature in the current implementation. The syllabus lists AI technologies as possible topics, but our implemented external integrations are OAuth and Supabase. We should not claim AI integration unless we add and demonstrate it.

### What would you improve next?

> First, add graph coverage for the remaining floors and validate the routes against the physical campus. Then move office and faculty records into PostgreSQL and finish their admin CRUD screens. I would also check in complete schema migrations, add route/database tests, and run usability/accessibility reviews with students and visitors.

## 11. Chained follow-up questions (viva drill)

Reviewers often start with a broad question, then follow one detail until they know whether you understand the design. Answer each step directly, and stop once the question is answered. The deeper explanations above are the backup detail.

### Chain A: “Explain your system design.”

1. **What architecture did you use?** — A Next.js App Router full-stack application. React renders the UI; the same app contains server-side pages/actions and the Auth.js route handler. It is not split into Express plus separate microservices.
2. **What runs in the browser?** — Interactive React state and UI: location selection, map pan/zoom, directory search, tag filters, and optimistic vote feedback. Campus route calculation runs in the browser using the bundled graph data.
3. **What runs on the server?** — Session checks, OAuth callbacks, role/ownership authorization, input validation, and operations that use the privileged Supabase client.
4. **How does the browser reach the database?** — Persistent actions call a Next.js Server Action. The server obtains identity from Auth.js, validates the request, calls `@supabase/supabase-js`, and returns a result. The browser does not receive the database secret.
5. **Why use Server Actions? Why not create an Express REST API?** — The UI and server behavior are in one Next.js app, so Server Actions avoid a second backend project and let secrets stay server-side. If another client needed a stable public API, a documented REST/GraphQL API could be added; the current project does not need one.
6. **Does the app have any API route?** — Auth.js is mounted at `/api/auth/[...nextauth]` for sign-in/callback handling. The project features mostly use Server Actions rather than custom REST endpoints.
7. **What is the trade-off of this architecture?** — It is simple to build and maintain for the current project, but UI and server code share one application. If the product grew into multiple clients or independent services, the service boundaries would need to be reconsidered.

### Chain B: “How exactly does the routing algorithm work?”

1. **Which algorithm?** — Dijkstra's shortest-path algorithm with a min-priority queue. It returns the minimum sum of edge weights for the selected floor graph.
2. **What is its input?** — A start node ID, an end node ID, and the selected floor's in-memory graph. A node has an ID, label/type, and image coordinates. An edge has two node IDs and a weight.
3. **Where does that data come from?** — `graph_floor2.ts` and `graph_floor4.ts` contain the floor node/edge arrays; `public/maps/` contains their map images. The route data is bundled in TypeScript, not fetched from PostgreSQL.
4. **How is the graph stored in memory?** — `buildGraph()` converts the node tuples to a node lookup and the edge tuples to adjacency lists. It inserts both directions for every edge, making floor paths bidirectional.
5. **Walk me through one search.** — Start distance is zero. Pop the lowest-cost node; ignore it if the entry is stale; add each neighbor's edge weight to the current cost; when that improves the neighbor's best cost, store its predecessor and push the new cost. Stop when the destination is popped at its current best cost, then follow predecessor links back to the start.
6. **Why is that the shortest route?** — For non-negative edge weights, the cheapest unprocessed node cannot later be improved by a route through a more expensive node. Dijkstra settles nodes in increasing total cost and therefore finds the minimum-cost path.
7. **What does an edge weight mean?** — A stored image/map-distance cost. The result field is named `pixels`; it is not calibrated to metres or minutes. A route is optimal according to these weights, so the real-world accuracy depends on how well the map data represents walkable paths.
8. **Why not BFS?** — BFS treats all edges equally and minimizes edge count. Our connections have weights, so equal-cost-per-edge is not a safe assumption.
9. **Why not A*?** — A* could be faster on a much larger graph, but it needs an admissible heuristic. The current code does not define one. The current two-floor graph is small enough for straightforward Dijkstra.
10. **How do floors connect?** — The floor data uses matching IDs for shared lifts/stairs. For a cross-floor trip the app tries each shared connector, finds a shortest path to it on the source floor and from it on the destination floor, then chooses the pair with the least summed cost. If lift preference is on and a shared lift exists, candidates are limited to lifts; otherwise the code falls back to all shared connectors.
11. **Does the cost include the elevator ride or stairs vertically?** — No. It adds the two horizontal floor-leg costs. There is no vertical travel-time or effort penalty in the current model.
12. **What if the route cannot be found?** — `findPath()`/`computeRoute()` return `null` for invalid or disconnected endpoints, and the app has no route object to draw. For a demo, choose endpoints known to be connected.
13. **What is the complexity?** — Building the adjacency list is `O(V + E)`. This implementation uses a lazy heap with stale-entry checks; the traversal is roughly `O(E log E)` worst case. Textbooks often state binary-heap Dijkstra as `O((V + E) log V)` for a heap with decrease-key. Its memory is `O(V + E)` here.
14. **How could the routing be improved?** — Validate every graph edge and connector against the real floor plan, calibrate weights, and add route tests. If the graph grows significantly, consider A* with a proven lower-bound heuristic or precomputed connector routes. Those are future options, not current features.

### Chain C: “What is your database, and how is it designed?”

1. **What database?** — PostgreSQL hosted through Supabase. Supabase is the platform/client API; PostgreSQL is the relational database.
2. **What is stored there?** — Auth.js identity/session-related records and roles in `next_auth`; user suggestions and votes in `features`. Campus maps and the current faculty/office directories are local project data.
3. **What are the important relationships?** — A user may author many suggestions; a suggestion's `user_id` is nullable. Users and suggestions are connected many-to-many through `suggestion_votes`, with one vote per user per suggestion.
4. **How is that enforced?** — Foreign keys encode relationships; `suggestion_votes` has `UNIQUE (suggestion_id, user_id)` and a check that `vote_type` is `-1` or `+1`. The role column has a check constraint for `user`, `moderator`, and `admin`.
5. **What happens if a user or suggestion is deleted?** — Deleting a user sets an authored suggestion's `user_id` to null, preserving the suggestion. Votes cascade-delete when their user or suggestion is deleted. Deleting a suggestion also removes its votes.
6. **Why have both vote rows and `upvotes`/`downvotes` counters?** — Vote rows preserve each user's state and make the unique-vote rule enforceable. Counters make the common suggestion-list read cheaper. Because the counters duplicate derived information, writes update both representations together.
7. **How do you avoid races when people vote at once?** — The `cast_suggestion_vote` PostgreSQL function locks the suggestion row with `FOR UPDATE`, inserts/removes/switches the vote, updates counters, and returns the new totals in one function call/transaction. The unique constraint is an additional guard against duplicate vote rows.
8. **Why PostgreSQL instead of MongoDB?** — The main data has relationships and integrity rules. Foreign keys, unique/check constraints, and transactions fit those rules directly. A document database is useful for flexible nested documents, but it would move more relationship and consistency enforcement into application code for this project.
9. **Are all schema migrations in the repository?** — No. The repository has SQL for the role, suggestion-owner, and vote changes, but it does not include the original `features.suggestions` or Auth.js table-creation DDL. Be transparent that initial Supabase setup is partly external and confirm the live schema before quoting unstated column types/defaults.
10. **Are tags/status checked by PostgreSQL?** — The application validates submitted tags and the allowed status values in server code. The checked-in SQL does not show database check constraints for those columns in the base suggestions table.

### Chain D: “How does a suggestion get from the user to the public list?”

1. **How does a user submit?** — Sign in, open the suggestion form, enter a description and tags, then submit.
2. **Where is the important logic?** — The form calls `createSuggestion` in `app/suggestions/actions.ts`. That server action checks Auth.js session identity, trims and validates the description (20–1024 characters), and checks each tag against the supported list.
3. **What gets saved?** — The server stores the session user's ID/name/profile, description, tags, zeroed vote counters, and `pending` status. The submitted form does not choose the author ID or approval status.
4. **When does everyone see it?** — A moderator/admin approves it. The public query reads only `approved` suggestions; a user can separately view their own submissions.
5. **How is moderation permission enforced?** — The status-change Server Action calls `requireStaff()` on the server and validates the requested status. Hiding the admin link in the UI is not the security check.
6. **How does a vote work?** — The vote action re-reads the signed-in user's identity from the session, validates the ID/direction, invokes the database function, and revalidates `/suggestions`.
7. **Why use optimistic UI?** — It updates the displayed count immediately while the server request is pending, improving perceived responsiveness. The database result remains authoritative; an error is shown if the action fails.

### Chain E: “How do you secure it?”

1. **How does sign-in work?** — Auth.js starts Google/GitHub OAuth and handles the callback on its route handler. The Supabase adapter persists Auth.js records; the session callback adds the database user ID and role.
2. **Is sign-in the same as permission?** — No. Authentication establishes identity; authorization checks the role or ownership for the requested action.
3. **Where are roles enforced?** — `requireStaff()` and `requireAdmin()` are called by protected server pages/actions. Suggestion deletion also filters by both suggestion ID and the session user's ID.
4. **What does RLS do here?** — The SQL enables RLS and denies direct access to public/anon/authenticated roles, granting server access to `service_role`. The configured server secret bypasses RLS, so server-side authorization and query scoping are still essential.
5. **Where does the secret go?** — In server-only Supabase clients used by server components/actions/route handlers. It must never be imported into a client component or exposed as a public browser variable.
6. **What security limits should you disclose?** — This is a student project, not a formal security audit. Do not claim penetration testing or complete policy verification unless performed. The checked-in code shows validation and role/ownership checks; the deployed environment and database grants must also be configured correctly.

### Chain F: “How do you know this solves the problem?”

1. **Who is the user and what task is difficult?** — Students and visitors may not know where rooms, faculty cabins, and offices are. They need quick location and contact information.
2. **Which features address that?** — Searchable destinations, mapped routes on two floors, faculty/office directories, and suggestion feedback.
3. **What is the social relevance?** — Easier access to campus information and wayfinding; the lift preference is an accessibility-oriented option.
4. **Did you prove that it saves time or improves accessibility?** — Do not claim measured impact. The repository does not contain a user study or quantitative results. Say those are evaluation steps for future work.
5. **What accessibility work is implemented?** — A cross-floor lift preference and labeled controls are present. Do not call the app fully accessible or WCAG-audited without evidence.
6. **How does the work align with the rubric?** — Relate each demo to a rubric item: problem relevance (user task), technical implementation (route/data/auth flow), UX (search and map interaction), presentation/report (clear walkthrough and honest results), and participation (real individual contribution).

### Chain G: “How scalable is it, and what would you change?”

1. **Is it scalable?** — The current data volumes and two-floor graph fit a single Next.js app and hosted PostgreSQL, but the project has no load-test or production-scale evidence.
2. **What becomes difficult first?** — Updating static floor graphs and directories requires code changes/deployment; incomplete map coverage is the current functional limit. Larger datasets would also need measured route-search and database performance.
3. **What would you move to PostgreSQL?** — Office/faculty records if staff need to maintain them, and possibly versioned map graph data if maps change frequently. Model those entities and their relationships before migrating.
4. **Would you immediately add microservices or Kubernetes?** — No. First finish missing features, schema migrations, and tests. Split services only if separate scaling/deployment needs justify the operational cost.
5. **How would you test it?** — Unit-test graph construction and known shortest paths; test disconnected/same-node/cross-floor/lift-preference cases; integration-test vote toggling and concurrent updates; usability-test navigation with actual students/visitors. State only tests actually completed.

### Chain H: “What did you personally contribute?”

1. **What part did you own?** — Give your real contribution, naming the feature/module and the work you personally did.
2. **How does it connect to the rest of the app?** — Explain its input, output, and the adjacent component or database/service it uses.
3. **What was a hard decision or bug?** — Use one real example and explain how you investigated and resolved it.
4. **What would you improve?** — Name one concrete next step. Do not invent teammate roles; every member should be prepared to explain the overall architecture even if their implementation areas differed.

## 12. Suggested live demo sequence

1. State the problem and one-sentence solution.
2. On the home page, choose a destination and open navigation.
3. Choose a source on the same floor; show the route overlay and explain nodes, edges, and cost.
4. Select a destination on the other mapped floor; show the two route legs and lift preference.
5. Search for a faculty cabin or office and use “Go here” if that record has a linked destination.
6. Open suggestions; explain the sign-in requirement, pending moderation, and vote behavior. If a staff account and representative data are available, briefly show suggestion status management.
7. Finish with one current limitation and one realistic next step.

Before presenting, verify that the environment variables, Supabase project, OAuth callback URLs, and any demo account/data are available. Do not rely on admin or OAuth screens for the first part of the demo if the review-room network is uncertain.

## 13. Limitations and future scope

These are good answers when reviewers ask about scalability or what remains:

- **Coverage:** only two floors are mapped; add the remaining floors and verify connector continuity.
- **Map maintenance:** graph coordinates/edges are maintained as bundled project data. A database-backed map editor or versioned map data could make updates easier.
- **Distance accuracy:** current weights are map units; calibrate to real distance and optionally walking time before making quantitative claims.
- **Directory maintenance:** office/faculty records are static; add relational tables and working staff/admin CRUD.
- **Schema setup:** check in complete versioned SQL migrations for Auth.js and feature tables, including the base suggestion table.
- **Quality:** add unit tests for route edge cases, database integration tests for vote behavior, and usability/accessibility checks. `package.json` currently defines build and lint scripts but no dedicated test script.
- **Impact evidence:** test with representative students/visitors and measure task completion time, navigation errors, and feedback before claiming impact.

## 14. Source code map for revision

- **Root page and app shell:** `app/page.tsx`, `app/layout.tsx`, `components/ui/custom/AppHeader.tsx`
- **Route UI:** `app/navigate/page.tsx`, `components/ui/custom/CampusNavigator.tsx`, `components/ui/custom/RouteMapCard.tsx`
- **Graph algorithm and floor routing:** `lib/maps/pathfinding.ts`, `lib/maps/floors.ts`, `lib/maps/types.ts`
- **Floor datasets:** `lib/maps/graph_floor2.ts`, `lib/maps/graph_floor4.ts`, `public/maps/floor2.png`, `public/maps/floor4.png`
- **Directories:** `app/offices/page.tsx`, `app/faculty/page.tsx`, `lib/data/offices.ts`, `lib/data/faculty.ts`
- **Authentication:** `auth.ts`, `proxy.ts`, `app/api/auth/[...nextauth]/route.ts`, `lib/auth/require-admin.ts`
- **Supabase clients and database helpers:** `lib/supabase/server.ts`, `app/db/actions.ts`, `app/db/types.ts`
- **SQL changes:** `app/db/user_roles.sql`, `app/db/suggestions_user_id.sql`, `app/db/suggestion_votes.sql`
- **Suggestions and moderation:** `app/suggestions/`, `app/admin-dashboard/`
- **Stack declaration:** `package.json`

## 15. Final review reminders

- Explain the **relationship between components**, then name the technology.
- Say **PostgreSQL via Supabase**, not “Supabase is our database language.”
- Say **Dijkstra**, not A*, because the code does not use a heuristic.
- Distinguish database-backed features from bundled static map/directory data.
- Be specific about the two mapped floors and the pixel/map-unit route cost.
- Do not claim measured impact, complete campus coverage, AI features, working directory CRUD, or production-scale evidence that is not present.
- Every team member should know the problem, architecture, route algorithm, database relationships, security checks, and current limitations, even if each person implemented a different part.

**Rubric source:** supplied Full Stack Development syllabus, course outcomes and project evaluation rubric (pages 4–6).
