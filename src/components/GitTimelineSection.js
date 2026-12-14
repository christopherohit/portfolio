import React, {useCallback, useEffect, useMemo, useRef, useState} from "react";
import {gitTimelineCatalog} from "../data/gitTimelineCatalog";
import {
  buildDagLayout,
  buildTranscript,
  fetchLiveGitHubRepo
} from "./dagLayout";
import "./GitTimelineSection.scss";

const SPEEDS = [0.5, 1, 2, 4];

/** Mini real-topology SVG DAG sparkline for Selection Shelf cards */
function RepoDagSparkline({commits, accent}) {
  const preview = useMemo(() => {
    const layout = buildDagLayout(commits);
    const w = 240;
    const h = 48;
    const midY = h / 2;
    const maxAbs = Math.max(layout.maxLaneAbs, 1);
    const laneH = Math.min(12, (h / 2 - 7) / maxAbs);
    const minX = layout.nodes.length ? layout.nodes[0].x : 0;
    const maxX =
      layout.nodes.length > 1
        ? layout.nodes[layout.nodes.length - 1].x
        : minX + 1;
    const span = Math.max(maxX - minX, 1);
    const mapX = x => 10 + ((x - minX) / span) * (w - 20);
    const mapY = lane => midY + lane * laneH;

    return {
      nodes: layout.nodes.map(n => ({
        ...n,
        sx: mapX(n.x),
        sy: mapY(n.lane)
      })),
      edges: layout.edges.map(e => {
        const a = layout.nodes[e.fromIndex];
        const b = layout.nodes[e.toIndex];
        return {
          ...e,
          x1: mapX(a.x),
          y1: mapY(a.lane),
          x2: mapX(b.x),
          y2: mapY(b.lane)
        };
      })
    };
  }, [commits]);

  return (
    <svg
      className="gt-sparkline"
      viewBox="0 0 240 48"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {preview.edges.map((e, idx) => {
        const cx = (e.x1 + e.x2) / 2;
        const d =
          Math.abs(e.y1 - e.y2) < 0.5
            ? `M ${e.x1} ${e.y1} L ${e.x2} ${e.y2}`
            : `M ${e.x1} ${e.y1} C ${cx} ${e.y1}, ${cx} ${e.y2}, ${e.x2} ${e.y2}`;
        return (
          <path
            key={idx}
            d={d}
            fill="none"
            stroke={e.isMainEdge ? "#f5ebd6" : accent || e.color}
            strokeOpacity={e.isMainEdge ? 0.72 : 0.65}
            strokeWidth={e.isMainEdge ? 1.6 : 1.2}
          />
        );
      })}
      {preview.nodes.map(n => (
        <circle
          key={n.sha}
          cx={n.sx}
          cy={n.sy}
          r={n.isMerge ? 3 : 1.7}
          fill={
            n.isMerge
              ? "#0a0b0e"
              : n.isMain
              ? "#f5ebd6"
              : accent || n.authorColor
          }
          stroke={n.isMerge ? "#f5ebd6" : "none"}
          strokeWidth={n.isMerge ? 1.4 : 0}
        />
      ))}
    </svg>
  );
}

function cubicPoint(p0, p1, p2, p3, t) {
  const mt = 1 - t;
  return (
    mt * mt * mt * p0 +
    3 * mt * mt * t * p1 +
    3 * mt * t * t * p2 +
    t * t * t * p3
  );
}

