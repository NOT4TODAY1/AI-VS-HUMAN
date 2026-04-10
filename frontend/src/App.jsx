import { useState, useRef, useEffect } from "react";

const API_URL = "http://localhost:8000";

const EXAMPLES = [
  {
    label: "Try an AI sample",
    text: "Artificial intelligence has revolutionized numerous sectors, fundamentally transforming the way humans interact with technology. The integration of machine learning algorithms into everyday applications has enabled unprecedented levels of automation, allowing for more efficient and accurate decision-making processes across industries ranging from healthcare to finance.",
  },
  {
    label: "Try a human sample",
    text: "So I was walking my dog yesterday and honestly it was such a weird day. Like the weather couldn't decide if it wanted to rain or shine, and my dog kept stopping to sniff every single tree. I don't know why I found it so funny but I just started laughing in the middle of the street.",
  },
];

function RadarRing({ progress, color }) {
  const r = 44;
  const circ = 2 * Math.PI * r;
  const dash = (progress / 100) * circ;
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full" style={{ transform: "rotate(-90deg)" }}>
      <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
      <circle
        cx="50" cy="50" r={r} fill="none"
        stroke={color} strokeWidth="8"
        strokeDasharray={`${dash} ${circ}`}
        strokeLinecap="round"
        style={{ transition: "stroke-dasharray 1s cubic-bezier(0.34,1.56,0.64,1)" }}
      />
    </svg>
  );
}

function ScanLine() {
  return (
    <div className="scan-line" />
  );
}

