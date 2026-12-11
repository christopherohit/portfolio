import React, {useState} from "react";
import "./App.scss";
import {
  profileData,
  educationData,
  experienceData,
  awardsData,
  publicationsData,
  projectsData,
  skillsData
} from "./data/cvData";

function highlightAuthor(authors) {
  const targets = ["Nhan-Trong Huynh", "Nhan T. Huynh"];
  for (const target of targets) {
    if (authors.includes(target)) {
      const parts = authors.split(target);
      return (
        <>
          {parts[0]}
          <strong>{target}</strong>
          {parts[1]}
        </>
      );
    }
  }
  return authors;
}

function App() {
  const [openBibtex, setOpenBibtex] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  const toggleBibtex = id => {
    setOpenBibtex(prev => (prev === id ? null : id));
  };

  const copyBibtex = (id, bibtex) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(bibtex);
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="academic-page">
      <nav className="top-nav">
        <div className="nav-inner">
          <a className="nav-brand" href="#about">
            {profileData.name}
          </a>
          <div className="nav-links">
            <a href="#publications">Publications</a>
            <a href="#projects">Projects</a>
            <a href="#experience">Experience</a>
            <a href="#awards">Awards</a>
            <a href="#education">Education</a>
            <a href="#skills">Skills</a>
          </div>
        </div>
      </nav>

      <header id="about" className="hero-section">
        <div className="hero-badge">{profileData.handle}</div>
        <h1 className="hero-title">{profileData.name}</h1>
        <p className="hero-role">{profileData.role}</p>
        <p className="hero-affil">
          {profileData.affiliation} · {profileData.location}
        </p>
        <p className="hero-bio">{profileData.bio}</p>
        <div className="pill-row">
          <a className="pill-btn" href={`mailto:${profileData.email}`}>
            <i className="fas fa-envelope" aria-hidden="true" />
            Email
          </a>
          <a
            className="pill-btn"
            href={profileData.linkedin}
            target="_blank"
            rel="noopener noreferrer"
          >
            <i className="fab fa-linkedin" aria-hidden="true" />
            LinkedIn
          </a>
          <a
            className="pill-btn"
            href={profileData.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            <i className="fab fa-github" aria-hidden="true" />
            GitHub
          </a>
          <a className="pill-btn" href="#publications">
            <i className="fas fa-file-alt" aria-hidden="true" />
            Publications
          </a>
        </div>
        <div className="highlights-grid">
          {profileData.highlights.map(item => (
            <div className="highlight-card" key={item.label}>
              <div className="highlight-value">{item.value}</div>
              <div className="highlight-label">{item.label}</div>
            </div>
          ))}
        </div>
      </header>

      <section id="publications" className="section-band alt">
        <div className="section-inner">
          <h2 className="section-heading">Selected Publications</h2>
          <div className="pub-list">
            {publicationsData.map(pub => (
              <article className="pub-card" key={pub.id}>
                <div className="pub-thumb-wrap">
                  <img
                    className="pub-thumb"
                    src={`${process.env.PUBLIC_URL}${pub.image}`}
                    alt={pub.title}
                  />
                </div>
                <div>
                  <h3 className="pub-title">{pub.title}</h3>
                  <p className="pub-authors">{highlightAuthor(pub.authors)}</p>
                  <p className="pub-venue">{pub.venue}</p>
                  <p className="pub-summary">{pub.summary}</p>
                  <div className="link-row">
                    {pub.links.map(link => (
                      <a
                        className="mini-btn"
                        key={link.label}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {link.label}
                      </a>
                    ))}
                    <button
                      type="button"
                      className="mini-btn"
                      onClick={() => toggleBibtex(pub.id)}
                    >
                      {openBibtex === pub.id ? "Hide BibTeX" : "BibTeX"}
                    </button>
                  </div>
                  {openBibtex === pub.id && (
                    <div className="bibtex-box">
                      <div className="bibtex-actions">
                        <button
                          type="button"
                          className="mini-btn"
                          onClick={() => copyBibtex(pub.id, pub.bibtex)}
                        >
                          {copiedId === pub.id ? "Copied!" : "Copy BibTeX"}
                        </button>
                      </div>
                      <pre>{pub.bibtex}</pre>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="projects" className="section-band">
        <div className="section-inner">
          <h2 className="section-heading">
            Selected Research &amp; Engineering Projects
          </h2>
          <div className="projects-grid">
            {projectsData.map(proj => (
              <article className="project-card" key={proj.name}>
                <div className="project-img-box">
                  <img
                    className="project-img"
                    src={`${process.env.PUBLIC_URL}${proj.image}`}
                    alt={proj.name}
                  />
                </div>
                <div className="project-body">
                  <span className="project-tag">{proj.tag}</span>
                  <h3 className="project-title">{proj.name}</h3>
                  <p className="project-desc">{proj.description}</p>
                  <div className="link-row">
                    <a
                      className="mini-btn"
                      href={proj.repo}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      GitHub
                    </a>
                    {proj.page && (
                      <a
                        className="mini-btn"
                        href={proj.page}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Project Page
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="experience" className="section-band alt">
        <div className="section-inner">
          <h2 className="section-heading">Industry Experience</h2>
          <div className="timeline-list">
            {experienceData.map(exp => (
              <article
                className="timeline-card"
                key={`${exp.company}-${exp.period}`}
              >
                <div className="timeline-header">
                  <div>
                    <h3 className="timeline-role">{exp.role}</h3>
                    <div className="timeline-org">{exp.company}</div>
                  </div>
                  <div className="timeline-meta">
                    <div>{exp.period}</div>
                    <div>{exp.location}</div>
                  </div>
                </div>
                <ul className="timeline-bullets">
                  {exp.bullets.map((bullet, idx) => (
                    <li key={idx}>{bullet}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="awards" className="section-band">
        <div className="section-inner">
          <h2 className="section-heading">Honors &amp; Awards</h2>
          <div className="two-col-grid">
            {awardsData.map(award => (
              <article className="info-card" key={award.title}>
                <div className="info-meta">{award.year}</div>
                <h3>{award.title}</h3>
                <p className="info-text">{award.detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="education" className="section-band alt">
        <div className="section-inner">
          <h2 className="section-heading">Education</h2>
          <div className="two-col-grid">
            {educationData.map(edu => (
              <article className="info-card" key={edu.degree}>
                <div className="info-meta">
                  {edu.period} · {edu.location}
                </div>
                <h3>{edu.degree}</h3>
                <p className="info-text">
                  <strong>{edu.school}</strong>
                </p>
                <p className="info-text">{edu.note}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="skills" className="section-band">
        <div className="section-inner">
          <h2 className="section-heading">Technical Skills</h2>
          <div className="skills-grid">
            {skillsData.map(group => (
              <article className="skill-card" key={group.group}>
                <h3>{group.group}</h3>
                <div className="skill-pills">
                  {group.items.map(skill => (
                    <span className="skill-pill" key={skill}>
                      {skill}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div>
          <strong>{profileData.name}</strong> ({profileData.handle}) ·{" "}
          <a href={`mailto:${profileData.email}`}>{profileData.email}</a> ·{" "}
          <a
            href={profileData.linkedin}
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn
          </a>{" "}
          ·{" "}
          <a
            href={profileData.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
        </div>
        <div>
          Academic researcher &amp; engineering portfolio styled after Jon
          Barron &amp; Nerfies project pages.
        </div>
      </footer>
    </div>
  );
}

export default App;
