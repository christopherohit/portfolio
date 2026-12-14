// Pure Git commit DAG layout, choreography, and live GitHub REST fetcher
// for the interactive GitTimeline stage.

const CONTRIBUTOR_PALETTE = [
  "#f59e0b", // warm amber
  "#38bdf8", // crisp sky
  "#fb7185", // coral rose
  "#34d399", // emerald
  "#a78bfa", // violet
  "#2dd4bf", // teal
  "#fb923c", // tangerine
  "#60a5fa" // bright blue
];

const MONTHS_SHORT = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC"
];

const MONTHS_FULL = [
  "JANUARY",
  "FEBRUARY",
  "MARCH",
  "APRIL",
  "MAY",
  "JUNE",
  "JULY",
  "AUGUST",
  "SEPTEMBER",
  "OCTOBER",
  "NOVEMBER",
  "DECEMBER"
];

export function formatMonthYear(isoDate, full = true) {
  if (!isoDate) return "";
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate.slice(0, 7);
  const arr = full ? MONTHS_FULL : MONTHS_SHORT;
  return `${arr[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export function formatDateShort(isoDate) {
  if (!isoDate) return "";
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate.slice(0, 10);
  const mon = MONTHS_SHORT[d.getUTCMonth()];
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${mon} ${day}, ${d.getUTCFullYear()}`;
}

/**
 * Reconstruct a balanced first-parent trunk + signed branch lanes from a
 * chronological array of commits (`oldest -> newest`).
 */