export default function GitTimelineSection() {
  const initialSelectionOpen =
    typeof window !== "undefined" &&
    window.location.hash.toLowerCase() === "#selection";

  const [repos, setRepos] = useState(gitTimelineCatalog);
  const [selectedRepoId, setSelectedRepoId] = useState(
    gitTimelineCatalog[0].id
  );
  const [viewMode, setViewMode] = useState(
    initialSelectionOpen ? "selection" : "stage"
  );
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [autoCamera, setAutoCamera] = useState(true);
  const [fitAll, setFitAll] = useState(false);
  const [eventsOpen, setEventsOpen] = useState(false);
  const [showAllCommits, setShowAllCommits] = useState(false);
  const [playhead, setPlayhead] = useState(0);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [liveInput, setLiveInput] = useState("");
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveError, setLiveError] = useState("");

  const canvasRef = useRef(null);
  const stageWrapRef = useRef(null);
  const cameraXRef = useRef(0);
  const panOffsetRef = useRef(0);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragBasePanRef = useRef(0);
  const screenNodesRef = useRef([]);
  const playheadRef = useRef(0);

  const activeRepo = useMemo(
    () => repos.find(r => r.id === selectedRepoId) || repos[0],
    [repos, selectedRepoId]
  );

  const layout = useMemo(
    () => buildDagLayout(activeRepo.commits || []),
    [activeRepo]
  );

  const maxIndex = Math.max(layout.nodes.length - 1, 0);
  const activeIdx = Math.min(Math.floor(playhead), maxIndex);
  const activeNode = layout.nodes[activeIdx] || null;

  // Deep-link support for #selection or #gittimeline
  useEffect(() => {
    const syncHash = () => {
      const h = window.location.hash.toLowerCase();
      if (h === "#selection") {
        setViewMode("selection");
        const el = document.getElementById("gittimeline");
        if (el) el.scrollIntoView({behavior: "smooth"});
      }
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  // Reset playhead cleanly when switching repos
  useEffect(() => {
    const startIdx = Math.min(Math.floor(layout.nodes.length * 0.28), maxIndex);
    playheadRef.current = startIdx;
    setPlayhead(startIdx);
    panOffsetRef.current = 0;
    setHoveredNode(null);
  }, [activeRepo.id, layout.nodes.length, maxIndex]);

  // Smooth requestAnimationFrame playback loop
  useEffect(() => {
    if (viewMode !== "stage" || !isPlaying || maxIndex <= 0) return undefined;
    let rafId = null;
    let lastTs = null;
    // Base pacing: ~1.8 commits/sec at 1x speed
    const step = ts => {
      if (lastTs !== null) {
        const dt = Math.min((ts - lastTs) / 1000, 0.1);
        const next = playheadRef.current + dt * 1.8 * speed;
        if (next >= maxIndex) {
          playheadRef.current = maxIndex;
          setPlayhead(maxIndex);
          setIsPlaying(false);
          return;
        }
        playheadRef.current = next;
        setPlayhead(next);
      }
      lastTs = ts;
      rafId = window.requestAnimationFrame(step);
    };
    rafId = window.requestAnimationFrame(step);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [viewMode, isPlaying, speed, maxIndex]);

  const jumpTo = useCallback(
    idx => {
      const clamped = Math.max(0, Math.min(idx, maxIndex));
      playheadRef.current = clamped;
      setPlayhead(clamped);
    },
    [maxIndex]
  );

  const togglePlay = useCallback(() => {
    if (playheadRef.current >= maxIndex - 0.01) {
      playheadRef.current = 0;
      setPlayhead(0);
      setIsPlaying(true);
    } else {
      setIsPlaying(prev => !prev);
    }
  }, [maxIndex]);

  const stepEvent = useCallback(
    dir => {
      const evIndices = layout.events.map(e => e.index);
      if (evIndices.length === 0) {
        jumpTo(activeIdx + dir);
        return;
      }
      if (dir > 0) {
        const nextEv = evIndices.find(i => i > activeIdx);
        jumpTo(nextEv !== undefined ? nextEv : maxIndex);
      } else {
        const prevEv = [...evIndices].reverse().find(i => i < activeIdx);
        jumpTo(prevEv !== undefined ? prevEv : 0);
      }
    },
    [layout.events, activeIdx, jumpTo, maxIndex]
  );

  // Canvas2D high-DPI DAG renderer
  useEffect(() => {
    if (viewMode !== "stage") return undefined;
    const canvas = canvasRef.current;
    const wrap = stageWrapRef.current;
    if (!canvas || !wrap) return undefined;

    const draw = () => {
      const rect = wrap.getBoundingClientRect();
      const width = Math.max(320, Math.floor(rect.width));
      const height = Math.max(290, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Deep obsidian theatrical stage backdrop
      const bgGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.45,
        20,
        width * 0.5,
        height * 0.5,
        width * 0.75
      );
      bgGrad.addColorStop(0, "#12151e");
      bgGrad.addColorStop(1, "#090a0e");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      const {nodes, edges, maxLaneAbs, totalWidth} = layout;
      if (nodes.length === 0) {
        ctx.restore();
        return;
      }

      const centerY = height * 0.52;
      const laneSpacing = Math.min(
        46,
        Math.max(26, (height * 0.34) / Math.max(maxLaneAbs, 1))
      );

      // Compute camera transform: either Fit All or Smooth Auto-Pan
      const curIdxFloor = Math.min(Math.floor(playhead), nodes.length - 1);
      const curIdxCeil = Math.min(curIdxFloor + 1, nodes.length - 1);
      const frac = playhead - curIdxFloor;
      const headWorldX =
        nodes[curIdxFloor].x +
        (nodes[curIdxCeil].x - nodes[curIdxFloor].x) * frac;

      let scaleX = 1;
      let offsetX = 0;

      if (fitAll) {
        scaleX = Math.min(1.05, (width - 64) / Math.max(totalWidth, 1));
        const drawnW = totalWidth * scaleX;
        offsetX = (width - drawnW) / 2;
      } else {
        const targetCamX = Math.max(
          0,
          Math.min(headWorldX - width * 0.62, Math.max(0, totalWidth - width))
        );
        if (autoCamera && !isDraggingRef.current) {
          cameraXRef.current += (targetCamX - cameraXRef.current) * 0.16;
          panOffsetRef.current = 0;
        }
        const effectiveCam = Math.max(
          -60,
          Math.min(
            cameraXRef.current + panOffsetRef.current,
            Math.max(0, totalWidth - width + 60)
          )
        );
        offsetX = -effectiveCam;
      }

      const toScreenX = wx => wx * scaleX + offsetX;
      const toScreenY = lane => centerY + lane * laneSpacing;

      // 2. Subtle horizontal stage rails & month markers
      ctx.strokeStyle = "rgba(245, 235, 214, 0.045)";
      ctx.lineWidth = 1;
      for (let l = -maxLaneAbs; l <= maxLaneAbs; l += 1) {
        const y = toScreenY(l);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Month milestone ticks along bottom of stage
      let lastMonth = "";
      ctx.font = '500 10px "SFMono-Regular", ui-monospace, Menlo, monospace';
      ctx.textAlign = "center";
      nodes.forEach(n => {
        if (n.monthShort && n.monthShort !== lastMonth) {
          lastMonth = n.monthShort;
          const sx = toScreenX(n.x);
          if (sx > 28 && sx < width - 28) {
            ctx.strokeStyle = "rgba(245, 235, 214, 0.06)";
            ctx.beginPath();
            ctx.moveTo(sx, 26);
            ctx.lineTo(sx, height - 26);
            ctx.stroke();

            ctx.fillStyle = "rgba(235, 228, 209, 0.36)";
            ctx.fillText(n.monthShort, sx, height - 10);
          }
        }
      });

      // 3. Draw DAG edges (future ghost track + active glowing path + spark)
      const drawEdgeCurve = (x1, y1, x2, y2, progress) => {
        const cx = (x1 + x2) / 2;
        if (progress >= 0.999) {
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          if (Math.abs(y1 - y2) < 0.5) {
            ctx.lineTo(x2, y2);
          } else {
            ctx.bezierCurveTo(cx, y1, cx, y2, x2, y2);
          }
          ctx.stroke();
          return {px: x2, py: y2};
        }

        // Sample partial Bezier up to `progress`
        const steps = 16;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        let px = x1;
        let py = y1;
        for (let s = 1; s <= steps; s += 1) {
          const t = (s / steps) * progress;
          px = cubicPoint(x1, cx, cx, x2, t);
          py = cubicPoint(y1, y1, y2, y2, t);
          ctx.lineTo(px, py);
        }
        ctx.stroke();
        return {px, py};
      };

      const activeSparks = [];

      edges.forEach(edge => {
        const a = nodes[edge.fromIndex];
        const b = nodes[edge.toIndex];
        const x1 = toScreenX(a.x);
        const y1 = toScreenY(a.lane);
        const x2 = toScreenX(b.x);
        const y2 = toScreenY(b.lane);
        if (Math.max(x1, x2) < -40 || Math.min(x1, x2) > width + 40) return;

        // Always render faint ghost track for full repository silhouette
        ctx.save();
        ctx.strokeStyle = edge.isMainEdge
          ? "rgba(245, 235, 214, 0.12)"
          : "rgba(148, 163, 184, 0.11)";
        ctx.lineWidth = edge.isMainEdge ? 1.5 : 1.1;
        ctx.setLineDash([4, 5]);
        drawEdgeCurve(x1, y1, x2, y2, 1);
        ctx.restore();

        // Active lit portion up to current playhead
        if (edge.toIndex <= curIdxFloor) {
          ctx.save();
          ctx.strokeStyle = edge.isMainEdge ? "#f5ebd6" : edge.color;
          ctx.globalAlpha = edge.isMainEdge ? 0.92 : 0.8;
          ctx.lineWidth = edge.isMainEdge ? 2.6 : 2.0;
          if (edge.isMainEdge) {
            ctx.shadowColor = "rgba(245, 235, 214, 0.32)";
            ctx.shadowBlur = 8;
          }
          drawEdgeCurve(x1, y1, x2, y2, 1);
          ctx.restore();
        } else if (
          edge.toIndex === curIdxCeil &&
          edge.fromIndex <= curIdxFloor &&
          frac > 0.01
        ) {
          ctx.save();
          ctx.strokeStyle = edge.isMainEdge ? "#f5ebd6" : edge.color;
          ctx.lineWidth = edge.isMainEdge ? 2.8 : 2.2;
          ctx.shadowColor = edge.isMainEdge ? "#f5ebd6" : edge.color;
          ctx.shadowBlur = 10;
          const tip = drawEdgeCurve(x1, y1, x2, y2, frac);
          ctx.restore();
          activeSparks.push({
            x: tip.px,
            y: tip.py,
            color: b.authorColor
          });
        }
      });

      // 4. Draw commit nodes, merge rings, tags, and collect hit targets
      const hitList = [];
      nodes.forEach(node => {
        const sx = toScreenX(node.x);
        const sy = toScreenY(node.lane);
        if (sx < -30 || sx > width + 30) return;

        const isReached = node.index <= curIdxFloor;
        const isCurrent = node.index === curIdxFloor;
        const isHovered = hoveredNode && hoveredNode.index === node.index;

        hitList.push({node, sx, sy});

        if (!isReached) {
          // Future ghost commit node
          ctx.beginPath();
          ctx.arc(sx, sy, node.isMerge ? 4.5 : 2.6, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(148, 163, 184, 0.22)";
          ctx.fill();
          return;
        }

        // Active commit glow for current head
        if (isCurrent || isHovered) {
          const halo = ctx.createRadialGradient(sx, sy, 2, sx, sy, 22);
          halo.addColorStop(
            0,
            node.isMain ? "rgba(245, 235, 214, 0.55)" : `${node.authorColor}99`
          );
          halo.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(sx, sy, 22, 0, Math.PI * 2);
          ctx.fill();
        }

        if (node.isMerge) {
          // Iconic sized Merge Ring with spoke indicators
          const ringR = Math.min(
            12,
            7.5 + Math.log2(node.convergeCount + 1) * 1.8
          );
          ctx.save();
          ctx.beginPath();
          ctx.arc(sx, sy, ringR, 0, Math.PI * 2);
          ctx.fillStyle = "#0b0d12";
          ctx.fill();
          ctx.lineWidth = isCurrent ? 2.6 : 2.0;
          ctx.strokeStyle = "#f5ebd6";
          ctx.shadowColor = "rgba(245, 235, 214, 0.45)";
          ctx.shadowBlur = isCurrent ? 12 : 5;
          ctx.stroke();

          // Inner spoke ring
          ctx.beginPath();
          ctx.arc(sx, sy, ringR * 0.45, 0, Math.PI * 2);
          ctx.fillStyle = node.authorColor;
          ctx.fill();
          ctx.restore();

          // Show convergence annotation when current or hovered
          if (isCurrent || isHovered) {
            const label =
              node.convergeCount === 1
                ? "1 branch commit converges"
                : `${node.convergeCount} commits converge`;
            ctx.font =
              '600 10px "SFMono-Regular", ui-monospace, Menlo, monospace';
            const tw = ctx.measureText(label).width;
            const bx = sx - tw / 2 - 7;
            const by = sy - ringR - 26;
            ctx.fillStyle = "rgba(17, 19, 24, 0.92)";
            ctx.strokeStyle = "rgba(245, 235, 214, 0.35)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(bx, by, tw + 14, 18, 9);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#f5ebd6";
            ctx.textAlign = "center";
            ctx.fillText(label, sx, by + 12.5);
          }
        } else {
          // Standard main or branch node
          const r = isCurrent ? 6 : node.isMain ? 4.4 : 4.0;
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.fillStyle = node.isMain ? "#f5ebd6" : node.authorColor;
          ctx.fill();
          if (isCurrent || isHovered) {
            ctx.lineWidth = 2;
            ctx.strokeStyle = "#0a0b0e";
            ctx.stroke();
          }
        }

        // Tag pill above tagged commits
        if (node.tags.length > 0) {
          const tagText = node.tags[0];
          ctx.font =
            '600 10px "SFMono-Regular", ui-monospace, Menlo, monospace';
          const tw = ctx.measureText(tagText).width;
          ctx.fillStyle = "rgba(245, 158, 11, 0.18)";
          ctx.strokeStyle = "rgba(245, 158, 11, 0.65)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(sx - tw / 2 - 6, sy - 27, tw + 12, 16, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#fbbf24";
          ctx.textAlign = "center";
          ctx.fillText(tagText, sx, sy - 15.5);
        }
      });

      // 5. Draw moving contributor sparks along active incoming edge
      activeSparks.forEach(sp => {
        const sparkGlow = ctx.createRadialGradient(
          sp.x,
          sp.y,
          1,
          sp.x,
          sp.y,
          14
        );
        sparkGlow.addColorStop(0, "#ffffff");
        sparkGlow.addColorStop(0.35, sp.color);
        sparkGlow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = sparkGlow;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 14, 0, Math.PI * 2);
        ctx.fill();
      });

      screenNodesRef.current = hitList;
      ctx.restore();
    };

    draw();
    const ro =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(draw) : null;
    if (ro) ro.observe(wrap);
    return () => {
      if (ro) ro.disconnect();
    };
  }, [viewMode, layout, playhead, autoCamera, fitAll, hoveredNode]);

  // Pointer hover, click-to-jump, and drag-to-pan on the Canvas2D stage
  const handleCanvasMouseMove = e => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    if (isDraggingRef.current && !fitAll) {
      const dx = e.clientX - dragStartXRef.current;
      panOffsetRef.current = dragBasePanRef.current - dx;
      setPlayhead(p => p + 0.000001 - 0.000001); // trigger redraw cleanly
      return;
    }

    let closest = null;
    let bestDist = 18;
    screenNodesRef.current.forEach(item => {
      const dist = Math.hypot(item.sx - mx, item.sy - my);
      if (dist < bestDist) {
        bestDist = dist;
        closest = item;
      }
    });
    setHoveredNode(
      closest ? {...closest.node, sx: closest.sx, sy: closest.sy} : null
    );
  };

  const handleCanvasMouseDown = e => {
    if (hoveredNode) {
      jumpTo(hoveredNode.index);
      return;
    }
    if (!fitAll) {
      isDraggingRef.current = true;
      dragStartXRef.current = e.clientX;
      dragBasePanRef.current = panOffsetRef.current;
      setAutoCamera(false);
    }
  };

  const handleCanvasMouseUp = () => {
    isDraggingRef.current = false;
  };

  const handleSelectRepo = repoId => {
    setSelectedRepoId(repoId);
    setViewMode("stage");
    setEventsOpen(false);
    setIsPlaying(true);
  };

  const handleLoadLiveRepo = async e => {
    e.preventDefault();
    if (!liveInput.trim()) return;
    setLiveLoading(true);
    setLiveError("");
    try {
      const fetched = await fetchLiveGitHubRepo(liveInput);
      setRepos(prev => {
        const filtered = prev.filter(r => r.id !== fetched.id);
        return [fetched, ...filtered];
      });
      setSelectedRepoId(fetched.id);
      setViewMode("stage");
      setIsPlaying(true);
      setLiveInput("");
    } catch (err) {
      setLiveError(err.message || "Failed to load repository from GitHub.");
    } finally {
      setLiveLoading(false);
    }
  };

  const handleDownloadTranscript = () => {
    const text = buildTranscript(activeRepo, layout);
    const blob = new Blob([text], {type: "text/plain;charset=utf-8"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeRepo.repo}-gittimeline-transcript.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Keyboard shortcuts when section is focused
  const handleKeyDown = e => {
    if (
      e.target &&
      (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")
    ) {
      return;
    }
    if (e.key === " " && viewMode === "stage") {
      e.preventDefault();
      togglePlay();
    } else if ((e.key === "e" || e.key === "E") && viewMode === "stage") {
      e.preventDefault();
      setEventsOpen(prev => !prev);
    } else if (e.key === "ArrowRight" && viewMode === "stage") {
      e.preventDefault();
      setIsPlaying(false);
      jumpTo(activeIdx + 1);
    } else if (e.key === "ArrowLeft" && viewMode === "stage") {
      e.preventDefault();
      setIsPlaying(false);
      jumpTo(activeIdx - 1);
    }
  };

  const drawerItems = useMemo(() => {
    if (showAllCommits) {
      return layout.nodes.map(n => ({
        kind: n.tags.length
          ? "Tag"
          : n.isMerge
          ? "Merge"
          : n.isMain
          ? "Main"
          : "Branch",
        index: n.index,
        sha: n.sha,
        dateLabel: n.dateLabel,
        title: n.message,
        meta: `@${n.author}`
      }));
    }
    return layout.events;
  }, [showAllCommits, layout.nodes, layout.events]);

  return (
    <section
      id="gittimeline"
      className="section gt-section"
      tabIndex={-1}
      onKeyDown={handleKeyDown}
    >
      <div className="container">
        <div className="gt-heading-wrap">
          <span className="gt-kicker">INTERACTIVE DAG VISUALIZER</span>
          <h2 className="section-title gt-main-title">GitTimeline</h2>
          <p className="gt-subtitle">
            The repository is the score, the DAG is the stage, contributors are
            the motion. Explore pre-built commit histories across my research
            &amp; open-source repos — or visualize any public GitHub repository
            live in the browser.
          </p>
        </div>

        <div className="gt-cinema-shell">
          {/* Top Cinema Bar */}
          <div className="gt-topbar">
            <div className="gt-topbar-left">
              <button
                type="button"
                className={`gt-ctrl-btn ${
                  viewMode === "selection" ? "is-ivory" : ""
                }`}
                onClick={() => {
                  setViewMode(prev =>
                    prev === "selection" ? "stage" : "selection"
                  );
                  setEventsOpen(false);
                }}
              >
                {viewMode === "selection" ? "← Back to Stage" : "← Selection"}
              </button>
              <span className="gt-brand-mark">GitTimeline</span>
              <span className="gt-divider">/</span>
              <span className="gt-repo-slug">{activeRepo.fullName}</span>
              <span className="gt-span-pill">
                {activeRepo.stats.commits} commits · {activeRepo.stats.merges}{" "}
                merges
              </span>
            </div>

            <div className="gt-topbar-right">
              {viewMode === "stage" && (
                <>
                  <button
                    type="button"
                    className={`gt-ctrl-btn ${fitAll ? "is-active" : ""}`}
                    onClick={() => {
                      setFitAll(prev => !prev);
                      setAutoCamera(true);
                    }}
                    title="Toggle Fit All overview vs Auto-pan camera"
                  >
                    {fitAll ? "Fit All" : autoCamera ? "Auto-Cam" : "Free Pan"}
                  </button>
                  <button
                    type="button"
                    className={`gt-ctrl-btn ${eventsOpen ? "is-ivory" : ""}`}
                    onClick={() => setEventsOpen(prev => !prev)}
                  >
                    Events (E)
                  </button>
                </>
              )}
              <a
                className="gt-ctrl-btn"
                href={activeRepo.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub ↗
              </a>
            </div>
          </div>

          {viewMode === "selection" ? (
            /* SELECTION SHELF MODE (#selection) */
            <div className="gt-selection-view" id="selection">
              <div className="gt-selection-header">
                <div>
                  <span className="gt-small-caps">
                    SELECTION · READY TO WATCH
                  </span>
                  <h3 className="gt-selection-title">
                    Pre-built Repository Snapshots
                  </h3>
                  <p className="gt-selection-desc">
                    Compiled directly from real Git history — zero GitHub API
                    calls required. Pick a project below or load any public
                    repository live.
                  </p>
                </div>
              </div>

              {/* Live public GitHub repo loader */}
              <form className="gt-live-form" onSubmit={handleLoadLiveRepo}>
                <input
                  type="text"
                  className="gt-live-input"
                  value={liveInput}
                  onChange={e => setLiveInput(e.target.value)}
                  placeholder="Load any public GitHub repo (e.g. huggingface/peft or jesdga95/basalt)"
                  aria-label="Public GitHub repository owner/repo"
                />
                <button
                  type="submit"
                  className="gt-ctrl-btn is-ivory"
                  disabled={liveLoading}
                >
                  {liveLoading ? "Loading DAG..." : "Visualize Live →"}
                </button>
              </form>
              <div className="gt-quick-examples">
                <span>Try live:</span>
                {[
                  "huggingface/peft",
                  "jesdga95/basalt",
                  "christopherohit/KSE-2023"
                ].map(sample => (
                  <button
                    key={sample}
                    type="button"
                    className="gt-sample-chip"
                    onClick={() => setLiveInput(sample)}
                  >
                    {sample}
                  </button>
                ))}
              </div>
              {liveError && <p className="gt-live-error">{liveError}</p>}

              {/* Pre-built Repository Cards */}
              <div className="gt-shelf-grid">
                {repos.map(repo => (
                  <button
                    key={repo.id}
                    type="button"
                    className={`gt-repo-card ${
                      repo.id === activeRepo.id ? "is-selected" : ""
                    }`}
                    onClick={() => handleSelectRepo(repo.id)}
                  >
                    <div className="gt-repo-card-top">
                      <span className="gt-lang-pill">{repo.language}</span>
                      <span className="gt-range-text">{repo.dateRange}</span>
                    </div>
                    <h4 className="gt-repo-card-title">{repo.title}</h4>
                    <p className="gt-repo-card-slug">{repo.fullName}</p>
                    <p className="gt-repo-card-desc">{repo.tagline}</p>

                    <RepoDagSparkline
                      commits={repo.commits}
                      accent={repo.accent}
                    />

                    <div className="gt-repo-card-footer">
                      <span>
                        {repo.stats.commits} commits · {repo.stats.merges}{" "}
                        merges
                      </span>
                      <span className="gt-watch-cta">Watch DAG →</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* STAGE PLAYBACK MODE */
            <div className="gt-stage-container">
              {/* Quick repo switcher strip */}
              <div className="gt-quick-strip">
                {repos.map(repo => (
                  <button
                    key={repo.id}
                    type="button"
                    className={`gt-repo-tab ${
                      repo.id === activeRepo.id ? "is-active" : ""
                    }`}
                    onClick={() => handleSelectRepo(repo.id)}
                  >
                    <span
                      className="gt-dot"
                      style={{backgroundColor: repo.accent}}
                    />
                    {repo.repo}
                  </button>
                ))}
              </div>

              {/* Live Commit Ticker */}
              {activeNode && (
                <div className="gt-ticker">
                  <span className="gt-sha-chip">{activeNode.sha}</span>
                  <span
                    className={`gt-kind-badge ${
                      activeNode.isMerge
                        ? "is-merge"
                        : activeNode.tags.length
                        ? "is-tag"
                        : activeNode.isMain
                        ? "is-main"
                        : "is-branch"
                    }`}
                  >
                    {activeNode.tags.length
                      ? `TAG · ${activeNode.tags[0]}`
                      : activeNode.isMerge
                      ? `MERGE · ${activeNode.parentCount}P`
                      : activeNode.isMain
                      ? "MAIN"
                      : "BRANCH"}
                  </span>
                  <span className="gt-ticker-msg">{activeNode.message}</span>
                  <span className="gt-ticker-meta">
                    <span
                      className="gt-dot"
                      style={{backgroundColor: activeNode.authorColor}}
                    />
                    @{activeNode.author} · {activeNode.dateLabel}
                  </span>
                </div>
              )}

              {/* Canvas2D Stage + Slide-Over Events Drawer */}
              <div className="gt-canvas-wrap" ref={stageWrapRef}>
                <canvas
                  ref={canvasRef}
                  className="gt-canvas"
                  onMouseMove={handleCanvasMouseMove}
                  onMouseDown={handleCanvasMouseDown}
                  onMouseUp={handleCanvasMouseUp}
                  onMouseLeave={() => {
                    isDraggingRef.current = false;
                    setHoveredNode(null);
                  }}
                />

                {/* Legend overlay */}
                <div className="gt-legend" aria-hidden="true">
                  <span className="gt-legend-item">
                    <span className="gt-legend-line is-ivory" /> First-parent
                    trunk
                  </span>
                  <span className="gt-legend-item">
                    <span className="gt-legend-ring" /> Merge ring
                  </span>
                  <span className="gt-legend-item">
                    <span className="gt-legend-dot" /> Branch / spark
                  </span>
                </div>

                {/* Hover Tooltip */}
                {hoveredNode && (
                  <div
                    className="gt-tooltip"
                    style={{
                      left: `${Math.min(
                        Math.max(hoveredNode.sx, 110),
                        (stageWrapRef.current
                          ? stageWrapRef.current.clientWidth
                          : 700) - 140
                      )}px`,
                      top: `${Math.max(hoveredNode.sy - 68, 12)}px`
                    }}
                  >
                    <div className="gt-tooltip-head">
                      <code>{hoveredNode.sha}</code>
                      <span>{hoveredNode.dateLabel}</span>
                    </div>
                    <div className="gt-tooltip-msg">{hoveredNode.message}</div>
                    <div className="gt-tooltip-author">
                      @{hoveredNode.author} · click to jump
                    </div>
                  </div>
                )}

                {/* Slide-over Events Drawer */}
                {eventsOpen && (
                  <div
                    className="gt-events-drawer"
                    role="dialog"
                    aria-label="Repository timeline events"
                  >
                    <div className="gt-drawer-header">
                      <div>
                        <span className="gt-small-caps">EVENTS</span>
                        <span className="gt-drawer-count">
                          {drawerItems.length} entries
                        </span>
                      </div>
                      <button
                        type="button"
                        className="gt-ctrl-btn"
                        onClick={() => setEventsOpen(false)}
                      >
                        ✕
                      </button>
                    </div>

                    <div className="gt-drawer-controls">
                      <label className="gt-checkbox-label">
                        <input
                          type="checkbox"
                          checked={showAllCommits}
                          onChange={e => setShowAllCommits(e.target.checked)}
                        />
                        Show every commit ({layout.nodes.length})
                      </label>
                      <button
                        type="button"
                        className="gt-link-btn"
                        onClick={handleDownloadTranscript}
                      >
                        Download transcript
                      </button>
                    </div>

                    <div className="gt-drawer-list">
                      {drawerItems.map(item => (
                        <button
                          key={`${item.kind}-${item.index}`}
                          type="button"
                          className={`gt-event-row ${
                            item.index === activeIdx ? "is-current" : ""
                          }`}
                          onClick={() => {
                            jumpTo(item.index);
                            setIsPlaying(false);
                          }}
                        >
                          <div className="gt-event-top">
                            <span
                              className={`gt-event-pill is-${item.kind.toLowerCase()}`}
                            >
                              {item.kind}
                            </span>
                            <code className="gt-event-sha">{item.sha}</code>
                            <span className="gt-event-date">
                              {item.dateLabel}
                            </span>
                          </div>
                          <div className="gt-event-title">{item.title}</div>
                          <div className="gt-event-meta">{item.meta}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Transport & Scrubber Bar */}
              <div className="gt-transport">
                <div className="gt-date-readout">
                  <span className="gt-small-caps">
                    {activeNode ? activeNode.monthLabel : "READY"}
                  </span>
                  <span className="gt-counter">
                    {activeIdx + 1} / {layout.nodes.length}
                  </span>
                </div>

                {/* Scrubber with beat dots */}
                <div className="gt-scrubber-wrap">
                  <div className="gt-beat-track" aria-hidden="true">
                    {layout.nodes.map(n => {
                      const pct = maxIndex > 0 ? (n.index / maxIndex) * 100 : 0;
                      if (
                        !n.isMerge &&
                        !n.tags.length &&
                        layout.nodes.length > 35 &&
                        n.index % 2 !== 0
                      ) {
                        return null;
                      }
                      return (
                        <span
                          key={n.sha}
                          className={`gt-beat-dot ${
                            n.isMerge || n.tags.length ? "is-major" : ""
                          } ${n.index <= activeIdx ? "is-passed" : ""}`}
                          style={{left: `${pct}%`}}
                        />
                      );
                    })}
                  </div>
                  <input
                    type="range"
                    className="gt-scrubber"
                    min={0}
                    max={maxIndex}
                    step={0.05}
                    value={playhead}
                    aria-label="Timeline playhead"
                    onChange={e => {
                      setIsPlaying(false);
                      jumpTo(parseFloat(e.target.value));
                    }}
                  />
                </div>

                {/* Transport buttons + speed */}
                <div className="gt-transport-controls">
                  <button
                    type="button"
                    className="gt-ctrl-btn"
                    title="Jump to start"
                    onClick={() => {
                      setIsPlaying(false);
                      jumpTo(0);
                    }}
                  >
                    |&lt;
                  </button>
                  <button
                    type="button"
                    className="gt-ctrl-btn"
                    title="Previous event"
                    onClick={() => {
                      setIsPlaying(false);
                      stepEvent(-1);
                    }}
                  >
                    &lt;
                  </button>
                  <button
                    type="button"
                    className="gt-ctrl-btn is-ivory gt-play-btn"
                    onClick={togglePlay}
                  >
                    {isPlaying ? "Pause" : "Play"}
                  </button>
                  <button
                    type="button"
                    className="gt-ctrl-btn"
                    title="Next event"
                    onClick={() => {
                      setIsPlaying(false);
                      stepEvent(1);
                    }}
                  >
                    &gt;
                  </button>
                  <button
                    type="button"
                    className="gt-ctrl-btn"
                    title="Jump to latest"
                    onClick={() => {
                      setIsPlaying(false);
                      jumpTo(maxIndex);
                    }}
                  >
                    &gt;|
                  </button>

                  <div
                    className="gt-speed-group"
                    role="group"
                    aria-label="Playback speed"
                  >
                    {SPEEDS.map(s => (
                      <button
                        key={s}
                        type="button"
                        className={`gt-speed-btn ${
                          speed === s ? "is-active" : ""
                        }`}
                        onClick={() => setSpeed(s)}
                      >
                        {s}×
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
