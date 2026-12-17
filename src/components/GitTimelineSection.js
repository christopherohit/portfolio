import React, {useEffect, useMemo, useRef, useState} from "react";
import {gitTimelineCatalog} from "../data/gitTimelineCatalog";
import {buildDagLayout} from "./dagLayout";
import "./GitTimelineSection.scss";

const GITTIMELINE_URL = "https://christopherohit.github.io/gittimeline/";
const GITTIMELINE_SELECTION_URL =
  "https://christopherohit.github.io/gittimeline/#selection";
const GITTIMELINE_REPO_URL = "https://github.com/christopherohit/gittimeline";

const PREVIEW_IDS = ["Hybrid-3DGS", "ai4e", "CarInspectionDamage"];

function evalBezier(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
    y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y
  };
}

function drawPartialBezier(ctx, p0, p1, p2, p3, maxT, steps = 24) {
  const n = Math.max(4, Math.ceil(steps * maxT));
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  for (let i = 1; i <= n; i += 1) {
    const t = (i / n) * maxT;
    const pt = evalBezier(p0, p1, p2, p3, t);
    ctx.lineTo(pt.x, pt.y);
  }
  ctx.stroke();
}

function parseRepoSlug(raw) {
  const cleaned = (raw || "")
    .trim()
    .replace(/^https?:\/\/(www\.)?github\.com\//i, "")
    .replace(/^github\.com\//i, "")
    .replace(/[?#].*$/, "")
    .replace(/\.git$/i, "")
    .replace(/^\/+|\/+$/g, "");
  const parts = cleaned.split("/").filter(Boolean);
  if (parts.length < 2) return null;
  return `${parts[0]}/${parts[1]}`;
}

function GitTimelineSection() {
  const previewRepos = useMemo(() => {
    const picked = PREVIEW_IDS.map(id =>
      gitTimelineCatalog.find(r => r.id === id)
    ).filter(Boolean);
    return picked.length ? picked : gitTimelineCatalog.slice(0, 3);
  }, []);

  const [previewIdx, setPreviewIdx] = useState(0);
  const [quickInput, setQuickInput] = useState("");
  const [inputError, setInputError] = useState("");
  const canvasRef = useRef(null);

  const activeRepo = previewRepos[previewIdx] || gitTimelineCatalog[0];
  const layout = useMemo(
    () => buildDagLayout(activeRepo ? activeRepo.commits : []),
    [activeRepo]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !layout.nodes.length) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = true;
    let rafId = 0;
    let lastTs = 0;
    let floatIndex = Math.min(4, Math.max(0, layout.nodes.length - 1));
    let camX = layout.nodes[0].x + 120;

    const renderFrame = ts => {
      const dt = lastTs ? Math.min(0.06, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;

      const maxIdx = Math.max(1, layout.nodes.length - 1);
      floatIndex += dt * 2.1;
      if (floatIndex >= maxIdx + 2.4) {
        floatIndex = 0.2;
        camX = layout.nodes[0].x + 100;
      }

      const clampedFloat = Math.min(maxIdx, floatIndex);
      const curIdx = Math.floor(clampedFloat);
      const frac = clampedFloat - curIdx;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 520;
      const h = canvas.clientHeight || 320;
      if (
        canvas.width !== Math.floor(w * dpr) ||
        canvas.height !== Math.floor(h * dpr)
      ) {
        canvas.width = Math.max(1, Math.floor(w * dpr));
        canvas.height = Math.max(1, Math.floor(h * dpr));
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Deep obsidian stage background
      const bg = ctx.createRadialGradient(
        w * 0.52,
        h * 0.48,
        10,
        w * 0.5,
        h * 0.5,
        w * 0.72
      );
      bg.addColorStop(0, "#121a2a");
      bg.addColorStop(0.65, "#0a0e16");
      bg.addColorStop(1, "#06080d");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const nodes = layout.nodes;
      const laneGap = Math.max(
        34,
        Math.min(54, (h * 0.34) / Math.max(1.3, layout.maxLaneAbs || 1))
      );
      const curNode = nodes[curIdx];
      const nextNode = nodes[Math.min(nodes.length - 1, curIdx + 1)];
      const frontierX = curNode.x + (nextNode.x - curNode.x) * frac;

      const targetCamX = frontierX - w * 0.14;
      camX += (targetCamX - camX) * 0.08;

      const toScreen = (wx, wy) => ({
        x: wx - camX + w * 0.5,
        y: wy + h * 0.5
      });

      // Subtle vertical frontier scanline
      const pScan = toScreen(frontierX, 0);
      const scanGrad = ctx.createLinearGradient(0, 18, 0, h - 38);
      scanGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
      scanGrad.addColorStop(0.5, "rgba(56, 189, 248, 0.25)");
      scanGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.strokeStyle = scanGrad;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pScan.x, 18);
      ctx.lineTo(pScan.x, h - 38);
      ctx.stroke();

      // Draw edges (side branches first, ivory trunk on top)
      const sparks = [];
      [false, true].forEach(onlyMain => {
        layout.edges.forEach(edge => {
          if (Boolean(edge.isMainEdge) !== onlyMain) return;
          if (edge.toIndex > curIdx + 1) return;

          const fn = nodes[edge.fromIndex];
          const tn = nodes[edge.toIndex];
          const p0 = toScreen(fn.x, fn.lane * laneGap);
          const p3 = toScreen(tn.x, tn.lane * laneGap);
          if (Math.max(p0.x, p3.x) < -80 || Math.min(p0.x, p3.x) > w + 80) {
            return;
          }

          const dx = Math.max(20, p3.x - p0.x);
          const p1 = {x: p0.x + dx * 0.54, y: p0.y};
          const p2 = {x: p3.x - dx * 0.54, y: p3.y};
          const isArriving = edge.toIndex === curIdx + 1;
          const tMax = isArriving ? Math.max(0.03, frac) : 1.0;

          if (onlyMain) {
            ctx.strokeStyle = "rgba(245, 235, 214, 0.22)";
            ctx.lineWidth = 7.5;
            ctx.lineCap = "round";
            drawPartialBezier(ctx, p0, p1, p2, p3, tMax, 14);

            ctx.strokeStyle = "rgba(245, 235, 214, 0.92)";
            ctx.lineWidth = 2.6;
            drawPartialBezier(ctx, p0, p1, p2, p3, tMax, 14);
          } else {
            ctx.strokeStyle = edge.isMergeEdge
              ? "rgba(148, 179, 208, 0.62)"
              : "rgba(116, 140, 168, 0.46)";
            ctx.lineWidth = 1.65;
            ctx.lineCap = "round";
            drawPartialBezier(ctx, p0, p1, p2, p3, tMax, 22);
          }

          if (isArriving) {
            sparks.push({p0, p1, p2, p3, t: tMax, node: tn});
          }
        });
      });

      // Draw commit nodes & concentric merge rings
      for (let i = 0; i <= curIdx; i += 1) {
        const n = nodes[i];
        const pt = toScreen(n.x, n.lane * laneGap);
        if (pt.x < -60 || pt.x > w + 60) continue;

        if (n.isMerge) {
          const outerR = Math.min(
            20,
            9 + Math.log2(Math.max(1, n.convergeCount) + 1) * 4.2
          );
          const bloom = ctx.createRadialGradient(
            pt.x,
            pt.y,
            1,
            pt.x,
            pt.y,
            outerR * 1.8
          );
          bloom.addColorStop(0, "rgba(245, 235, 214, 0.34)");
          bloom.addColorStop(1, "rgba(245, 235, 214, 0)");
          ctx.fillStyle = bloom;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, outerR * 1.8, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "rgba(245, 235, 214, 0.72)";
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, outerR, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = "rgba(245, 235, 214, 0.92)";
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, outerR * 0.6, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = "#f5ebd6";
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 3.2, 0, Math.PI * 2);
          ctx.fill();

          if (curIdx - i <= 5 || n.convergeCount >= 3) {
            ctx.font = '500 10px "JetBrains Mono", monospace';
            ctx.textAlign = "center";
            ctx.fillStyle = "rgba(245, 235, 214, 0.85)";
            const lbl =
              n.convergeCount >= 3
                ? `${n.convergeCount} commits converge`
                : `merge · ${n.convergeCount}`;
            ctx.fillText(lbl, pt.x, pt.y - outerR - 6);
          }
        } else {
          ctx.fillStyle = n.authorColor;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, n.isMain ? 3.5 : 3.0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw travelling glowing sparks
      sparks.forEach(sp => {
        const head = evalBezier(sp.p0, sp.p1, sp.p2, sp.p3, sp.t);
        for (let k = 1; k <= 7; k += 1) {
          const tt = Math.max(0, sp.t - k * 0.035);
          const tp = evalBezier(sp.p0, sp.p1, sp.p2, sp.p3, tt);
          ctx.fillStyle = sp.node.authorColor;
          ctx.globalAlpha = (1 - k / 8) * 0.55;
          ctx.beginPath();
          ctx.arc(tp.x, tp.y, Math.max(1.2, 3.8 - k * 0.35), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        const halo = ctx.createRadialGradient(
          head.x,
          head.y,
          1,
          head.x,
          head.y,
          15
        );
        halo.addColorStop(0, "#ffffff");
        halo.addColorStop(0.38, sp.node.authorColor);
        halo.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(head.x, head.y, 15, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(head.x, head.y, 3.4, 0, Math.PI * 2);
        ctx.fill();
      });

      // Subtle floating header label inside canvas
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.textAlign = "left";
      ctx.fillStyle = "rgba(245, 235, 214, 0.55)";
      ctx.fillText(activeRepo.defaultBranch || "main", 16, h * 0.5 - 12);

      ctx.restore();
      if (!motion.matches && inView && !document.hidden) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const syncPlayback = () => {
      window.cancelAnimationFrame(rafId);
      lastTs = 0;
      if (inView && !document.hidden)
        rafId = window.requestAnimationFrame(renderFrame);
    };
    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting;
            syncPlayback();
          });
    if (observer) observer.observe(canvas);
    motion.addEventListener("change", syncPlayback);
    document.addEventListener("visibilitychange", syncPlayback);
    window.addEventListener("resize", syncPlayback);
    syncPlayback();
    return () => {
      window.cancelAnimationFrame(rafId);
      if (observer) observer.disconnect();
      motion.removeEventListener("change", syncPlayback);
      document.removeEventListener("visibilitychange", syncPlayback);
      window.removeEventListener("resize", syncPlayback);
    };
  }, [layout, activeRepo]);

  const handleQuickLaunch = e => {
    e.preventDefault();
    setInputError("");
    const trimmed = quickInput.trim();
    if (!trimmed) {
      window.open(GITTIMELINE_URL, "_blank", "noopener,noreferrer");
      return;
    }
    const slug = parseRepoSlug(trimmed);
    if (!slug) {
      setInputError("Use https://github.com/owner/repo or owner/repo");
      return;
    }
    const targetUrl = `${GITTIMELINE_URL}?repo=${encodeURIComponent(slug)}`;
    window.open(targetUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <section id="gittimeline" className="section alt-bg gt-showcase-section">
      <div className="container">
        <div className="gt-showcase-header">
          <div>
            <span className="badge-year">Featured Interactive Tool</span>
            <h2 className="section-title gt-showcase-title">GitTimeline</h2>
          </div>
          <a
            href={GITTIMELINE_SELECTION_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mini-pill"
          >
            Curated Selection Shelf →
          </a>
        </div>

        <article className="card gt-showcase-card">
          {/* Left Column: Live Animated Preview Stage */}
          <div className="gt-preview-col">
            <a
              href={`${GITTIMELINE_URL}?repo=${encodeURIComponent(
                activeRepo.fullName
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="gt-preview-stage"
              title={`Open ${activeRepo.fullName} full-screen in GitTimeline`}
            >
              <canvas
                ref={canvasRef}
                className="gt-preview-canvas"
                aria-label={`Live animated commit DAG preview for ${activeRepo.fullName}`}
              />
              <div className="gt-preview-top-badge">
                <span className="gt-live-dot" aria-hidden="true" />
                <span>LIVE CANVAS PREVIEW</span>
              </div>
              <div className="gt-preview-bottom-bar">
                <span className="gt-preview-repo">{activeRepo.fullName}</span>
                <span className="gt-preview-cta">Play full-screen ↗</span>
              </div>
            </a>

            <div
              className="gt-preview-switcher"
              role="group"
              aria-label="Switch preview repository"
            >
              {previewRepos.map((repo, idx) => (
                <button
                  key={repo.id}
                  type="button"
                  className={`gt-preview-tab ${
                    idx === previewIdx ? "is-active" : ""
                  }`}
                  onClick={() => setPreviewIdx(idx)}
                >
                  {repo.repo}
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Editorial Description + Quick-Launch Any GitHub URL */}
          <div className="gt-info-col">
            <p className="gt-info-kicker">A repo&apos;s history, played back</p>
            <h3 className="gt-info-heading">
              Paste any public GitHub URL and watch its commits perform live
            </h3>
            <p className="gt-info-body">
              Built as a standalone full-viewport web app that reads public
              GitHub repositories directly in your browser. First-parent commits
              trace a luminous ivory spine while side branches peel smoothly
              along cubic-Bezier arcs, contributor sparks race down edges, and
              merges bloom into concentric convergence rings.
            </p>

            <div className="gt-how-box">
              <span className="gt-how-label">How it works</span>
              <p className="gt-how-text">
                Reconstructs the first-parent trunk, assigns balanced signed
                branch lanes, resolves real branch tips &amp; release tags,
                detects quiet dormancy spans, and choreographs playback with a
                narrative Events drawer, contributor spotlighting, and optional
                Web Audio ambient harmony.
              </p>
            </div>

            <div className="skill-chips gt-tech-row">
              <span className="skill-chip">Canvas2D</span>
              <span className="skill-chip">GitHub REST API</span>
              <span className="skill-chip">DAG Choreography</span>
              <span className="skill-chip">Web Audio API</span>
              <span className="skill-chip">Zero-Backend</span>
            </div>

            <form className="gt-quick-launch" onSubmit={handleQuickLaunch}>
              <label htmlFor="gt-portfolio-url" className="sr-only">
                Paste any GitHub repository URL to open in GitTimeline
              </label>
              <input
                id="gt-portfolio-url"
                type="text"
                className="gt-quick-input"
                value={quickInput}
                onChange={e => {
                  setQuickInput(e.target.value);
                  setInputError("");
                }}
                placeholder="Paste any GitHub URL (e.g. github.com/owner/repo)"
                spellCheck="false"
              />
              <button type="submit" className="gt-quick-submit">
                Play ↗
              </button>
            </form>
            {inputError && <p className="gt-quick-error">{inputError}</p>}

            <div className="pub-actions gt-main-actions">
              <a
                href={GITTIMELINE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="pill-btn"
              >
                Open GitTimeline →
              </a>
              <a
                href={GITTIMELINE_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="pill-btn secondary"
              >
                Source →
              </a>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}

export default GitTimelineSection;