export default function App() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [charCount, setCharCount] = useState(0);
  const [scanning, setScanning] = useState(false);
  const textareaRef = useRef(null);

  useEffect(() => {
    setCharCount(text.length);
  }, [text]);

  const handleAnalyze = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    setScanning(true);

    try {
      const res = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();
      setTimeout(() => {
        setResult(data);
        setScanning(false);
        setLoading(false);
      }, 800);
    } catch (e) {
      setError(e.message);
      setScanning(false);
      setLoading(false);
    }
  };

  const isAI = result?.label === "AI";
  const conf = result?.confidence ?? 0;

  return (
    <div className="app">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:ital,wght@0,400;0,700;1,400&family=Syne:wght@400;700;800&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --bg: #080c10;
          --panel: #0d1117;
          --border: #1e2a36;
          --ai: #ff3b5c;
          --human: #00e5a0;
          --accent: #5c8aff;
          --text: #c9d6e3;
          --muted: #4a5568;
          --glow-ai: rgba(255,59,92,0.35);
          --glow-human: rgba(0,229,160,0.35);
        }

        body { background: var(--bg); color: var(--text); font-family: 'Space Mono', monospace; min-height: 100vh; }

        .app {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 48px 20px;
          position: relative;
          overflow: hidden;
        }

        .app::before {
          content: '';
          position: fixed;
          inset: 0;
          background:
            radial-gradient(ellipse 60% 40% at 20% 10%, rgba(92,138,255,0.07) 0%, transparent 70%),
            radial-gradient(ellipse 50% 60% at 80% 90%, rgba(255,59,92,0.05) 0%, transparent 70%);
          pointer-events: none;
        }

        .grid-bg {
          position: fixed;
          inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,0.018) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.018) 1px, transparent 1px);
          background-size: 40px 40px;
          pointer-events: none;
        }

        .header {
          text-align: center;
          margin-bottom: 48px;
          position: relative;
          z-index: 1;
        }

        .badge {
          display: inline-block;
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          letter-spacing: 3px;
          color: var(--accent);
          border: 1px solid rgba(92,138,255,0.3);
          padding: 5px 14px;
          border-radius: 2px;
          margin-bottom: 20px;
          background: rgba(92,138,255,0.05);
        }

        h1 {
          font-family: 'Syne', sans-serif;
          font-size: clamp(28px, 5vw, 52px);
          font-weight: 800;
          line-height: 1.1;
          letter-spacing: -1px;
          background: linear-gradient(135deg, #fff 0%, #8aa4c8 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .subtitle {
          margin-top: 12px;
          color: var(--muted);
          font-size: 13px;
          letter-spacing: 0.5px;
        }

        .main-card {
          width: 100%;
          max-width: 760px;
          position: relative;
          z-index: 1;
        }

        .card {
          background: var(--panel);
          border: 1px solid var(--border);
          border-radius: 4px;
          overflow: hidden;
        }

        .card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px 20px;
          border-bottom: 1px solid var(--border);
          background: rgba(255,255,255,0.02);
        }

        .card-title {
          font-size: 11px;
          letter-spacing: 2px;
          color: var(--muted);
          text-transform: uppercase;
        }

        .counter {
          font-size: 11px;
          color: var(--muted);
        }

        textarea {
          width: 100%;
          min-height: 220px;
          background: transparent;
          border: none;
          outline: none;
          color: var(--text);
          font-family: 'Space Mono', monospace;
          font-size: 13px;
          line-height: 1.7;
          padding: 20px;
          resize: vertical;
        }

        textarea::placeholder { color: var(--muted); }

        .card-footer {
          padding: 14px 20px;
          border-top: 1px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
        }

        .examples {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .ex-btn {
          font-family: 'Space Mono', monospace;
          font-size: 10px;
          letter-spacing: 1px;
          color: var(--muted);
          background: transparent;
          border: 1px solid var(--border);
          padding: 6px 12px;
          border-radius: 2px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .ex-btn:hover { color: var(--text); border-color: rgba(255,255,255,0.2); }

        .analyze-btn {
          font-family: 'Syne', sans-serif;
          font-weight: 700;
          font-size: 13px;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: #fff;
          background: linear-gradient(135deg, #3a6fff 0%, #5c8aff 100%);
          border: none;
          padding: 12px 28px;
          border-radius: 2px;
          cursor: pointer;
          transition: all 0.2s;
          position: relative;
          overflow: hidden;
        }

        .analyze-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 0 24px rgba(92,138,255,0.4);
        }

        .analyze-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .scan-line {
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 2px;
          background: linear-gradient(90deg, transparent, var(--accent), transparent);
          animation: scan 1.2s linear infinite;
        }

        @keyframes scan {
          0% { transform: translateY(0); opacity: 1; }
          100% { transform: translateY(220px); opacity: 0.3; }
        }

        .result-card {
          margin-top: 20px;
          border-radius: 4px;
          overflow: hidden;
          animation: fadeUp 0.5s ease;
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .result-card.ai { border: 1px solid rgba(255,59,92,0.4); background: rgba(255,59,92,0.04); }
        .result-card.human { border: 1px solid rgba(0,229,160,0.4); background: rgba(0,229,160,0.04); }

        .result-inner {
          display: flex;
          align-items: center;
          gap: 32px;
          padding: 28px 32px;
        }

        .gauge {
          width: 110px;
          height: 110px;
          flex-shrink: 0;
          position: relative;
        }

        .gauge-center {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }

        .gauge-pct {
          font-family: 'Syne', sans-serif;
          font-weight: 800;
          font-size: 22px;
          line-height: 1;
        }

        .gauge-label {
          font-size: 9px;
          letter-spacing: 2px;
          color: var(--muted);
          margin-top: 4px;
        }

        .result-info { flex: 1; }

        .verdict {
          font-family: 'Syne', sans-serif;
          font-weight: 800;
          font-size: clamp(28px, 4vw, 40px);
          letter-spacing: -1px;
          line-height: 1;
        }

        .verdict.ai { color: var(--ai); text-shadow: 0 0 30px var(--glow-ai); }
        .verdict.human { color: var(--human); text-shadow: 0 0 30px var(--glow-human); }

        .verdict-sub {
          margin-top: 8px;
          font-size: 12px;
          color: var(--muted);
          line-height: 1.6;
        }

        .bar-row {
          margin-top: 16px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .bar-label {
          display: flex;
          justify-content: space-between;
          font-size: 10px;
          letter-spacing: 1.5px;
          color: var(--muted);
        }

        .bar-track {
          height: 4px;
          background: rgba(255,255,255,0.06);
          border-radius: 2px;
          overflow: hidden;
        }

        .bar-fill {
          height: 100%;
          border-radius: 2px;
          transition: width 1s cubic-bezier(0.34,1.56,0.64,1);
        }

        .bar-fill.ai { background: linear-gradient(90deg, #ff3b5c, #ff7a94); }
        .bar-fill.human { background: linear-gradient(90deg, #00e5a0, #70ffcc); }

        .error-msg {
          margin-top: 16px;
          padding: 14px 18px;
          background: rgba(255,59,92,0.08);
          border: 1px solid rgba(255,59,92,0.25);
          border-radius: 4px;
          color: var(--ai);
          font-size: 12px;
          letter-spacing: 0.5px;
        }

        .loading-state {
          margin-top: 20px;
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 24px;
          background: var(--panel);
          border: 1px solid var(--border);
          border-radius: 4px;
        }

        .spinner {
          width: 20px; height: 20px;
          border: 2px solid var(--border);
          border-top-color: var(--accent);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          flex-shrink: 0;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        .loading-text {
          font-size: 12px;
          letter-spacing: 2px;
          color: var(--muted);
          text-transform: uppercase;
        }

        .dots::after {
          content: '';
          animation: dots 1.5s steps(4, end) infinite;
        }

        @keyframes dots {
          0%   { content: ''; }
          25%  { content: '.'; }
          50%  { content: '..'; }
          75%  { content: '...'; }
        }
      `}</style>

      <div className="grid-bg" />

      <header className="header">
        <div className="badge">NEURAL TEXT FORENSICS</div>
        <h1>AI vs Human<br />Text Detector</h1>
        <p className="subtitle"></p>
      </header>

      <main className="main-card">
        <div className="card" style={{ position: "relative" }}>
          {scanning && <ScanLine />}
          <div className="card-header">
            <span className="card-title">Input Text</span>
            <span className="counter">{charCount} chars</span>
          </div>
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste or type the text you want to analyze…"
          />
          <div className="card-footer">
            <div className="examples">
              {EXAMPLES.map((ex) => (
                <button
                  key={ex.label}
                  className="ex-btn"
                  onClick={() => setText(ex.text)}
                >
                  {ex.label}
                </button>
              ))}
            </div>
            <button
              className="analyze-btn"
              onClick={handleAnalyze}
              disabled={loading || !text.trim()}
            >
              {loading ? "Scanning…" : "Analyze →"}
            </button>
          </div>
        </div>

        {loading && !result && (
          <div className="loading-state">
            <div className="spinner" />
            <span className="loading-text">
              Running inference<span className="dots" />
            </span>
          </div>
        )}

        {error && (
          <div className="error-msg">
            ⚠ {error}
            {error.includes("fetch") && " — Make sure the FastAPI server is running on port 8000."}
          </div>
        )}

        {result && !loading && (
          <div className={`result-card ${isAI ? "ai" : "human"}`}>
            <div className="result-inner">
              <div className="gauge">
                <RadarRing
                  progress={conf}
                  color={isAI ? "var(--ai)" : "var(--human)"}
                />
                <div className="gauge-center">
                  <span className="gauge-pct" style={{ color: isAI ? "var(--ai)" : "var(--human)" }}>
                    {conf}%
                  </span>
                  <span className="gauge-label">CONF.</span>
                </div>
              </div>

              <div className="result-info">
                <div className={`verdict ${isAI ? "ai" : "human"}`}>
                  {isAI ? "AI Generated" : "Human Written"}
                </div>
                <p className="verdict-sub">
                  {isAI
                    ? "The model detects strong statistical patterns typical of AI-generated text."
                    : "The model identifies natural, irregular patterns consistent with human writing."}
                </p>

                
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}