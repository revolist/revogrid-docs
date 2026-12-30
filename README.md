# RevoGrid Documentation

Welcome to the RevoGrid documentation repository. This project uses VitePress to generate a static site for the RevoGrid documentation.

## Table of Contents

- [Introduction](#introduction)
- [Setup](#setup)
- [AI Agent Skills](#ai-agent-skills)
- [Project Structure](#project-structure)
- [Filling the Documentation](#filling-the-documentation)
- [Contributing](#contributing)
- [License](#license)

## Introduction

RevoGrid is a powerful data grid component for web applications. This repository contains the source files for the RevoGrid documentation site.

## Setup

To set up the project locally:

1. **Clone the repository:**
   ```sh
   git clone https://github.com/revolist/revogrid-docs.git
   cd revogrid-docs
   ```

2. **Install dependencies:**
   ```sh
   npm install
   ```

3. **Run the local development server:**
   ```sh
   npm run dev
   ```

4. **Build the static site:**
   ```sh
   npm run build
   ```

To use an external backend for the AI Agent demo, set the public interpretation
endpoint in `.env` or in the environment that builds the docs.

```dotenv
VITE_AI_AGENT_ENDPOINT=https://ai-demo.example.com/api/ai-view/interpret
```

The browser calls this endpoint directly, so its host must allow the docs origin
through CORS. Use the public demo proxy URL when the backend requires a service
token. Keep the token on the server. With the variable unset, the demo uses
`/api/ai-view/interpret` on the docs origin. Restart the dev server or rebuild
the static site after changing the URL.

## AI Agent Skills

Install [RevoGrid skills](https://github.com/revolist/skills) for shared grid workflows and focused Pivot, Gantt, Scheduler, Spreadsheet, Kanban and Financial Reporting (preview) tasks. Run the combined setup with Node.js 22.20 or newer.

```sh
npx --yes --package=github:revolist/skills revogrid-setup
```

Try asking the agent to find the file that supplies rows to your grid. See the [Agent Skills guide](guide/ai-agents/index.md) for client setup and example prompts. Framework starters share [one installation snippet](guide/parts/_agent-skills.md). Keep each starter’s prompt specific to its framework.

See the [AI agent benchmark and reproducible evidence](blog/revogrid-ai-agent-benchmark.md) for the published Core evaluation.

Run `node scripts/generate-llms.mjs` to refresh both text exports under `.vitepress/dist/` after changing guides or sidebar links.

### Blog contributors

For work on this site, start with [technical writing](.agents/skills/revogrid-technical-writing/SKILL.md) or [article review](.agents/skills/revogrid-article-review/SKILL.md). The [editorial playbook](tests/editorial/README.md) covers all seven repository skills, examples and the benchmark. These are contributor tools. No change to application setup is required.

## Project Structure

- `guide`, `demo`: Contains the markdown files for the documentation.
- `.vitepress`: Configuration for VitePress.
- `public`: Static assets.



## Filling the Documentation

### Creating a New Page

1. **Add a new markdown file in the `docs` directory:**
   ```sh
   guide/new-page.md
   ```

2. **Write the content using Markdown:**
   ```markdown
   # New Page Title

   This is the content of the new page.
   ```

3. **Update the sidebar navigation:**
   Edit `.vitepress/configs/sidebar/en.ts`:
   ```js
   export const sidebarEn: DefaultTheme.Sidebar = {
    '/guide/': [
        {
         // other entries
         { text: 'New Page', link: '/new-page' }
       }]
     }
   ```

### Markdown Syntax

Use Markdown to write the content. Here are some common elements:

- **Headings:** `#`, `##`, `###`, etc.
- **Links:** `[link text](URL)`
- **Code blocks:**
  ````
  ```js
  console.log('Hello, RevoGrid!');
  ```
  ````

- **Lists:** `-`, `*`, or `1.`

## Contributing

We welcome contributions! To contribute:

1. **Fork the repository.**
2. **Create a new branch:**
   ```sh
   git checkout -b feature-branch
   ```
3. **Make your changes and commit them:**
   ```sh
   git commit -m 'Add new feature'
   ```
4. **Push to the branch:**
   ```sh
   git push origin feature-branch
   ```
5. **Create a Pull Request.**

Please ensure your contributions follow our guidelines and include appropriate documentation updates.

---

For more information, visit the [RevoGrid GitHub repository](https://github.com/revolist/revogrid) and the [official website](https://revolist.eu).
```

This `README.md` provides clear instructions on how to set up, fill, and contribute to the VitePress-based RevoGrid documentation. Adjust as needed to better fit the specific requirements of the project.


### Pro product navigation

The guide sidebar starts with an expanded Data Grid section that combines local
guides and Pro features. Rows, Cells, Columns, Filtering, Excel Export and Server-Side
Data share their existing categories. Gantt, Scheduler, Kanban, Pivot, Pivot Charts
and Charts remain independent collapsible sections. Links open the corresponding
Pro documentation in a new tab.

Pro publishes its shared sidebar configuration and generated guide metadata at
`https://pro.rv-grid.com/navigation.json` (schema version 1: `items` containing
`label`, optional `href`, and optional nested `items`). It contains navigation
metadata only. XML sitemaps remain for crawlers.

After deploying navigation changes to Pro, run `pnpm sync:pro-navigation` here,
review the generated `.vitepress/configs/sidebar/pro-navigation.json` diff and commit
it. To test another Pro deployment, pass its endpoint URL to the same command.
The sync validates labels and link destinations before replacing the snapshot;
failed requests leave the previous tree intact. Regular builds and visitors never
fetch remote navigation. The initial snapshot was generated from the local Pro
sidebar and guide frontmatter; deploy the Pro endpoint before the first remote sync.
