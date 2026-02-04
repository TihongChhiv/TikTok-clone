import { useState, useEffect } from "react";
import "./App.css";

// Use HTTP (no HTTPS on ALB yet)
const API_BASE = "http://tiktok-alb-616144929.ap-southeast-2.elb.amazonaws.com";

function App() {
  const [tab, setTab] = useState("foryou");
  const [forYouVideos, setForYouVideos] = useState([]);
  const [followingVideos, setFollowingVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  // Load feeds
  useEffect(() => {
    fetchFeeds();
  }, []);

  const fetchFeeds = () => {
    Promise.all([
      fetch(`${API_BASE}/feed/foryou`).then(res => res.json()),
      fetch(`${API_BASE}/feed/following`).then(res => res.json())
    ])
      .then(([forYouData, followingData]) => {
        setForYouVideos(forYouData);
        setFollowingVideos(followingData);
        setLoading(false);
      })
      .catch(err => {
        console.error("API Error:", err);
        setLoading(false);
      });
  };

  // Upload handler
  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);

    const formData = new FormData();
    formData.append("video", file);
    formData.append("user", "jayden");
    formData.append("caption", "Uploaded from frontend");

    fetch(`${API_BASE}/upload`, {
      method: "POST",
      body: formData
    })
      .then(res => res.json())
      .then(() => {
        setUploading(false);
        fetchFeeds(); // reload feed
      })
      .catch(err => {
        console.error("Upload error:", err);
        setUploading(false);
      });
  };

  const activeVideos = tab === "foryou" ? forYouVideos : followingVideos;

  if (loading) {
    return <div className="loading">Loading feed...</div>;
  }

  return (
    <div className="app">

      {/* UPLOAD BAR */}
      <div className="upload-bar">
        <label className="upload-btn">
          {uploading ? "Uploading..." : "Upload Video"}
          <input
            type="file"
            accept="video/*"
            hidden
            onChange={handleUpload}
          />
        </label>
      </div>

      {/* TOP BAR */}
      <div className="top-bar">
        <span
          className={tab === "foryou" ? "active" : ""}
          onClick={() => setTab("foryou")}
        >
          For You
        </span>

        <span
          className={tab === "following" ? "active" : ""}
          onClick={() => setTab("following")}
        >
          Following
        </span>
      </div>

      {/* FEED */}
      <div className="feed">
        {activeVideos.map((video) => (
          <div className="video-container" key={video.id || video.url}>

            <div className="video-card">

              <video
                src={video.url}
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                controls={false}
                disablePictureInPicture
                controlsList="nodownload nofullscreen noplaybackrate"
              />

              {/* USER + CAPTION */}
              <div className="video-info">
                <h4 className="video-user">{video.username || video.user}</h4>
                <p className="video-caption">{video.caption}</p>
              </div>

              {/* ACTIONS */}
              <div className="video-actions">
                <div className="action-item">❤️ <span>143K</span></div>
                <div className="action-item">💬 <span>1.2K</span></div>
                <div className="action-item">🔗 <span>Share</span></div>
              </div>

            </div>

          </div>
        ))}
      </div>

    </div>
  );
}

export default App;
