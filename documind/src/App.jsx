import { useState, useRef, useEffect } from "react";

const TEAL = "#00C9B1";
const NAV_BG = "#0B1628";
const PANEL_BG = "#111f35";
const CARD_BG = "#152236";
const BORDER = "#1e3352";
const TEXT_PRIMARY = "#E8F0FE";
const TEXT_MUTED = "#6B8CAE";
const TEXT_DIM = "#3A5578";

const styles = {
  root: {
    display: "flex",
    height: "100vh",
    background: NAV_BG,
    fontFamily: "'Inter', sans-serif",
    color: TEXT_PRIMARY,
    overflow: "hidden",
  },
  sidebar: {
    width: 260,
    minWidth: 260,
    background: PANEL_BG,
    borderRight: `1px solid ${BORDER}`,
    display: "flex",
    flexDirection: "column",
    padding: "0 0 1rem 0",
  },
  sidebarHeader: {
    padding: "1.25rem 1.25rem 1rem",
    borderBottom: `1px solid ${BORDER}`,
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    marginBottom: "0.5rem",
  },
  logoIcon: {
    width: 32,
    height: 32,
    background: TEAL,
    borderRadius: 8,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 16,
  },
  logoText: {
    fontSize: 15,
    fontWeight: 600,
    color: TEXT_PRIMARY,
    letterSpacing: "-0.3px",
  },
  logoSub: {
    fontSize: 11,
    color: TEXT_MUTED,
    marginTop: 2,
  },
  sidebarSection: {
    padding: "1rem 1.25rem 0.5rem",
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: 600,
    color: TEXT_DIM,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    marginBottom: 8,
  },
  statRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "6px 0",
    borderBottom: `1px solid ${BORDER}`,
  },
  statLabel: { fontSize: 12, color: TEXT_MUTED },
  statValue: { fontSize: 12, fontWeight: 600, color: TEXT_PRIMARY, fontFamily: "'JetBrains Mono', monospace" },
  sourceCard: {
    background: CARD_BG,
    border: `1px solid ${BORDER}`,
    borderRadius: 8,
    padding: "8px 10px",
    marginBottom: 6,
    cursor: "pointer",
  },
  sourceCardActive: {
    borderColor: TEAL,
  },
  sourceName: { fontSize: 12, fontWeight: 500, color: TEXT_PRIMARY, marginBottom: 2 },
  sourceMeta: { fontSize: 11, color: TEXT_MUTED, display: "flex", gap: 6 },
  badge: {
    fontSize: 10,
    padding: "1px 6px",
    borderRadius: 4,
    background: "#0e2a44",
    color: TEAL,
    fontFamily: "'JetBrains Mono', monospace",
    border: `1px solid ${BORDER}`,
  },
  main: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  topBar: {
    padding: "0.875rem 1.5rem",
    borderBottom: `1px solid ${BORDER}`,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: PANEL_BG,
  },
  topBarTitle: { fontSize: 14, fontWeight: 500, color: TEXT_PRIMARY },
  topBarRight: { display: "flex", gap: 8, alignItems: "center" },
  pill: {
    fontSize: 11,
    padding: "3px 10px",
    borderRadius: 20,
    border: `1px solid ${BORDER}`,
    color: TEXT_MUTED,
    background: "transparent",
  },
  pillGreen: {
    borderColor: TEAL,
    color: TEAL,
    background: "rgba(0,201,177,0.06)",
  },
  chatArea: {
    flex: 1,
    overflowY: "auto",
    padding: "1.5rem",
    display: "flex",
    flexDirection: "column",
    gap: "1.25rem",
  },
  emptyState: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "1rem",
    opacity: 0.5,
  },
  emptyIcon: { fontSize: 40, marginBottom: 4 },
  emptyTitle: { fontSize: 16, fontWeight: 500, color: TEXT_PRIMARY },
  emptyText: { fontSize: 13, color: TEXT_MUTED, textAlign: "center", maxWidth: 300 },
  messageBubble: {
    display: "flex",
    gap: 12,
    maxWidth: "100%",
  },
  avatarUser: {
    width: 30,
    height: 30,
    minWidth: 30,
    borderRadius: "50%",
    background: "#1d3a5c",
    border: `1px solid ${BORDER}`,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 13,
    color: TEXT_MUTED,
  },
  avatarBot: {
    width: 30,
    height: 30,
    minWidth: 30,
    borderRadius: "50%",
    background: "rgba(0,201,177,0.12)",
    border: `1px solid rgba(0,201,177,0.25)`,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 13,
    color: TEAL,
  },
  bubble: {
    flex: 1,
  },
  bubbleName: { fontSize: 12, color: TEXT_MUTED, marginBottom: 5 },
  bubbleText: {
    fontSize: 14,
    lineHeight: 1.7,
    color: TEXT_PRIMARY,
    background: CARD_BG,
    border: `1px solid ${BORDER}`,
    borderRadius: 10,
    padding: "10px 14px",
  },
  bubbleTextUser: {
    background: "#0e253e",
    borderColor: "#1a3d61",
  },
  sourcesRow: {
    display: "flex",
    gap: 8,
    marginTop: 8,
    flexWrap: "wrap",
  },
  sourceChip: {
    fontSize: 11,
    padding: "3px 8px",
    borderRadius: 6,
    background: CARD_BG,
    border: `1px solid ${BORDER}`,
    color: TEXT_MUTED,
    display: "flex",
    alignItems: "center",
    gap: 5,
    cursor: "pointer",
  },
  sourceChipDot: {
    width: 6,
    height: 6,
    borderRadius: "50%",
    background: TEAL,
    display: "inline-block",
  },
  scoreBar: {
    height: 3,
    borderRadius: 2,
    background: "#0e2a44",
    marginTop: 4,
    overflow: "hidden",
  },
  scoreBarFill: {
    height: "100%",
    borderRadius: 2,
    background: TEAL,
  },
  expandedSource: {
    marginTop: 4,
    background: "#0a1b2e",
    border: `1px solid ${BORDER}`,
    borderRadius: 8,
    padding: "10px 12px",
    fontSize: 12,
    color: TEXT_MUTED,
    lineHeight: 1.6,
  },
  inputArea: {
    padding: "1rem 1.5rem 1.25rem",
    borderTop: `1px solid ${BORDER}`,
    background: PANEL_BG,
  },
  inputRow: {
    display: "flex",
    gap: 10,
    alignItems: "flex-end",
    background: CARD_BG,
    border: `1px solid ${BORDER}`,
    borderRadius: 12,
    padding: "8px 8px 8px 14px",
    transition: "border-color 0.15s",
  },
  inputRowFocused: {
    borderColor: TEAL,
  },
  textarea: {
    flex: 1,
    background: "transparent",
    border: "none",
    outline: "none",
    color: TEXT_PRIMARY,
    fontSize: 14,
    lineHeight: 1.6,
    resize: "none",
    fontFamily: "'Inter', sans-serif",
    minHeight: 24,
    maxHeight: 120,
    padding: 0,
  },
  sendBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    background: TEAL,
    border: "none",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    transition: "opacity 0.15s",
  },
  sendBtnDisabled: {
    opacity: 0.35,
    cursor: "not-allowed",
  },
  inputHint: {
    fontSize: 11,
    color: TEXT_DIM,
    marginTop: 6,
    textAlign: "center",
  },
  thinkingDots: {
    display: "flex",
    gap: 4,
    padding: "10px 14px",
    background: CARD_BG,
    border: `1px solid ${BORDER}`,
    borderRadius: 10,
    width: "fit-content",
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: "50%",
    background: TEAL,
  },
};

