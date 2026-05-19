import { useEffect, useRef, useState } from "react";
import AudioRecorder from "./AudioRecorder";
import MetricsBar from "./MetricsBar";
import { mockFetchStream } from "../utils/mockFetchStream";

const InferencePlayground = () => {
  const [mode, setMode] = useState<"text" | "audio">("text");
  const [prompt, setPrompt] = useState("");
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [error, setError] = useState("");
  const [tokenCount, setTokenCount] = useState(0);
  const [tokensPerSecond, setTokensPerSecond] = useState(0);

  // Refs for values used in calculations — don't need to trigger re-renders
  const abortRef = useRef<AbortController | null>(null);
  const tokenCountRef = useRef(0);
  const startTimeRef = useRef(0);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const startStreaming = async () => {
    // Cancel any in-progress stream
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (mode === "text" && !prompt.trim()) {
      setError("Please enter a prompt.");
      return;
    }

    if (mode === "audio" && !audioBlob && !uploadedFile) {
      setError("Please record or upload audio.");
      return;
    }

    // Reset all state for new generation
    setLoading(true);
    setIsDone(false);
    setError("");
    setOutput("");
    setTokenCount(0);
    setTokensPerSecond(0);
    tokenCountRef.current = 0;
    startTimeRef.current = Date.now();

    let finalPrompt = "";
    if (mode === "text") {
      finalPrompt = prompt;
    } else if (uploadedFile) {
      finalPrompt = `Audio file uploaded: ${uploadedFile.name}. Describe what this audio might contain and summarize it.`;
    } else if (audioBlob) {
      finalPrompt = `Microphone audio captured (${Math.round(audioBlob.size / 1024)} KB). Describe what this audio might contain.`;
    }

    let reader: ReadableStreamDefaultReader<Uint8Array> | null = null;

    try {
      const response = await mockFetchStream(
        `Streaming response for: ${finalPrompt}`,
        controller.signal
      );

      if (!response.body) throw new Error("No response body");
      reader = response.body.getReader();

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        if (controller.signal.aborted) break;

        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";

        for (const event of events) {
          if (!event.startsWith("data: ")) continue;

          const token = event.slice("data: ".length);

          if (token === "[DONE]") {
            // FIX: never append [DONE] to output, just mark done and exit
            setIsDone(true);
            setLoading(false);
            return;
          }

          setOutput((prev) => prev + token + " ");

          // FIX: update ref first, then derive both metrics from it
          // avoids calling setState inside another setState updater
          tokenCountRef.current += 1;
          const elapsed = (Date.now() - startTimeRef.current) / 1000;
          const tps = elapsed > 0 ? tokenCountRef.current / elapsed : 0;

          setTokenCount(tokenCountRef.current);
          setTokensPerSecond(Number(tps.toFixed(2)));
        }
      }

      // Loop exited cleanly without [DONE] — still mark done
      setIsDone(true);

    } catch (err) {
      if (controller.signal.aborted) {
        // user cancelled — error already set by cancelStreaming()
        return;
      }
      console.error(err);
      // FIX: preserve partial output, never wipe it
      setError("Streaming interrupted. Partial output preserved.");
    } finally {
      try { await reader?.cancel(); } catch { /* ignore */ }
      setLoading(false);
    }
  };

  const cancelStreaming = () => {
    abortRef.current?.abort();
    setLoading(false);
    setError("Stream cancelled by user.");
  };

  return (
    <section
      className="bg-white rounded-3xl shadow-xl p-8 space-y-8"
      aria-label="Inference Playground"
    >
      <div>
        <h1 className="text-4xl font-bold text-black">AI Developer Playground</h1>
        <p className="text-gray-700 mt-2">Real-time streaming inference</p>
      </div>

      {/* Mode Toggle */}
      <div className="flex gap-4" role="group" aria-label="Input mode">
        <button
          onClick={() => setMode("text")}
          aria-pressed={mode === "text"}
          className={`px-5 py-2 rounded-xl ${
            mode === "text" ? "bg-black text-white" : "bg-gray-200"
          }`}
        >
          Text
        </button>
        <button
          onClick={() => setMode("audio")}
          aria-pressed={mode === "audio"}
          className={`px-5 py-2 rounded-xl ${
            mode === "audio" ? "bg-black text-white" : "bg-gray-200"
          }`}
        >
          Audio
        </button>
      </div>

      {/* Input Area */}
      {mode === "text" ? (
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Enter prompt..."
          aria-label="Prompt input"
          className="w-full border rounded-2xl p-4 min-h-[140px] focus:outline-none focus:ring-2 focus:ring-black"
        />
      ) : (
        <div className="space-y-6">
          <AudioRecorder onAudioReady={setAudioBlob} />

          <div>
            <label
              htmlFor="audio-upload"
              className="block text-sm text-gray-600 mb-1"
            >
              Upload Audio File
            </label>
            <input
              id="audio-upload"
              type="file"
              accept=".mp3,.wav,.m4a,.ogg,audio/*"
              aria-label="Upload audio file"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setUploadedFile(file);
              }}
              className="block w-full border rounded-xl p-3"
            />
          </div>

          {uploadedFile && (
            <div className="bg-green-100 text-green-700 p-3 rounded-xl flex justify-between items-center">
              <span>{uploadedFile.name}</span>
              <button
                onClick={() => setUploadedFile(null)}
                aria-label="Clear uploaded file"
                className="text-sm underline"
              >
                Clear
              </button>
            </div>
          )}

          {audioBlob && !uploadedFile && (
            <div className="bg-blue-50 text-blue-700 p-3 rounded-xl">
              Audio recorded — {Math.round(audioBlob.size / 1024)} KB ready
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-4 items-center flex-wrap">
        <button
          onClick={startStreaming}
          disabled={loading}
          aria-label="Generate response"
          aria-busy={loading}
          className="bg-blue-600 text-white px-6 py-3 rounded-2xl disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-blue-400"
        >
          {loading ? "Streaming..." : "Generate Response"}
        </button>

        {loading && (
          <button
            onClick={cancelStreaming}
            aria-label="Cancel stream"
            className="bg-red-600 text-white px-6 py-3 rounded-2xl focus:outline-none focus:ring-2 focus:ring-red-400"
          >
            Cancel
          </button>
        )}

        {isDone && !loading && (
          <span className="bg-green-100 text-green-700 px-4 py-2 rounded-xl text-sm font-medium">
            Done ✓
          </span>
        )}
      </div>

      {/* Metrics */}
      <MetricsBar tokenCount={tokenCount} tokensPerSecond={tokensPerSecond} />

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="bg-red-100 text-red-700 p-4 rounded-2xl"
        >
          {error}
        </div>
      )}

      {/* Output */}
      <div
        aria-live="polite"
        aria-atomic="false"
        aria-label="Streaming output"
        className="border rounded-2xl p-5 min-h-[220px] bg-gray-50 whitespace-pre-wrap focus:outline-none"
        tabIndex={0}
      >
        {output || (
          <span className="text-gray-400">Streaming output will appear here.</span>
        )}
      </div>
    </section>
  );
};

export default InferencePlayground;