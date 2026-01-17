import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";

// Replace this with your actual API import
const api = {
  get: async (url) => {
    const response = await fetch(`http://localhost:8000${url}`);
    return { data: await response.json() };
  },
  post: async (url, data) => {
    const response = await fetch(`http://localhost:8000${url}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return { data: await response.json() };
  }
};

export default function Dashboard() {
  const [summary, setSummary] = useState({});
  const [timeline, setTimeline] = useState([]);
  const [posts, setPosts] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [keywords, setKeywords] = useState([]);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [newComment, setNewComment] = useState("");
  const [userName, setUserName] = useState("Team Member");
  const [newPostText, setNewPostText] = useState("");
  const [newPostSource, setNewPostSource] = useState("Twitter");

  const loadData = () => {
    api.get("/dashboard/summary").then(res => {
      setSummary(res.data.summary);
      const data = Object.entries(res.data.timeline).map(([k, v]) => ({
        time: k,
        positive: v.positive || 0,
        neutral: v.neutral || 0,
        negative: v.negative || 0
      }));
      setTimeline(data);
    }).catch(err => console.error(err));

    api.get("/dashboard/posts").then(res => setPosts(res.data)).catch(err => console.error(err));
    api.get("/incidents").then(res => setIncidents(res.data)).catch(err => console.error(err));
    api.get("/dashboard/keywords").then(res => setKeywords(res.data.keywords || [])).catch(err => console.error(err));
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleIngestPost = async () => {
    if (!newPostText.trim()) return;
    try {
      await api.post("/ingest", { text: newPostText, source: newPostSource });
      setNewPostText("");
      loadData();
    } catch (error) {
      console.error("Error ingesting post:", error);
    }
  };

  const handleAddComment = async (incidentId) => {
    if (!newComment.trim()) return;
    try {
      await api.post(`/incidents/${incidentId}/comment`, { user: userName, comment: newComment });
      setNewComment("");
      loadData();
    } catch (error) {
      console.error("Error adding comment:", error);
    }
  };

  const handleCloseIncident = async (incidentId) => {
    try {
      await api.post(`/incidents/${incidentId}/close`);
      loadData();
    } catch (error) {
      console.error("Error closing incident:", error);
    }
  };

  const handleDetectIncidents = async () => {
    try {
      const res = await api.post("/incidents/detect");
      alert(JSON.stringify(res.data, null, 2));
      loadData();
    } catch (error) {
      console.error("Error detecting incidents:", error);
    }
  };

  const getSeverityColor = (severity) => {
    if (severity >= 50) return "#ef4444";
    if (severity >= 25) return "#f59e0b";
    return "#fbbf24";
  };

  return (
    <div style={{ 
      minHeight: "100vh", 
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      padding: 20
    }}>
      <div style={{ maxWidth: 1400, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ 
          background: "rgba(255,255,255,0.95)", 
          backdropFilter: "blur(10px)",
          borderRadius: 20, 
          padding: "30px 40px",
          marginBottom: 24,
          boxShadow: "0 20px 60px rgba(0,0,0,0.3)"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h1 style={{ 
                margin: 0, 
                fontSize: 42, 
                fontWeight: 800,
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                fontFamily: "system-ui, -apple-system, sans-serif"
              }}>
                🔍 Social Sentiment Monitor
              </h1>
              <p style={{ margin: "8px 0 0", color: "#64748b", fontSize: 16 }}>
                Real-time AI-powered sentiment analysis for BrandX
              </p>
            </div>
            <div style={{ 
              background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
              color: "white",
              padding: "12px 24px",
              borderRadius: 12,
              fontSize: 14,
              fontWeight: 600,
              boxShadow: "0 4px 15px rgba(16,185,129,0.4)",
              display: "flex",
              alignItems: "center",
              gap: 8
            }}>
              <span style={{ 
                width: 8, 
                height: 8, 
                background: "white", 
                borderRadius: "50%",
                animation: "pulse 2s infinite"
              }}></span>
              Live Monitoring
            </div>
          </div>
        </div>

        {/* Ingest New Post */}
        <div style={{ 
          background: "rgba(255,255,255,0.95)", 
          backdropFilter: "blur(10px)",
          padding: 30, 
          borderRadius: 20, 
          marginBottom: 24,
          boxShadow: "0 10px 40px rgba(0,0,0,0.2)"
        }}>
          <h3 style={{ margin: "0 0 20px", fontSize: 20, fontWeight: 700, color: "#1e293b" }}>
            📝 Ingest New Post
          </h3>
          <div style={{ display: "flex", gap: 12 }}>
            <input
              type="text"
              placeholder="Enter post text mentioning BrandX..."
              value={newPostText}
              onChange={(e) => setNewPostText(e.target.value)}
              style={{ 
                flex: 1, 
                padding: "14px 18px", 
                borderRadius: 12, 
                border: "2px solid #e2e8f0",
                fontSize: 15,
                outline: "none",
                transition: "all 0.3s ease",
                fontFamily: "system-ui, -apple-system, sans-serif"
              }}
            />
            <select 
              value={newPostSource}
              onChange={(e) => setNewPostSource(e.target.value)}
              style={{ 
                padding: "14px 18px", 
                borderRadius: 12, 
                border: "2px solid #e2e8f0",
                fontSize: 15,
                outline: "none",
                cursor: "pointer",
                fontFamily: "system-ui, -apple-system, sans-serif",
                background: "white"
              }}
            >
              <option>Twitter</option>
              <option>Reddit</option>
              <option>Facebook</option>
              <option>Instagram</option>
            </select>
            <button 
              onClick={handleIngestPost}
              style={{ 
                padding: "14px 32px",
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                color: "white", 
                border: "none", 
                borderRadius: 12,
                cursor: "pointer",
                fontWeight: 600,
                fontSize: 15,
                boxShadow: "0 4px 15px rgba(102,126,234,0.4)",
                transition: "transform 0.2s ease",
                fontFamily: "system-ui, -apple-system, sans-serif"
              }}
            >
              Submit
            </button>
          </div>
        </div>

        {/* Overview Stats */}
        <div style={{ 
          display: "grid", 
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", 
          gap: 20, 
          marginBottom: 24 
        }}>
          <div style={{ 
            background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
            color: "white", 
            padding: 30, 
            borderRadius: 20,
            boxShadow: "0 10px 40px rgba(16,185,129,0.3)",
            position: "relative",
            overflow: "hidden"
          }}>
            <div style={{ position: "absolute", top: -10, right: -10, fontSize: 80, opacity: 0.15 }}>😊</div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, opacity: 0.9 }}>Positive</h3>
            <p style={{ fontSize: 48, fontWeight: 800, margin: "10px 0 5px" }}>{summary.positive || 0}</p>
            <div style={{ fontSize: 13, opacity: 0.8 }}>
              {((summary.positive || 0) + (summary.neutral || 0) + (summary.negative || 0)) > 0 
                ? `${(((summary.positive || 0) / ((summary.positive || 0) + (summary.neutral || 0) + (summary.negative || 0))) * 100).toFixed(1)}% of total`
                : "0% of total"}
            </div>
          </div>

          <div style={{ 
            background: "linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)",
            color: "white", 
            padding: 30, 
            borderRadius: 20,
            boxShadow: "0 10px 40px rgba(251,191,36,0.3)",
            position: "relative",
            overflow: "hidden"
          }}>
            <div style={{ position: "absolute", top: -10, right: -10, fontSize: 80, opacity: 0.15 }}>😐</div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, opacity: 0.9 }}>Neutral</h3>
            <p style={{ fontSize: 48, fontWeight: 800, margin: "10px 0 5px" }}>{summary.neutral || 0}</p>
            <div style={{ fontSize: 13, opacity: 0.8 }}>
              {((summary.positive || 0) + (summary.neutral || 0) + (summary.negative || 0)) > 0 
                ? `${(((summary.neutral || 0) / ((summary.positive || 0) + (summary.neutral || 0) + (summary.negative || 0))) * 100).toFixed(1)}% of total`
                : "0% of total"}
            </div>
          </div>

          <div style={{ 
            background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
            color: "white", 
            padding: 30, 
            borderRadius: 20,
            boxShadow: "0 10px 40px rgba(239,68,68,0.3)",
            position: "relative",
            overflow: "hidden"
          }}>
            <div style={{ position: "absolute", top: -10, right: -10, fontSize: 80, opacity: 0.15 }}>😞</div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, opacity: 0.9 }}>Negative</h3>
            <p style={{ fontSize: 48, fontWeight: 800, margin: "10px 0 5px" }}>{summary.negative || 0}</p>
            <div style={{ fontSize: 13, opacity: 0.8 }}>
              {((summary.positive || 0) + (summary.neutral || 0) + (summary.negative || 0)) > 0 
                ? `${(((summary.negative || 0) / ((summary.positive || 0) + (summary.neutral || 0) + (summary.negative || 0))) * 100).toFixed(1)}% of total`
                : "0% of total"}
            </div>
          </div>

          <div style={{ 
            background: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
            color: "white", 
            padding: 30, 
            borderRadius: 20,
            boxShadow: "0 10px 40px rgba(139,92,246,0.3)",
            position: "relative",
            overflow: "hidden"
          }}>
            <div style={{ position: "absolute", top: -10, right: -10, fontSize: 80, opacity: 0.15 }}>📊</div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, opacity: 0.9 }}>Total Posts</h3>
            <p style={{ fontSize: 48, fontWeight: 800, margin: "10px 0 5px" }}>
              {(summary.positive || 0) + (summary.neutral || 0) + (summary.negative || 0)}
            </p>
            <div style={{ fontSize: 13, opacity: 0.8 }}>Monitored in real-time</div>
          </div>
        </div>

        {/* Sentiment Trend Chart */}
        <div style={{ 
          background: "rgba(255,255,255,0.95)", 
          padding: 30, 
          borderRadius: 20, 
          marginBottom: 24, 
          boxShadow: "0 10px 40px rgba(0,0,0,0.2)" 
        }}>
          <h3 style={{ margin: "0 0 24px", fontSize: 22, fontWeight: 700, color: "#1e293b" }}>
            📊 Sentiment Trends Over Time
          </h3>
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={timeline}>
              <XAxis dataKey="time" stroke="#94a3b8" style={{ fontSize: 12 }} />
              <YAxis stroke="#94a3b8" style={{ fontSize: 12 }} />
              <Tooltip 
                contentStyle={{ 
                  background: "rgba(255,255,255,0.98)", 
                  border: "none", 
                  borderRadius: 12,
                  boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
                  padding: 12
                }}
              />
              <Legend wrapperStyle={{ paddingTop: 20 }} />
              <Line dataKey="positive" stroke="#10b981" strokeWidth={3} dot={{ r: 5, fill: "#10b981" }} activeDot={{ r: 7 }} />
              <Line dataKey="neutral" stroke="#fbbf24" strokeWidth={3} dot={{ r: 5, fill: "#fbbf24" }} activeDot={{ r: 7 }} />
              <Line dataKey="negative" stroke="#ef4444" strokeWidth={3} dot={{ r: 5, fill: "#ef4444" }} activeDot={{ r: 7 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Trending Keywords */}
        {keywords.length > 0 && (
          <div style={{ 
            background: "rgba(255,255,255,0.95)", 
            padding: 30, 
            borderRadius: 20, 
            marginBottom: 24, 
            boxShadow: "0 10px 40px rgba(0,0,0,0.2)" 
          }}>
            <h3 style={{ margin: "0 0 20px", fontSize: 22, fontWeight: 700, color: "#1e293b" }}>
              🔥 Trending Keywords (Negative Posts)
            </h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              {keywords.map((kw, i) => (
                <span 
                  key={i} 
                  style={{ 
                    background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
                    color: "white", 
                    padding: "10px 20px", 
                    borderRadius: 50,
                    fontSize: 14,
                    fontWeight: 600,
                    boxShadow: "0 4px 15px rgba(239,68,68,0.3)",
                    transition: "transform 0.2s ease"
                  }}
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Incidents Section */}
        <div style={{ 
          background: "rgba(255,255,255,0.95)", 
          padding: 30, 
          borderRadius: 20, 
          marginBottom: 24, 
          boxShadow: "0 10px 40px rgba(0,0,0,0.2)" 
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <h3 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#1e293b" }}>
              🚨 Detected Incidents ({incidents.length})
            </h3>
            <button 
              onClick={handleDetectIncidents}
              style={{ 
                padding: "12px 24px",
                background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
                color: "white", 
                border: "none", 
                borderRadius: 12,
                cursor: "pointer",
                fontWeight: 600,
                fontSize: 14,
                boxShadow: "0 4px 15px rgba(245,158,11,0.4)",
                transition: "transform 0.2s ease"
              }}
            >
              🔍 Detect New Incidents
            </button>
          </div>
          
          {incidents.length === 0 ? (
            <div style={{ 
              textAlign: "center", 
              padding: "60px 20px",
              color: "#64748b"
            }}>
              <div style={{ fontSize: 72, marginBottom: 16 }}>🎉</div>
              <div style={{ fontSize: 20, fontWeight: 600, marginBottom: 8 }}>No incidents detected</div>
              <div style={{ fontSize: 15 }}>Everything looks good!</div>
            </div>
          ) : (
            <div>
              {incidents.map((inc) => (
                <div 
                  key={inc.id} 
                  style={{ 
                    border: `3px solid ${getSeverityColor(inc.severity)}`,
                    borderRadius: 16,
                    padding: 20,
                    marginBottom: 16,
                    background: inc.status === "closed" ? "#f8fafc" : "white",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.08)"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                    <div>
                      <h4 style={{ margin: 0, color: getSeverityColor(inc.severity), fontSize: 18, fontWeight: 700 }}>
                        Severity: {inc.severity} | Volume: {inc.negative_volume} negative posts
                      </h4>
                      <p style={{ fontSize: 13, color: "#64748b", margin: "8px 0 0" }}>
                        Detected: {new Date(inc.detected_at).toLocaleString()} | Status: {inc.status.toUpperCase()}
                      </p>
                    </div>
                    {inc.status === "open" && (
                      <button 
                        onClick={() => handleCloseIncident(inc.id)}
                        style={{ 
                          padding: "8px 20px",
                          background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                          color: "white", 
                          border: "none", 
                          borderRadius: 10,
                          cursor: "pointer",
                          fontWeight: 600,
                          fontSize: 13,
                          boxShadow: "0 4px 12px rgba(16,185,129,0.3)"
                        }}
                      >
                        ✓ Close
                      </button>
                    )}
                  </div>

                  {/* Sample Posts */}
                  {inc.sample_posts && inc.sample_posts.length > 0 && (
                    <div style={{ marginTop: 15, padding: 15, background: "#f8fafc", borderRadius: 10 }}>
                      <strong style={{ fontSize: 14, color: "#1e293b" }}>Sample Posts:</strong>
                      <ul style={{ margin: "10px 0 0", paddingLeft: 20 }}>
                        {inc.sample_posts.slice(0, 3).map((post) => (
                          <li key={post.id} style={{ fontSize: 13, color: "#475569", marginBottom: 8, lineHeight: 1.6 }}>
                            "{post.text}"
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Comments */}
                  {inc.comments && inc.comments.length > 0 && (
                    <div style={{ marginTop: 15, background: "#f1f5f9", padding: 15, borderRadius: 10 }}>
                      <strong style={{ fontSize: 14, color: "#1e293b" }}>Team Comments:</strong>
                      {inc.comments.map((c) => (
                        <div key={c.id} style={{ marginTop: 10, fontSize: 13, color: "#475569" }}>
                          <strong>{c.user}:</strong> {c.comment}
                          <span style={{ fontSize: 12, color: "#94a3b8", marginLeft: 10 }}>
                            {new Date(c.timestamp).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Comment */}
                  <div style={{ marginTop: 15, display: "flex", gap: 10 }}>
                    <input
                      type="text"
                      placeholder="Your name"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      style={{ 
                        width: 160, 
                        padding: "10px 14px", 
                        borderRadius: 10, 
                        border: "2px solid #e2e8f0", 
                        fontSize: 13,
                        outline: "none"
                      }}
                    />
                    <input
                      type="text"
                      placeholder="Add a comment or action note..."
                      value={selectedIncident === inc.id ? newComment : ""}
                      onFocus={() => setSelectedIncident(inc.id)}
                      onChange={(e) => setNewComment(e.target.value)}
                      style={{ 
                        flex: 1, 
                        padding: "10px 14px", 
                        borderRadius: 10, 
                        border: "2px solid #e2e8f0", 
                        fontSize: 13,
                        outline: "none"
                      }}
                    />
                    <button 
                      onClick={() => handleAddComment(inc.id)}
                      style={{ 
                        padding: "10px 24px",
                        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                        color: "white", 
                        border: "none", 
                        borderRadius: 10,
                        cursor: "pointer",
                        fontWeight: 600,
                        fontSize: 13,
                        boxShadow: "0 4px 12px rgba(102,126,234,0.3)"
                      }}
                    >
                      Comment
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Posts */}
        <div style={{ 
          background: "rgba(255,255,255,0.95)", 
          padding: 30, 
          borderRadius: 20, 
          boxShadow: "0 10px 40px rgba(0,0,0,0.2)" 
        }}>
          <h3 style={{ margin: "0 0 20px", fontSize: 22, fontWeight: 700, color: "#1e293b" }}>
            💬 Recent Posts ({posts.length})
          </h3>
          <div style={{ maxHeight: 500, overflowY: "auto", paddingRight: 10 }}>
            {posts.map(p => {
              const sentimentConfig = {
                positive: { color: "#10b981", emoji: "😊", bg: "#d1fae5", border: "#10b981" },
                neutral: { color: "#fbbf24", emoji: "😐", bg: "#fef3c7", border: "#fbbf24" },
                negative: { color: "#ef4444", emoji: "😞", bg: "#fee2e2", border: "#ef4444" }
              };
              const config = sentimentConfig[p.sentiment];
              
              return (
                <div 
                  key={p.id} 
                  style={{ 
                    padding: 18,
                    marginBottom: 12, 
                    borderLeft: `4px solid ${config.border}`,
                    background: config.bg,
                    borderRadius: 12,
                    transition: "all 0.2s ease"
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                    <span style={{ fontSize: 22 }}>{config.emoji}</span>
                    <span 
                      style={{ 
                        background: config.color,
                        color: "white",
                        padding: "4px 12px",
                        borderRadius: 6,
                        fontSize: 11,
                        fontWeight: 700,
                        letterSpacing: 0.5
                      }}
                    >
                      {p.sentiment.toUpperCase()}
                    </span>
                    <span style={{ fontSize: 13, color: "#64748b" }}>
                      {p.source} • {new Date(p.timestamp).toLocaleString()}
                    </span>
                    <span style={{ 
                      marginLeft: "auto",
                      fontSize: 12,
                      color: "#64748b",
                      background: "white",
                      padding: "4px 10px",
                      borderRadius: 6,
                      fontWeight: 600
                    }}>
                      {(p.confidence * 100).toFixed(0)}% confidence
                    </span>
                  </div>
                  <p style={{ margin: 0, color: "#1e293b", fontSize: 15, lineHeight: 1.6 }}>
                    {p.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}