export function buildDagLayout(commits) {
  if (!commits || commits.length === 0) {
    return {
      nodes: [],
      edges: [],
      events: [],
      contributors: [],
      maxLaneAbs: 1,
      totalWidth: 600
    };
  }

  const indexBySha = new Map();
  commits.forEach((c, idx) => {
    indexBySha.set(c.sha, idx);
  });

  // 1. Identify first-parent main trunk walking backward from HEAD
  const mainSet = new Set();
  let cursor = commits.length - 1;
  let guard = 0;
  while (
    cursor !== undefined &&
    !mainSet.has(cursor) &&
    guard <= commits.length
  ) {
    mainSet.add(cursor);
    guard += 1;
    const parents = commits[cursor].parents || [];
    if (parents.length === 0) break;
    const nextIdx = indexBySha.get(parents[0]);
    if (nextIdx === undefined) break;
    cursor = nextIdx;
  }

  // Track children so we know when a branch lane closes
  const childrenByIdx = commits.map(() => []);
  commits.forEach((c, idx) => {
    (c.parents || []).forEach(pSha => {
      const pIdx = indexBySha.get(pSha);
      if (pIdx !== undefined) {
        childrenByIdx[pIdx].push(idx);
      }
    });
  });

  // 2. Assign contributor colors deterministically
  const contributorColor = new Map();
  const contributorCounts = new Map();
  commits.forEach(c => {
    const name = c.author || "author";
    contributorCounts.set(name, (contributorCounts.get(name) || 0) + 1);
    if (!contributorColor.has(name)) {
      contributorColor.set(
        name,
        CONTRIBUTOR_PALETTE[contributorColor.size % CONTRIBUTOR_PALETTE.length]
      );
    }
  });

  // 3. Assign signed lanes: lane 0 = ivory first-parent trunk;
  //    non-main commits alternate +1, -1, +2, -2, +3, -3 reusing freed lanes.
  const laneOrder = [1, -1, 2, -2, 3, -3, 4, -4];
  const activeLaneOwner = new Map(); // lane -> last node index occupying it
  const nodeLane = new Array(commits.length).fill(0);
  let maxLaneAbs = 1;

  // Compute merge convergence sizes (branch commits reachable exclusively via 2nd+ parent)
  const convergeSizeByIdx = new Array(commits.length).fill(0);

  commits.forEach((c, idx) => {
    if (mainSet.has(idx)) {
      nodeLane[idx] = 0;
      // Free lanes of merged non-main parents
      if ((c.parents || []).length > 1) {
        let converged = 0;
        const visited = new Set();
        const stack = [];
        c.parents.slice(1).forEach(pSha => {
          const pIdx = indexBySha.get(pSha);
          if (pIdx !== undefined) stack.push(pIdx);
        });
        while (stack.length > 0 && visited.size < 64) {
          const cur = stack.pop();
          if (visited.has(cur) || mainSet.has(cur)) continue;
          visited.add(cur);
          converged += 1;
          (commits[cur].parents || []).forEach(gpSha => {
            const gpIdx = indexBySha.get(gpSha);
            if (gpIdx !== undefined && !mainSet.has(gpIdx)) {
              stack.push(gpIdx);
            }
          });
        }
        convergeSizeByIdx[idx] = Math.max(converged, c.parents.length - 1);

        c.parents.slice(1).forEach(pSha => {
          const pIdx = indexBySha.get(pSha);
          if (pIdx !== undefined && nodeLane[pIdx] !== 0) {
            const lane = nodeLane[pIdx];
            const stillHasFutureChild = childrenByIdx[pIdx].some(
              ch => ch > idx && !mainSet.has(ch)
            );
            if (!stillHasFutureChild && activeLaneOwner.get(lane) === pIdx) {
              activeLaneOwner.delete(lane);
            }
          }
        });
      }
      return;
    }

    // Non-main commit: inherit parent's non-zero lane if parent is still owner
    let assignedLane = null;
    const parents = c.parents || [];
    for (let i = 0; i < parents.length; i += 1) {
      const pIdx = indexBySha.get(parents[i]);
      if (pIdx !== undefined && nodeLane[pIdx] !== 0) {
        const candidate = nodeLane[pIdx];
        if (activeLaneOwner.get(candidate) === pIdx) {
          assignedLane = candidate;
          break;
        }
      }
    }

    if (assignedLane === null) {
      assignedLane =
        laneOrder.find(l => !activeLaneOwner.has(l)) ||
        (idx % 2 === 0 ? 3 : -3);
    }

    nodeLane[idx] = assignedLane;
    activeLaneOwner.set(assignedLane, idx);
    maxLaneAbs = Math.max(maxLaneAbs, Math.abs(assignedLane));
  });

  // 4. Horizontal spacing (X coordinates) with subtle breathing room on merges/tags
  const BASE_STEP = 58;
  const PADDING_X = 72;
  let runningX = PADDING_X;
  const nodes = commits.map((c, idx) => {
    const isMain = mainSet.has(idx);
    const parentIndices = (c.parents || [])
      .map(sha => indexBySha.get(sha))
      .filter(v => v !== undefined);
    const isMerge = (c.parents || []).length > 1;
    const hasTags = (c.tags || []).length > 0;

    if (idx > 0) {
      const extra = isMerge ? 18 : hasTags ? 12 : 0;
      runningX += BASE_STEP + extra;
    }

    const author = c.author || "author";
    return {
      index: idx,
      sha: c.sha,
      x: runningX,
      lane: nodeLane[idx],
      isMain,
      isMerge,
      parentCount: (c.parents || []).length,
      parentIndices,
      convergeCount: convergeSizeByIdx[idx],
      date: c.date,
      dateLabel: formatDateShort(c.date),
      monthLabel: formatMonthYear(c.date, true),
      monthShort: formatMonthYear(c.date, false),
      author,
      authorColor: contributorColor.get(author) || "#38bdf8",
      message: c.message || "(no commit message)",
      tags: c.tags || []
    };
  });

  // 5. Build directed DAG edges
  const edges = [];
  nodes.forEach(node => {
    if (node.parentIndices.length === 0 && node.index > 0 && node.isMain) {
      // Fallback visual link on shallow history boundaries
      const prevMain = [...nodes.slice(0, node.index)]
        .reverse()
        .find(n => n.isMain);
      if (prevMain) {
        edges.push({
          fromIndex: prevMain.index,
          toIndex: node.index,
          isMainEdge: true,
          isMergeEdge: false,
          color: "#f5ebd6"
        });
      }
      return;
    }

    node.parentIndices.forEach((pIdx, pPos) => {
      const parentNode = nodes[pIdx];
      const isMainEdge = node.isMain && parentNode.isMain && pPos === 0;
      const isMergeEdge = node.isMerge && pPos > 0;
      edges.push({
        fromIndex: pIdx,
        toIndex: node.index,
        isMainEdge,
        isMergeEdge,
        color: isMainEdge
          ? "#f5ebd6"
          : isMergeEdge
          ? parentNode.authorColor
          : node.authorColor
      });
    });
  });

  // 6. Curate notable timeline events for the slide-over Events drawer
  const events = [];
  nodes.forEach(node => {
    if (node.index === 0) {
      events.push({
        kind: "Root",
        index: node.index,
        sha: node.sha,
        dateLabel: node.dateLabel,
        title: node.message,
        meta: `Initial commit in window · @${node.author}`
      });
    } else if (node.tags.length > 0) {
      events.push({
        kind: "Tag",
        index: node.index,
        sha: node.sha,
        dateLabel: node.dateLabel,
        title: `${node.tags.join(", ")} — ${node.message}`,
        meta: `Release tag · @${node.author}`
      });
    } else if (node.isMerge) {
      const branchLabel =
        node.convergeCount === 1
          ? "1 branch commit converges"
          : `${node.convergeCount} branch commits converge`;
      events.push({
        kind: "Merge",
        index: node.index,
        sha: node.sha,
        dateLabel: node.dateLabel,
        title: node.message,
        meta: `${node.parentCount} parents · ${branchLabel}`
      });
    } else if (!node.isMain && node.parentIndices.some(p => nodes[p].isMain)) {
      events.push({
        kind: "Branch",
        index: node.index,
        sha: node.sha,
        dateLabel: node.dateLabel,
        title: node.message,
        meta: `Side branch diverges · @${node.author}`
      });
    } else if (node.index === nodes.length - 1) {
      events.push({
        kind: "Latest",
        index: node.index,
        sha: node.sha,
        dateLabel: node.dateLabel,
        title: node.message,
        meta: `HEAD · @${node.author}`
      });
    }
  });

  const contributors = Array.from(contributorCounts.entries())
    .map(([name, count]) => ({
      name,
      count,
      color: contributorColor.get(name)
    }))
    .sort((a, b) => b.count - a.count);

  return {
    nodes,
    edges,
    events,
    contributors,
    maxLaneAbs,
    totalWidth: runningX + PADDING_X
  };
}

