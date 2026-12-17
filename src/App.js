import React, {useEffect, useRef, useState} from "react";
import "./App.scss";
import GitTimelineSection from "./components/GitTimelineSection";
import {
  profileData,
  researchPillars,
  ai4eFeature,
  ossContributionsData,
  educationData,
  experienceData,
  awardsData,
  publicationsData,
  projectsData,
  skillsData
} from "./data/cvData";

const imgSrc = relPath => `${process.env.PUBLIC_URL || ""}${relPath}`;

const THEMES = [
  {id: "light", label: "Light"},
  {id: "dark", label: "Dark"},
  {id: "ocean", label: "Ocean"}
];

const PROJECT_CATEGORIES = [
  "All",
  "3DGS & Audio",
  "Computer Vision",
  "LLM & Education"
];

function App() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("space-theme") || "light";
    } catch {
      return "light";
    }
  });
  const [sectionsOpen, setSectionsOpen] = useState(false);
  const sectionsButton = useRef(null);
  const [openBibtex, setOpenBibtex] = useState({});
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("space-theme", theme);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, [theme]);

  const toggleBibtex = id => {
    setOpenBibtex(prev => ({...prev, [id]: !prev[id]}));
  };

  const filteredProjects =
    activeCategory === "All"
      ? projectsData
      : projectsData.filter(proj => proj.category === activeCategory);

  return (
    <div className="academic-site">
      <a className="skip-link" href="#portfolio-main">
        Skip to content
      </a>
      <nav
        className="top-nav"
        aria-label="Portfolio"
        onKeyDown={e => {
          if (e.key === "Escape" && sectionsOpen) {
            setSectionsOpen(false);
            sectionsButton.current.focus();
          }
        }}
      >
        <div className="nav-inner">
          <a className="nav-brand" href="#about">
            {profileData.name}
          </a>
          <div className="nav-right">
            <button
              ref={sectionsButton}
              type="button"
              className="sections-toggle"
              aria-expanded={sectionsOpen}
              aria-controls="section-links"
              onClick={() => setSectionsOpen(!sectionsOpen)}
            >
              Sections{" "}
              <span aria-hidden="true">{sectionsOpen ? "−" : "+"}</span>
            </button>
            <div
              className={`nav-links ${sectionsOpen ? "is-open" : ""}`}
              id="section-links"
              onClick={e => {
                if (e.target.closest("a")) setSectionsOpen(false);
              }}
            >
              <a href="#focus">Focus</a>
              <a href="#gittimeline">GitTimeline</a>
              <a href="#ai4e">AI4E</a>
              <a href="#publications">Publications</a>
              <a href="#experience">Experience</a>
              <a href="#projects">Projects</a>
              <a href="#awards">Awards</a>
              <a href="#education">Education</a>
              <a href="#skills">Skills</a>
            </div>
            <div
              className="theme-switcher"
              role="group"
              aria-label="Theme switcher"
            >
              {THEMES.map(t => (
                <button
                  key={t.id}
                  type="button"
                  data-theme-choice={t.id}
                  aria-pressed={theme === t.id}
                  className={`theme-btn ${theme === t.id ? "is-active" : ""}`}
                  onClick={() => setTheme(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </nav>

      <main id="portfolio-main" tabIndex={-1}>
        <header id="about" className="hero-section">
          <div className="container">
            <div className="hero-grid">
              <div className="hero-text">
                <span className="handle-pill">{profileData.handle}</span>
                <h1 className="hero-title">{profileData.name}</h1>
                <p className="hero-subtitle">{profileData.role}</p>
                <p className="hero-affiliation">
                  {profileData.affiliation} · {profileData.location}
                </p>
                <p className="hero-bio">{profileData.bio}</p>
                <div className="pill-row hero-actions">
                  <a className="pill-btn" href="#projects">
                    Explore my projects
                  </a>
                  <a
                    className="pill-btn secondary"
                    href={`mailto:${profileData.email}`}
                  >
                    Email
                  </a>
                </div>
                <div className="profile-links" aria-label="Online profiles">
                  <a href={profileData.github}>GitHub</a>
                  <a href={profileData.linkedin}>LinkedIn</a>
                  {profileData.kaggle && (
                    <a href={profileData.kaggle}>Kaggle</a>
                  )}
                </div>
              </div>

              <div className="hero-avatar-card">
                <div className="avatar-frame">
                  <img
                    src={imgSrc(profileData.avatar)}
                    alt="Nhan Huynh portrait"
                    className="avatar-img"
                  />
                </div>
                <p className="avatar-caption">
                  Senior AI Engineer · Ho Chi Minh City
                </p>
              </div>
            </div>

            <div className="metrics-row">
              {profileData.highlights.map(item => (
                <div className="metric-box" key={item.label}>
                  <span className="metric-value">{item.value}</span>
                  <span className="metric-label">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </header>

        <section id="focus" className="section alt-bg">
          <div className="container">
            <h2 className="section-title">Research &amp; Engineering Focus</h2>
            <div className="two-col-grid">
              {researchPillars.map(pillar => (
                <article className="card" key={pillar.title}>
                  <h3>{pillar.title}</h3>
                  <p className="muted-text">{pillar.detail}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="ai4e" className="section">
          <div className="container">
            <h2 className="section-title">Community &amp; Knowledge Sharing</h2>
            <article className="card ai4e-spotlight">
              <div className="ai4e-header">
                <div>
                  <span className="badge-year">Featured Open Initiative</span>
                  <h3>{ai4eFeature.name}</h3>
                  <p className="pub-venue">{ai4eFeature.subtitle}</p>
                </div>
                <div className="ai4e-metrics">
                  {ai4eFeature.metrics.map(m => (
                    <span className="skill-chip" key={m}>
                      {m}
                    </span>
                  ))}
                </div>
              </div>
              <p className="pub-summary">{ai4eFeature.summary}</p>
              <div className="pub-actions">
                <a
                  href={ai4eFeature.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pill-btn"
                >
                  Visit AI4E Live
                </a>
                <a
                  href={ai4eFeature.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pill-btn secondary"
                >
                  Source on GitHub
                </a>
                <button
                  type="button"
                  className="pill-btn secondary btn-toggle"
                  aria-expanded={!!openBibtex[ai4eFeature.id]}
                  onClick={() => toggleBibtex(ai4eFeature.id)}
                >
                  {openBibtex[ai4eFeature.id] ? "Hide Citation" : "Cite AI4E"}
                </button>
              </div>
              {openBibtex[ai4eFeature.id] && (
                <pre className="bibtex-box">
                  <code>{ai4eFeature.bibtex}</code>
                </pre>
              )}
            </article>

            <div className="oss-block">
              <h3 className="oss-subheading">
                Selected Open-Source Contributions
              </h3>
              <div className="oss-grid">
                {ossContributionsData.map(item => (
                  <article className="card oss-card" key={item.repo}>
                    <div className="award-top">
                      <span className="badge-year">{item.status}</span>
                      <span className="award-metric">{item.ref}</span>
                    </div>
                    <h3>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {item.repo} ↗
                      </a>
                    </h3>
                    <p className="muted-text">{item.summary}</p>
                    <div className="skill-chips oss-tags">
                      {item.tags.map(tag => (
                        <span className="skill-chip" key={tag}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <GitTimelineSection />

        <section id="publications" className="section alt-bg">
          <div className="container">
            <h2 className="section-title">Selected Publications</h2>
            <div className="pub-list">
              {publicationsData.map(pub => (
                <article className="pub-item" key={pub.id}>
                  <div className="pub-thumb-wrap">
                    <img
                      src={imgSrc(pub.image)}
                      alt=""
                      loading="lazy"
                      className="pub-thumb"
                    />
                  </div>
                  <div className="pub-body">
                    <h3 className="pub-title">{pub.title}</h3>
                    <p className="pub-authors">{pub.authors}</p>
                    <p className="pub-venue">{pub.venue}</p>
                    <p className="pub-summary">{pub.summary}</p>
                    <div className="pub-actions">
                      {pub.links.map(link => (
                        <a
                          key={link.label}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mini-pill"
                        >
                          {link.label}
                        </a>
                      ))}
                      <button
                        type="button"
                        className="mini-pill btn-toggle"
                        aria-expanded={!!openBibtex[pub.id]}
                        onClick={() => toggleBibtex(pub.id)}
                      >
                        {openBibtex[pub.id] ? "Hide BibTeX" : "BibTeX"}
                      </button>
                    </div>
                    {openBibtex[pub.id] && (
                      <pre className="bibtex-box">
                        <code>{pub.bibtex}</code>
                      </pre>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="experience" className="section">
          <div className="container">
            <h2 className="section-title">Work Experience</h2>
            <div className="timeline">
              {experienceData.map(exp => (
                <article
                  className="timeline-item card"
                  key={`${exp.company}-${exp.period}`}
                >
                  <div className="exp-header">
                    <div>
                      <h3>{exp.role}</h3>
                      <p className="exp-company">{exp.company}</p>
                    </div>
                    <div className="exp-meta">
                      <span>{exp.period}</span>
                      <span>{exp.location}</span>
                    </div>
                  </div>
                  <div className="skill-chips exp-tags">
                    {exp.tags.map(tag => (
                      <span className="skill-chip" key={tag}>
                        {tag}
                      </span>
                    ))}
                  </div>
                  <ul className="exp-bullets">
                    {exp.bullets.map((b, idx) => (
                      <li key={idx}>{b}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="awards" className="section alt-bg">
          <div className="container">
            <h2 className="section-title">Honors &amp; Awards</h2>
            <div className="two-col-grid">
              {awardsData.map(award => (
                <article className="card" key={award.title}>
                  <div className="award-top">
                    <span className="badge-year">{award.year}</span>
                    <span className="award-metric">{award.metric}</span>
                  </div>
                  <h3>{award.title}</h3>
                  <p className="muted-text">{award.detail}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="projects" className="section">
          <div className="container">
            <h2 className="section-title">Selected Open-Source Projects</h2>
            <p className="project-intro">
              Browse by field, then open the source code or try a live project.
            </p>
            <div
              className="filter-row"
              role="group"
              aria-label="Filter projects by field"
            >
              {PROJECT_CATEGORIES.map(cat => (
                <button
                  key={cat}
                  type="button"
                  className={`mini-pill btn-toggle ${
                    activeCategory === cat ? "is-selected" : ""
                  }`}
                  aria-pressed={activeCategory === cat}
                  onClick={() => setActiveCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
            <p className="project-results" role="status">
              {filteredProjects.length}{" "}
              {filteredProjects.length === 1 ? "project" : "projects"}
              {activeCategory !== "All" ? ` in ${activeCategory}` : ""}
            </p>
            <div className="three-col-grid">
              {filteredProjects.map(proj => (
                <article className="card project-card" key={proj.name}>
                  <span className="project-field">{proj.category}</span>
                  <h3>{proj.name}</h3>
                  <p className="muted-text">{proj.description}</p>
                  <div className="pub-actions">
                    <a
                      href={proj.repo}
                      aria-label={`Source code for ${proj.name}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mini-pill"
                    >
                      Code
                    </a>
                    {proj.page && (
                      <a
                        href={proj.page}
                        aria-label={`Visit ${proj.name}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mini-pill"
                      >
                        Live Site
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="education" className="section alt-bg">
          <div className="container">
            <h2 className="section-title">Education</h2>
            <div className="two-col-grid">
              {educationData.map(edu => (
                <article className="card" key={edu.degree}>
                  <span className="badge-year">{edu.period}</span>
                  <h3>{edu.degree}</h3>
                  <p className="exp-company">{edu.school}</p>
                  <p className="muted-text">
                    {edu.location} · {edu.note}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="skills" className="section">
          <div className="container">
            <h2 className="section-title">Technical Skills</h2>
            <div className="three-col-grid">
              {skillsData.map(group => (
                <article className="card" key={group.group}>
                  <h3>{group.group}</h3>
                  <div className="skill-chips">
                    {group.items.map(item => (
                      <span className="skill-chip" key={item}>
                        {item}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <div className="container">
          <p>
            <strong>{profileData.name}</strong> ({profileData.handle}) ·{" "}
            <a href={`mailto:${profileData.email}`}>{profileData.email}</a> ·{" "}
            <a
              href={profileData.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>{" "}
            ·{" "}
            <a
              href={profileData.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </a>{" "}
            ·{" "}
            <a
              href={ai4eFeature.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              AI4E
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
