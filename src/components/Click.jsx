import React, { useRef, useState } from "react";
import axios from "axios";
import "./Click.css"

const Click = ({ onClose, onUpload, currentUser }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [caption, setCaption] = useState("");
  const [photoTaken, setPhotoTaken] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      videoRef.current.srcObject = stream;
    } catch (error) {
      console.error("Camera error:", error);
      setMessage("❌ Unable to access camera");
    }
  };

  const takePhoto = () => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    const ctx = canvas.getContext("2d");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);
    setPhotoTaken(true);

    video.srcObject.getTracks().forEach(track => track.stop());
  };

  const handleSubmit = async () => {
    if (!caption.trim()) {
      setMessage("❌ Please add a caption!");
      return;
    }

    setLoading(true);
    setMessage("📸 Saving your memory...");

    const canvas = canvasRef.current;
    const imageData = canvas.toDataURL("image/jpeg", 0.8); // 80% quality for faster upload

    try {
      const blob = await (await fetch(imageData)).blob();
      const formData = new FormData();
      formData.append("file", blob, "photo.jpg"); 
      formData.append("username", currentUser.username);
      formData.append("caption", caption);
      formData.append("user_id", currentUser.user_id);

      await axios.post("https://memory-book-backend.onrender.com/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 30000,
      });

      setMessage("✅ Memory captured successfully!");
      setCaption("");
      setPhotoTaken(false);
      onUpload(); 
      
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error) {
      console.error("Upload error:", error);
      if (error.code === 'ECONNABORTED') {
        setMessage("❌ Upload timeout! Please try again.");
      } else {
        setMessage("❌ Error saving memory.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-post-container">
      <h2>📷 Capture Memory</h2>

      <video
        ref={videoRef}
        autoPlay
        style={{ width: "100%", display: photoTaken ? "none" : "block" }}
      />
      <canvas
        ref={canvasRef}
        style={{ display: photoTaken ? "block" : "none", width: "100%" }}
      />

      {!photoTaken && (
        <>
          <button className="upload-button" onClick={startCamera} disabled={loading}>
            📹 Start Camera
          </button>
          <button className="upload-button" onClick={takePhoto} disabled={loading}>
            📸 Take Photo
          </button>
        </>
      )}

      {photoTaken && (
        <>
          <textarea
            className="caption-input"
            placeholder="Add a memory caption..."
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            disabled={loading}
          />
          <br/>
          
          {message && (
            <p className={`message ${message.includes('❌') ? 'error' : 'success'}`}>
              {message}
            </p>
          )}
          
          <button className="upload-button" onClick={handleSubmit} disabled={loading}>
            {loading ? "⏳ Saving..." : "💾 Save to MemoryBook"}
          </button>
        </>
      )}
    </div>
  );
};

export default Click;