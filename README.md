# Ruangpikir Zephir - Project Mind (MindManager)

Capture ideas. Make them happen.

Personal MindManager app - notes, categories, mind mapping, project workspaces.
Inspired by Miro / MindMeister, but free & personal.

## Features
- Dashboard (landing) - Total Projects, Total Notes, Total Mind Maps, Total Categories
- All Projects - same data as History Project, with summary + scrollbar
- Notes - quick notes, pinned, categories
- Categories - card grid with icon picker (office icons), Add Category on top
- Capture Ideas + Tree Mind Map - Header / Fill / Line / Branch color + Transparency
- Add Branch / Add Sub-Branch, Hide children count, Full Screen, Zoom, Fit, Reset
- Undo / Redo (Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z), 50 steps
- History Project - only saved projects, hover ... Edit / Rename / Delete, scrollbar appears on hover right when >3 projects
- Settings (below Note Categories) - App Language EN / ID, Dark / Light toggle (sun / moon icon), Save / Cancel + confirmation, Supabase config
- Export / Import JSON backup (Replace All / Merge)
- Supabase storage - system_settings + projects + notes + categories

## Tech
- Single Page App, no build step. Just HTML + CSS + JS.
- Storage: localStorage by default, Supabase if configured in Settings > Data & Storage.

## Run locally
```bash
# cara 1 - double click
open index.html

# cara 2 - python server
python -m http.server 8000
# buka http://localhost:8000
```

## Deploy to GitHub Pages
1. Buat repo baru di GitHub, misal `mindmanager`
2. Upload semua file di ZIP ini ke repo (atau `git push`)
3. GitHub repo > Settings > Pages > Branch: main, Folder: / (root) > Save
4. Buka `https://<username>.github.io/mindmanager/`

## Supabase Setup
1. Buat project di https://supabase.com
2. SQL Editor > New query > paste isi `supabase.sql` > Run
3. Project Settings > API > copy Project URL + Anon Key
4. Di app: Settings > Data & Storage > isi URL + Anon Key > Test Connection > Connect > Save Settings

## Structure
- index.html - all UI + logic
- styles.css - Botanical Earth theme (green, cream, brown) + Dark mode
- app.js - state, routing, language, supabase client (REST)
- supabase.sql - schema for Supabase
- .env.example - contoh env (untuk yang mau pakai build tool)

## License
Personal use.
