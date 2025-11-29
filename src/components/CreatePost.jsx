import React, { useState } from "react";
import axios from "axios";
import "./Styles.css";

function CreatePost({ setRefreshTrigger, currentUser }){
  const [file, setFile] = useState(null);
  const [caption, setCaption] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const fileInputRef = React.useRef(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      // File size validation - 5MB limit
      if (selectedFile.size > 5 * 1024 * 1024) {
        setMessage("File too large! Please choose image under 5MB.");
        setFile(null);
        fileInputRef.current.value = "";
        return;
      }
      
      // File type validation
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
      if (!validTypes.includes(selectedFile.type)) {
        setMessage("Please select a valid image file (JPEG, PNG, GIF).");
        setFile(null);
        fileInputRef.current.value = "";
        return;
      }
      
      setFile(selectedFile);
      setMessage(""); // Clear any previous messages
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!file || !caption.trim()) {
      setMessage("Please add a caption and select a file.");
      return;
    }

    setLoading(true);
    setMessage("Uploading your memory...");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("username", currentUser.username);
    formData.append("caption", caption);
    formData.append("user_id", currentUser.user_id);

    try {
      await axios.post("https://memory-book-backend.onrender.com/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 30000, // 30 second timeout
      });
      
      setMessage("✅ Memory saved successfully!");
      setRefreshTrigger((prev) => prev + 1);
      setCaption("");
      setFile(null);
      
      // Clear file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      
      // Auto-clear success message after 3 seconds
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      console.error(error);
      if (error.code === 'ECONNABORTED') {
        setMessage("❌ Upload timeout! Please try again.");
      } else {
        setMessage("❌ Error saving memory. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-post-container">
      <h2>Add a Memory</h2>
      <form onSubmit={handleSubmit} className="upload-form">
        <textarea
          placeholder="Write your memory caption..."
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          className="caption-input"
          disabled={loading}
        />

        <input
          type="file"
          onChange={handleFileChange}
          className="file-input"
          ref={fileInputRef}
          accept="image/jpeg, image/jpg, image/png, image/gif"
          disabled={loading}
        />

        <button 
          type="submit" 
          className="upload-button"
          disabled={loading}
        >
          {loading ? "⏳ Uploading..." : "💾 Save to MemoryBook"}
        </button>
      </form>
      
      {message && (
        <p className={`message ${message.includes('❌') ? 'error' : 'success'}`}>
          {message}
        </p>
      )}
    </div>
  );
};

export default CreatePost;