function ScoreChip({ score }) {
  const pct = Math.round((1 - score) * 100);
  const color = score < 0.35 ? TEAL : score < 0.5 ? "#f5a623" : "#e05c5c";
  return (
    <span style={{
      fontSize: 10,
      fontFamily: "'JetBrains Mono', monospace",
      color,
      background: `${color}18`,
      border: `1px solid ${color}40`,
      borderRadius: 4,
      padding: "1px 5px",
    }}>
      {pct}% match
    </span>
  );
}

function SourceChip({ doc, idx }) {
  const [open, setOpen] = useState(false);
  const score = doc.score ?? 0;
  const page = doc.page ?? doc.slide ?? "?";
  const filename = doc.source ? doc.source.split(/[\\/]/).pop() : `doc_${idx + 1}`;

  return (
    <div>
      <div style={styles.sourceChip} onClick={() => setOpen(o => !o)}>
        <span style={styles.sourceChipDot} />
        <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>p.{page}</span>
        <span style={{ color: TEXT_DIM }}>·</span>
        <span style={{ maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{filename}</span>
        <ScoreChip score={score} />
        <span style={{ color: TEXT_DIM, fontSize: 10 }}>{open ? "▲" : "▼"}</span>
      </div>
      {open && (
        <div style={styles.expandedSource}>
          <div style={{ color: TEAL, fontFamily: "'JetBrains Mono', monospace", fontSize: 11, marginBottom: 6 }}>
            {filename} — page {page}
          </div>
          <div style={styles.scoreBar}>
            <div style={{ ...styles.scoreBarFill, width: `${(1 - score) * 100}%` }} />
          </div>
          <div style={{ color: TEXT_DIM, fontSize: 10, marginBottom: 8 }}>
            similarity {Math.round((1 - score) * 100)}%
          </div>
          {doc.snippet && <p style={{ margin: 0, fontStyle: "italic" }}>"{doc.snippet}"</p>}
        </div>
      )}
    </div>
  );
}

function ThinkingIndicator() {
  return (
    <div style={styles.messageBubble}>
      <div style={styles.avatarBot}>✦</div>
      <div style={styles.bubble}>
        <div style={styles.bubbleName}>DocuMind</div>
        <div style={styles.thinkingDots}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{
              ...styles.dot,
              animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
            }} />
          ))}
        </div>
      </div>
    </div>
  );
}

