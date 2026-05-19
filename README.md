# AI Developer Playground

A developer portal for enterprise engineers to test on-device inference and compare model outputs — built with React + TypeScript.

🔗 [Live Demo](https://sarvam-assignment-seven.vercel.app)

---

## 🚀 Features

### 🧠 Part A — Inference Playground

- **Multi-modal input** — switch between text and audio (microphone recording + file upload)
- **Token-by-token streaming** — real-time response rendering using Fetch API + ReadableStream
- **Live metrics** — token counter and tokens/second updating in real time
- **Stream control** — cancel any in-progress stream instantly using AbortController lifecycle management
- **Robust error handling** — preserves partial output on network drops, timeouts, and user cancellation
- **Accessible UI** — ARIA labels, `aria-live` regions, keyboard navigation, WCAG AA compliant

---

### ⚖️ Part B — Model Output Diff Viewer

- **Token-level diffing** — word-by-word comparison instead of line-level diff
- **Custom LCS algorithm** — built from scratch using dynamic programming (no external diff libraries)
- **Side-by-side comparison** — Model A vs Model B with highlighted added/removed tokens
- **Similarity score** — percentage match between outputs
- **Stats panel** — added, removed, and unchanged token counts

---

## 🛠 Tech Stack

- React 18 + TypeScript (strict mode)
- Vite
- Tailwind CSS
- Fetch API + ReadableStream (no SDKs)
- Custom DP-LCS diff engine

---

## ⚙️ Getting Started

```bash
npm install
npm run dev
````

Open:

```
http://localhost:5173
```

---

## 📁 Project Structure

```
src/
├── components/
│   ├── InferencePlayground.tsx   # Part A — streaming playground
│   ├── AudioRecorder.tsx         # Microphone recording
│   ├── DiffViewer.tsx            # Part B — diff viewer
│   └── MetricsBar.tsx            # Live token metrics
├── utils/
│   ├── mockFetchStream.ts        # Simulated SSE stream
│   ├── diffAlgorithm.ts         # LCS diff engine
│   └── diffTokens.ts            # Tokenizer
└── types/
    └── diff.ts                   # Shared types
```

---

## 🔬 Diff Algorithm

The diff engine uses a **Dynamic Programming LCS (Longest Common Subsequence)** approach:

* Tokenizes both strings at word and punctuation boundaries
* Builds an O(m×n) DP table
* Backtracks to generate `keep / insert / delete` operations
* Renders highlighted tokens inline in each panel

### Why LCS instead of Myers diff?

Myers diff is optimal for version control systems and line-based diffs.
For short model outputs (50–300 tokens), LCS DP is:

* simpler to implement correctly
* easier to debug and audit
* fast enough (O(m×n) is negligible at this scale)

---

## ♿ Accessibility

* `aria-live="polite"` for streaming output updates
* `aria-pressed` for toggle buttons
* `role="alert"` for error messages
* Full keyboard navigation with visible focus states

---

## 📌 Notes

Built for **Sarvam AI Frontend Intern Assignment**

```
