# Universal Job Hub

Universal Job Hub is a GitHub-friendly static web app for building a reusable job-search knowledge base.

## Overview

This project helps any job seeker:

- build a reusable personal knowledge base
- import/export profile and experience data
- analyze a job description with local rules
- optionally call an OpenAI-compatible API for smarter rewriting
- generate tailored resume bullets and recruiter greeting messages
- export a resume draft as Markdown
- jump to search pages on major job platforms

## Features

- Knowledge base for profile, skills, projects, internships, awards, and notes
- JSON import and export
- Notes import for raw text and draft materials
- Multi-page workspace layout with sidebar navigation
- Interactive hero area with mouse-follow motion
- Rule-based JD analysis
- Optional AI analysis via `/chat/completions`
- Markdown resume export
- Job-platform search jump links for BOSS, Zhilian, 51job, and Lagou

## Project Structure

- `index.html`: main app page
- `styles.css`: UI styles
- `app.js`: app logic, state, import/export, rule analysis, AI integration
- `sample-knowledge-base.json`: example data file
- `开发文档.md`: product and implementation notes
- `DEPLOY.md`: GitHub Pages deployment guide

## Quick Start

1. Open `index.html` directly in a browser.
2. Edit the default example data or import `sample-knowledge-base.json`.
3. Paste a job description and run rule analysis.
4. If needed, configure your API and run AI analysis.
5. Export your tailored resume as Markdown.

## API Configuration

The app supports OpenAI-compatible APIs.

Required fields:

- Base URL
- API Key
- Model

The current request target is:

- `POST {baseUrl}/chat/completions`

Expected use:

- return JSON output for JD analysis, matched experiences, resume draft, and greeting draft

## Security Notes

- API keys are stored only in browser `localStorage`
- This static version does not include a backend proxy
- Do not use production secrets on shared public computers

## Platform Boundary

This static version does not implement:

- automated scraping of job sites
- automated login
- automated mass messaging
- automated submission

Instead, it provides search jump links so the project remains lightweight and safe to publish.

## Deployment

See [DEPLOY.md](./DEPLOY.md).

## License

MIT