const SAMPLE_QUESTIONS = [
  "What was ITC's total revenue in FY2025?",
  "Summarise the key risks mentioned in the annual report",
  "What is the EBITDA margin for the cigarettes segment?",
  "How many employees does the company have?",
];


export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);
  const chatRef = useRef(null);
  const textareaRef = useRef(null);
  const [sessionStats, setSessionStats] = useState({ questions: 0, docsSearched: 0 });

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages, loading]);

  function autoResize() {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 120) + "px";
  }

async function sendMessage() {
  const q = input.trim();

  if (!q || loading) return;

  setInput("");

  if (textareaRef.current) {
    textareaRef.current.style.height = "24px";
  }

  const userMsg = {
    role: "user",
    text: q,
  };

  setMessages(prev => [...prev, userMsg]);

  setLoading(true);

  try {

    const response = await fetch(
      "http://localhost:8080/ask",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: q,
        }),
      }
    );

    const data = await response.json();

    const botMsg = {
      role: "bot",
      text: data.answer,
      docs: data.sources || [],
    };

    setMessages(prev => [...prev, botMsg]);

    setSessionStats(prev => ({
      questions: prev.questions + 1,
      docsSearched:
        prev.docsSearched +
        (data.sources?.length || 0),
    }));

  } catch (error) {

    const botMsg = {
      role: "bot",
      text: "Unable to connect to backend.",
      docs: [],
    };

    setMessages(prev => [...prev, botMsg]);

    console.error(error);

  } finally {
    setLoading(false);
  }
}

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; } 
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #1e3352; border-radius: 4px; }
        textarea::placeholder { color: #3A5578; }
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
          40% { transform: translateY(-5px); opacity: 1; }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .msg-enter { animation: fadeIn 0.25s ease forwards; }
      `}</style>

      <div style={styles.root}>

        {/* ── Sidebar ── */}
        <aside style={styles.sidebar}>
          <div style={styles.sidebarHeader}>
            <div style={styles.logo}>
              <div style={styles.logoIcon}>✦</div>
              <div>
                <div style={styles.logoText}>DocuMind</div>
                <div style={styles.logoSub}>RAG Document Assistant</div>
              </div>
            </div>
          </div>

          <div style={styles.sidebarSection}>
            <div style={styles.sectionLabel}>Session</div>
            {[
              ["Questions asked", sessionStats.questions],
              ["Docs retrieved", sessionStats.docsSearched],
              ["Vector store", "Chroma DB"],
              ["Embeddings", "MiniLM-L6-v2"],
              ["LLM", "Gemini 2.5 Flash"],
            ].map(([label, val]) => (
              <div key={label} style={styles.statRow}>
                <span style={styles.statLabel}>{label}</span>
                <span style={styles.statValue}>{val}</span>
              </div>
            ))}
          </div>
        </aside>

        {/* ── Main ── */}
        <main style={styles.main}>
          <div style={styles.topBar}>
            <div style={styles.topBarTitle}>Financial Document Q&A</div>
            <div style={styles.topBarRight}>
              <span style={{ ...styles.pill, ...styles.pillGreen }}>● Live</span>
              <span style={styles.pill}>Threshold 0.60</span>
              <span style={styles.pill}>Top-8 chunks</span>
            </div>
          </div>

          <div style={styles.chatArea} ref={chatRef}>
            {messages.length === 0 && !loading ? (
              <div style={styles.emptyState}>
                <div style={styles.emptyIcon}>✦</div>
                <div style={styles.emptyTitle}>Ask anything about your documents</div>
                <div style={styles.emptyText}>Revenue, margins, growth rates, risks — DocuMind searches your indexed files and cites every source.</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: "0.5rem", width: "100%", maxWidth: 400 }}>
                  {SAMPLE_QUESTIONS.map((q, i) => (
                    <button key={i}
                      onClick={() => { setInput(q); textareaRef.current?.focus(); }}
                      style={{
                        background: CARD_BG,
                        border: `1px solid ${BORDER}`,
                        borderRadius: 8,
                        padding: "8px 14px",
                        color: TEXT_MUTED,
                        fontSize: 13,
                        cursor: "pointer",
                        textAlign: "left",
                        transition: "border-color 0.15s, color 0.15s",
                      }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = TEAL; e.currentTarget.style.color = TEXT_PRIMARY; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = BORDER; e.currentTarget.style.color = TEXT_MUTED; }}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg, i) => (
                  <div key={i} className="msg-enter" style={styles.messageBubble}>
                    <div style={msg.role === "user" ? styles.avatarUser : styles.avatarBot}>
                      {msg.role === "user" ? "U" : "✦"}
                    </div>
                    <div style={styles.bubble}>
                      <div style={styles.bubbleName}>{msg.role === "user" ? "You" : "DocuMind"}</div>
                      <div style={{ ...styles.bubbleText, ...(msg.role === "user" ? styles.bubbleTextUser : {}) }}>
                        {msg.text}
                      </div>
                      {msg.docs && msg.docs.length > 0 && (
                        <div style={styles.sourcesRow}>
                          {msg.docs.map((doc, j) => (
                            <SourceChip key={j} doc={doc} idx={j} />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {loading && <ThinkingIndicator />}
              </>
            )}
          </div>

          <div style={styles.inputArea}>
            <div style={{ ...styles.inputRow, ...(focused ? styles.inputRowFocused : {}) }}>
              <textarea
                ref={textareaRef}
                style={styles.textarea}
                placeholder="Ask about revenue, margins, risks, comparisons…"
                value={input}
                onChange={e => { setInput(e.target.value); autoResize(); }}
                onKeyDown={handleKeyDown}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                rows={1}
              />
              <button
                style={{ ...styles.sendBtn, ...((!input.trim() || loading) ? styles.sendBtnDisabled : {}) }}
                onClick={sendMessage}
                disabled={!input.trim() || loading}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              </button>
            </div>
            <div style={styles.inputHint}>Enter to send · Shift+Enter for new line</div>
          </div>
        </main>
      </div>
    </>
  );
}