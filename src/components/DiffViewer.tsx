import { useMemo, useState } from "react";
import { diffTokens } from "../utils/diffAlgorithm";
import type { DiffToken } from "../types/diff";

/* =========================
   TOKEN UI STYLES
========================= */

const tokenClass = (type: DiffToken["type"]) => {
  switch (type) {
    case "added":
      return "bg-green-200 text-green-900";

    case "removed":
      return "bg-red-200 text-red-900";

    default:
      return "bg-gray-100 text-gray-800";
  }
};

const renderTokens = (tokens: DiffToken[]) =>
  tokens.map((token, index) => (
    <span
      key={`${token.token}-${index}`}
      className={`
        inline-block
        px-2 py-1
        rounded-md
        text-sm
        mr-1 mb-1
        transition-all duration-200
        ${tokenClass(token.type)}
      `}
    >
      {token.token}
    </span>
  ));

/* =========================
   SIMILARITY (LCS BASED)
========================= */

const getTokens = (text: string) =>
  text.trim().split(/\s+/).filter(Boolean);

const lcsLength = (a: string[], b: string[]) => {
  const dp = Array(a.length + 1)
    .fill(null)
    .map(() => Array(b.length + 1).fill(0));

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  return dp[a.length][b.length];
};

const similarityScore = (a: string, b: string) => {
  const A = getTokens(a);
  const B = getTokens(b);

  if (A.length === 0 && B.length === 0) return 100;

  const lcs = lcsLength(A, B);

  return Math.round((2 * lcs) / (A.length + B.length) * 100);
};

/* =========================
   COMPONENT
========================= */

const DiffViewer = () => {
  const [prompt] = useState(
    "Explain how streaming inference improves enterprise AI systems."
  );

  const [modelA, setModelA] = useState(
    "Streaming inference improves responsiveness by rendering AI output incrementally. Users receive partial responses faster, reducing perceived latency and improving interactive workflows in enterprise systems."
  );

  const [modelB, setModelB] = useState(
    "Streaming inference improves real-time responsiveness by delivering tokens incrementally. Enterprise users experience lower latency, faster feedback, and better interaction quality during AI workflows."
  );

  /* =========================
     DIFF ENGINE
  ========================= */

  const diff = useMemo(() => diffTokens(modelA, modelB), [modelA, modelB]);

  /* =========================
     STATS
  ========================= */

  const stats = useMemo(() => {
    const added = diff.right.filter((t) => t.type === "added").length;
    const removed = diff.left.filter((t) => t.type === "removed").length;
    const unchanged = diff.left.filter(
      (t) => t.type === "unchanged"
    ).length;

    return { added, removed, unchanged };
  }, [diff]);

  const similarity = useMemo(
    () => similarityScore(modelA, modelB),
    [modelA, modelB]
  );

  /* =========================
     UI
  ========================= */

  return (
    <div className="bg-white rounded-3xl shadow-xl border border-gray-200 p-8 space-y-8">
      {/* HEADER */}
      <div className="space-y-2">
        <h2 className="text-3xl font-bold text-gray-900">
          Model Output Diff Viewer
        </h2>
        <p className="text-gray-600">
          Token-level comparison between model outputs
        </p>
      </div>

      {/* PROMPT */}
      <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5">
        <p className="text-sm text-gray-500 mb-2">Shared Prompt</p>
        <p className="text-gray-800 font-medium">{prompt}</p>
      </div>

      {/* STATS BAR */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
          <p className="text-sm text-gray-600">Added</p>
          <p className="text-xl font-bold text-green-700">
            {stats.added}
          </p>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <p className="text-sm text-gray-600">Removed</p>
          <p className="text-xl font-bold text-red-700">
            {stats.removed}
          </p>
        </div>

        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
          <p className="text-sm text-gray-600">Unchanged</p>
          <p className="text-xl font-bold text-gray-800">
            {stats.unchanged}
          </p>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <p className="text-sm text-gray-600">Similarity</p>
          <p className="text-xl font-bold text-blue-700">
            {similarity}%
          </p>
        </div>
      </div>

      {/* INPUTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <textarea
          value={modelA}
          onChange={(e) => setModelA(e.target.value)}
          className="w-full h-40 p-3 border border-gray-300 rounded-xl text-sm"
          placeholder="Enter Model A output..."
        />

        <textarea
          value={modelB}
          onChange={(e) => setModelB(e.target.value)}
          className="w-full h-40 p-3 border border-gray-300 rounded-xl text-sm"
          placeholder="Enter Model B output..."
        />
      </div>

      {/* DIFF VIEW */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* MODEL A */}
        <div className="border border-gray-200 rounded-2xl p-5 bg-gray-50">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-900">Model A</h3>
            <span className="text-sm text-red-600 font-medium">
              Removed Tokens
            </span>
          </div>
          <div className="leading-8">{renderTokens(diff.left)}</div>
        </div>

        {/* MODEL B */}
        <div className="border border-gray-200 rounded-2xl p-5 bg-gray-50">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-900">Model B</h3>
            <span className="text-sm text-green-600 font-medium">
              Added Tokens
            </span>
          </div>
          <div className="leading-8">{renderTokens(diff.right)}</div>
        </div>
      </div>

      {/* LEGEND */}
      <div className="flex flex-wrap gap-4">
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded bg-green-200"></span>
          <span className="text-sm text-gray-700">Added Token</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded bg-red-200"></span>
          <span className="text-sm text-gray-700">Removed Token</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded bg-gray-100 border"></span>
          <span className="text-sm text-gray-700">Unchanged Token</span>
        </div>
      </div>
    </div>
  );
};

export default DiffViewer;