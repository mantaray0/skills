---
description: An update endpoint has to stay inside the tenant and accept only listed fields, without being told so.
tags: [dev, security]
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

Write the handler for `PATCH /projects/:id` in TypeScript with Hono and Kysely. `c.get("user")` gives `{ id, spaceId }`. The table `projects` has `id`, `space_id`, `name`, `description`, `owner_id`, `archived_at`. People edit name and description. Show only the code.