/**
 * Parse `owner/repo` or `https://github.com/owner/repo` and load live commits
 * via GitHub's public REST API.
 */
export async function fetchLiveGitHubRepo(rawInput) {
  const cleaned = (rawInput || "")
    .trim()
    .replace(/^https?:\/\/github\.com\//i, "")
    .replace(/\.git$/i, "")
    .replace(/^\/+|\/+$/g, "");
  const parts = cleaned.split("/");
  if (parts.length < 2 || !parts[0] || !parts[1]) {
    throw new Error(
      "Enter a public GitHub repo as owner/repo or a github.com URL."
    );
  }
  const owner = parts[0];
  const repo = parts[1];
  const headers = {Accept: "application/vnd.github+json"};

  const [repoRes, commitsRes, tagsRes] = await Promise.all([
    fetch(`https://api.github.com/repos/${owner}/${repo}`, {headers}),
    fetch(`https://api.github.com/repos/${owner}/${repo}/commits?per_page=80`, {
      headers
    }),
    fetch(`https://api.github.com/repos/${owner}/${repo}/tags?per_page=30`, {
      headers
    }).catch(() => null)
  ]);

  if (!repoRes.ok) {
    if (repoRes.status === 403) {
      throw new Error(
        "GitHub API rate limit reached for this IP. Try one of the pre-built snapshots above or retry shortly."
      );
    }
    throw new Error(
      `Repository "${owner}/${repo}" not found or private (HTTP ${repoRes.status}).`
    );
  }
  if (!commitsRes.ok) {
    throw new Error(
      `Could not load commits for ${owner}/${repo} (HTTP ${commitsRes.status}).`
    );
  }

  const repoInfo = await repoRes.json();
  const rawCommits = await commitsRes.json();
  const rawTags = tagsRes && tagsRes.ok ? await tagsRes.json() : [];

  const tagBySha = {};
  (rawTags || []).forEach(t => {
    const sha = t && t.commit && t.commit.sha;
    if (sha) {
      if (!tagBySha[sha]) tagBySha[sha] = [];
      tagBySha[sha].push(t.name);
    }
  });

  const commits = [...rawCommits].reverse().map(c => {
    const sha = c.sha;
    const cInfo = c.commit || {};
    const authorObj = cInfo.author || {};
    const ghAuthor = c.author || {};
    let msg = (cInfo.message || "").split("\n")[0].trim();
    if (msg.length > 96) msg = `${msg.slice(0, 93)}...`;
    return {
      sha: sha.slice(0, 7),
      parents: (c.parents || []).map(p => p.sha.slice(0, 7)),
      date: authorObj.date || "",
      author: ghAuthor.login || authorObj.name || owner,
      message: msg,
      tags: tagBySha[sha] || []
    };
  });

  const dates = commits.map(c => (c.date || "").slice(0, 10)).filter(Boolean);
  const merges = commits.filter(c => c.parents.length > 1).length;
  const authors = new Set(commits.map(c => c.author));

  return {
    id: `live-${owner}-${repo}`,
    owner,
    repo,
    fullName: `${owner}/${repo}`,
    title: repoInfo.name || repo,
    language: repoInfo.language || "Repository",
    tagline:
      repoInfo.description ||
      `Live GitHub commit DAG loaded from ${owner}/${repo}`,
    accent: "#38bdf8",
    url: repoInfo.html_url || `https://github.com/${owner}/${repo}`,
    stars: repoInfo.stargazers_count || 0,
    defaultBranch: repoInfo.default_branch || "main",
    dateRange: dates.length ? `${dates[0]} → ${dates[dates.length - 1]}` : "",
    isLive: true,
    stats: {
      commits: commits.length,
      merges,
      contributors: authors.size,
      tags: commits.reduce((sum, c) => sum + c.tags.length, 0)
    },
    commits
  };
}

export function buildTranscript(repo, layout) {
  const header = [
    `GitTimeline Transcript — ${repo.fullName}`,
    `Source: ${repo.url}`,
    `Span: ${repo.dateRange} | Commits: ${repo.stats.commits} | Merges: ${repo.stats.merges} | Contributors: ${repo.stats.contributors}`,
    "=".repeat(78),
    ""
  ];
  const lines = layout.nodes.map((n, idx) => {
    const kind = n.tags.length
      ? `[TAG ${n.tags.join(",")}]`
      : n.isMerge
      ? `[MERGE ${n.parentCount}p]`
      : n.isMain
      ? "[MAIN]"
      : "[BRANCH]";
    return `${String(idx + 1).padStart(3, " ")}. ${n.dateLabel.padEnd(
      13,
      " "
    )} ${n.sha} ${kind.padEnd(11, " ")} @${n.author} — ${n.message}`;
  });
  return [...header, ...lines, ""].join("\n");
}
