import { useEffect, useState } from "react";
import { api } from "./api";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer,
} from "recharts";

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
    });

    api.get("/dashboard/posts").then(res => setPosts(res.data));
    
    api.get("/incidents").then(res => setIncidents(res.data));
    
    api.get("/dashboard/keywords").then(res => setKeywords(res.data.keywords || []));
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000); // Refresh every 5s
    return () => clearInterval(interval);
  }, []);

  const handleIngestPost = async () => {
    if (!newPostText.trim()) return;
    
    try {
      await api.post("/ingest", {
        text: newPostText,
        source: newPostSource
      });
      setNewPostText("");
      loadData();
    } catch (error) {
      console.error("Error ingesting post:", error);
    }
  };

  const handleAddComment = async (incidentId) => {
    if (!newComment.trim()) return;
    
    try {
      await api.post(`/incidents/${incidentId}/comment`, {
        user: userName,
        comment: newComment
      });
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
    if (severity >= 50) return "#e74c3c"; // Red
    if (severity >= 25) return "#f39c12"; // Orange
    return "#f1c40f"; // Yellow
  };

  return (
    <div style={{ padding: 20, fontFamily: "Arial, sans-serif", maxWidth: 1400, margin: "0 auto" }}>
      <h1 style={{ color: "#2c3e50" }}>🔍 Social Sentiment Monitor</h1>
      <p style={{ color: "#7f8c8d" }}>Real-time AI-powered sentiment analysis for BrandX</p>

      {/* Ingest New Post */}
      <div style={{ 
        background: "#ecf0f1", 
        padding: 20, 
        borderRadius: 8, 
        marginBottom: 20 
      }}>
        <h3>📝 Ingest New Post</h3>
        <div style={{ display: "flex", gap: 10 }}>
          <input
            type="text"
            placeholder="Enter post text mentioning BrandX..."
            value={newPostText}
            onChange={(e) => setNewPostText(e.target.value)}
            style={{ flex: 1, padding: 10, borderRadius: 4, border: "1px solid #bdc3c7" }}
          />
          <select 
            value={newPostSource}
            onChange={(e) => setNewPostSource(e.target.value)}
            style={{ padding: 10, borderRadius: 4, border: "1px solid #bdc3c7" }}
          >
            <option>Twitter</option>
            <option>Reddit</option>
            <option>Facebook</option>
            <option>Instagram</option>
          </select>
          <button 
            onClick={handleIngestPost}
            style={{ 
              padding: "10px 20px", 
              background: "#3498db", 
              color: "white", 
              border: "none", 
              borderRadius: 4,
              cursor: "pointer"
            }}
          >
            Submit
          </button>
        </div>
      </div>

      {/* Overview Stats */}
      <div style={{ 
        display: "grid", 
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", 
        gap: 20, 
        marginBottom: 30 
      }}>
        <div style={{ background: "#2ecc71", color: "white", padding: 20, borderRadius: 8 }}>
          <h3>Positive</h3>
          <p style={{ fontSize: 32, margin: 0 }}>{summary.positive || 0}</p>
        </div>
        <div style={{ background: "#f1c40f", color: "white", padding: 20, borderRadius: 8 }}>
          <h3>Neutral</h3>
          <p style={{ fontSize: 32, margin: 0 }}>{summary.neutral || 0}</p>
        </div>
        <div style={{ background: "#e74c3c", color: "white", padding: 20, borderRadius: 8 }}>
          <h3>Negative</h3>
          <p style={{ fontSize: 32, margin: 0 }}>{summary.negative || 0}</p>
        </div>
        <div style={{ background: "#9b59b6", color: "white", padding: 20, borderRadius: 8 }}>
          <h3>Total Posts</h3>
          <p style={{ fontSize: 32, margin: 0 }}>
            {(summary.positive || 0) + (summary.neutral || 0) + (summary.negative || 0)}
          </p>
        </div>
      </div>

      {/* Sentiment Trend Chart */}
      <div style={{ background: "white", padding: 20, borderRadius: 8, marginBottom: 30, boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}>
        <h3>📊 Sentiment Trends Over Time</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={timeline}>
            <XAxis dataKey="time" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line dataKey="positive" stroke="#2ecc71" strokeWidth={2} />
            <Line dataKey="neutral" stroke="#f1c40f" strokeWidth={2} />
            <Line dataKey="negative" stroke="#e74c3c" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Trending Keywords */}
      {keywords.length > 0 && (
        <div style={{ background: "white", padding: 20, borderRadius: 8, marginBottom: 30, boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}>
          <h3>🔥 Trending Keywords (Negative Posts)</h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {keywords.map((kw, i) => (
              <span 
                key={i} 
                style={{ 
                  background: "#e74c3c", 
                  color: "white", 
                  padding: "5px 15px", 
                  borderRadius: 20,
                  fontSize: 14
                }}
              >
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Incidents Section */}
      <div style={{ background: "white", padding: 20, borderRadius: 8, marginBottom: 30, boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3>🚨 Detected Incidents ({incidents.length})</h3>
          <button 
            onClick={handleDetectIncidents}
            style={{ 
              padding: "10px 20px", 
              background: "#e67e22", 
              color: "white", 
              border: "none", 
              borderRadius: 4,
              cursor: "pointer"
            }}
          >
            🔍 Detect New Incidents
          </button>
        </div>
        
        {incidents.length === 0 ? (
          <p style={{ color: "#7f8c8d" }}>No incidents detected yet. Good news! 🎉</p>
        ) : (
          <div style={{ marginTop: 20 }}>
            {incidents.map((inc) => (
              <div 
                key={inc.id} 
                style={{ 
                  border: `3px solid ${getSeverityColor(inc.severity)}`,
                  borderRadius: 8,
                  padding: 15,
                  marginBottom: 15,
                  background: inc.status === "closed" ? "#ecf0f1" : "white"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                  <div>
                    <h4 style={{ margin: 0, color: getSeverityColor(inc.severity) }}>
                      Severity: {inc.severity} | Volume: {inc.negative_volume} negative posts
                    </h4>
                    <p style={{ fontSize: 12, color: "#7f8c8d", margin: "5px 0" }}>
                      Detected: {new Date(inc.detected_at).toLocaleString()} | Status: {inc.status.toUpperCase()}
                    </p>
                  </div>
                  {inc.status === "open" && (
                    <button 
                      onClick={() => handleCloseIncident(inc.id)}
                      style={{ 
                        padding: "5px 15px", 
                        background: "#27ae60", 
                        color: "white", 
                        border: "none", 
                        borderRadius: 4,
                        cursor: "pointer",
                        fontSize: 12
                      }}
                    >
                      ✓ Close
                    </button>
                  )}
                </div>

                {/* Sample Posts */}
                {inc.sample_posts && inc.sample_posts.length > 0 && (
                  <div style={{ marginTop: 10 }}>
                    <strong>Sample Posts:</strong>
                    <ul style={{ margin: "5px 0", paddingLeft: 20 }}>
                      {inc.sample_posts.slice(0, 3).map((post) => (
                        <li key={post.id} style={{ fontSize: 13, color: "#34495e", marginBottom: 5 }}>
                          "{post.text}"
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Comments */}
                {inc.comments && inc.comments.length > 0 && (
                  <div style={{ marginTop: 10, background: "#f8f9fa", padding: 10, borderRadius: 4 }}>
                    <strong>Team Comments:</strong>
                    {inc.comments.map((c) => (
                      <div key={c.id} style={{ marginTop: 8, fontSize: 13 }}>
                        <strong>{c.user}:</strong> {c.comment}
                        <span style={{ fontSize: 11, color: "#7f8c8d", marginLeft: 10 }}>
                          {new Date(c.timestamp).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add Comment */}
                <div style={{ marginTop: 10, display: "flex", gap: 10 }}>
                  <input
                    type="text"
                    placeholder="Your name"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    style={{ width: 150, padding: 8, borderRadius: 4, border: "1px solid #bdc3c7", fontSize: 12 }}
                  />
                  <input
                    type="text"
                    placeholder="Add a comment or action note..."
                    value={selectedIncident === inc.id ? newComment : ""}
                    onFocus={() => setSelectedIncident(inc.id)}
                    onChange={(e) => setNewComment(e.target.value)}
                    style={{ flex: 1, padding: 8, borderRadius: 4, border: "1px solid #bdc3c7", fontSize: 12 }}
                  />
                  <button 
                    onClick={() => handleAddComment(inc.id)}
                    style={{ 
                      padding: "8px 15px", 
                      background: "#3498db", 
                      color: "white", 
                      border: "none", 
                      borderRadius: 4,
                      cursor: "pointer",
                      fontSize: 12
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
      <div style={{ background: "white", padding: 20, borderRadius: 8, boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}>
        <h3>💬 Recent Posts ({posts.length})</h3>
        <div style={{ maxHeight: 400, overflowY: "auto" }}>
          {posts.map(p => {
            const sentimentColors = {
              positive: "#2ecc71",
              neutral: "#f1c40f",
              negative: "#e74c3c"
            };
            
            return (
              <div 
                key={p.id} 
                style={{ 
                  padding: 10, 
                  marginBottom: 10, 
                  borderLeft: `4px solid ${sentimentColors[p.sentiment]}`,
                  background: "#f8f9fa",
                  borderRadius: 4
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                  <div style={{ flex: 1 }}>
                    <span 
                      style={{ 
                        background: sentimentColors[p.sentiment],
                        color: "white",
                        padding: "2px 8px",
                        borderRadius: 3,
                        fontSize: 11,
                        fontWeight: "bold",
                        marginRight: 10
                      }}
                    >
                      {p.sentiment.toUpperCase()}
                    </span>
                    <span style={{ fontSize: 11, color: "#7f8c8d" }}>
                      {p.source} • {new Date(p.timestamp).toLocaleString()} • 
                      Confidence: {(p.confidence * 100).toFixed(1)}%
                    </span>
                    <p style={{ margin: "5px 0 0 0", color: "#34495e" }}>{p.text}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}