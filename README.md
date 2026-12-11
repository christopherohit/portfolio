# Developer Portfolio — Nhan T. Huynh

[![React](https://img.shields.io/badge/React-16.10-61DAFB?style=flat-square&logo=react&logoColor=black)](https://reactjs.org/)
[![Sass](https://img.shields.io/badge/Sass-1.32-CC6699?style=flat-square&logo=sass&logoColor=white)](https://sass-lang.com/)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-Deployed-22272E?style=flat-square&logo=github&logoColor=white)](https://christopherohit.github.io/portfolio/)
[![License: GPL-3.0](https://img.shields.io/badge/License-GPL--3.0-blue.svg?style=flat-square)](LICENSE)

Personal developer portfolio web application showcasing AI, Machine Learning, Computer Vision, and software engineering projects, education, skills, and experience.

---

## Overview

Built with React and `react-scripts` (customized from the DeveloperFolio template), this single-page application renders configurable portfolio sections from `src/portfolio.js` alongside optional GitHub/Medium profile data fetched via `fetch.js` and deployed to GitHub Pages.

## Repository Structure

```text
portfolio/
├── public/                 # Static public assets and manifest files
├── src/
│   ├── assets/             # Fonts, images, and Lottie animations
│   ├── components/         # Reusable UI cards and section widgets
│   ├── containers/         # Page sections (greeting, skills, workExperience, projects, StartupProjects, achievement, education, contact, etc.)
│   ├── contexts/           # Theme context provider
│   ├── hooks/              # Custom React hooks
│   ├── portfolio.js        # Central portfolio configuration & content
│   ├── _globalColor.scss   # Global SCSS theme variables
│   ├── App.js              # Root application layout
│   └── index.js            # React DOM entry point
├── fetch.js                # Pre-build script to fetch GitHub/Medium profile data
├── env.example             # Sample environment variables for API tokens
├── Dockerfile              # Containerized build/runtime configuration
├── package.json            # Dependencies and npm scripts
└── index.html              # Root HTML entry template
```

## Local Development & Build

### Prerequisites
- Node.js & npm
- Optional: copy `env.example` to `.env` to configure GitHub/Medium data fetching in `fetch.js`.

### Commands

```bash
# Install dependencies
npm install

# Fetch profile data and start local dev server
npm start

# Run test suite
npm test

# Build production bundle
npm run build

# Deploy production build to GitHub Pages
npm run deploy
```
