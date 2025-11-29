import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Styles.css";
import { FaDownload, FaTrash, FaHeart, FaRegHeart } from "react-icons/fa";

function ShowPost({ refreshTrigger, currentUser }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchFiles();
  }, []);

  useEffect(() => {
    fetchFiles();
  }, [refreshTrigger]);

  const fetchFiles = async () => {
    if (!currentUser?.user_id) return;
    
    setLoading(true);
    try {
      const response = await axios.get(`https://memory-book-backend.onrender.com/files?user_id=${currentUser.user_id}`);
      setFiles(response.data);
    } catch (error) {
      console.error("Error fetching files", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id) => {
    axios
      .delete(`https://memory-book-backend.onrender.com/delete/${id}`)
      .then(() => {
        fetchFiles();
      })
      .catch((error) => {
        console.error("Error deleting file", error);
      });
  };

  const handleLike = async (fileId) => {
    try {
      const updatedFiles = files.map(file => 
        file._id === fileId 
          ? { ...file, liked: !file.liked } // Just toggle like status
          : file
      );
      setFiles(updatedFiles);
    } catch (error) {
      console.error("Error liking post", error);
    }
  };

  const handleDownload = async (file) => {
    try {
      const response = await fetch(file.file_url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      
      const timestamp = new Date(file.upload_time).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
      link.download = `memorybook-${timestamp}-${currentUser.username}.jpg`;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      alert(`"${file.caption || 'Memory'}" downloaded successfully! 📸`);
    } catch (error) {
      console.error("Download error:", error);
      alert("Error downloading photo. Please try again.");
    }
  };

  const formatTime = (time) => {
    const date = new Date(time);
    return date.toLocaleString(); 
  };

  return (
    <div className="show-posts-container">
      <div className="posts-header">
        <h2>Your Memory Scrapbook</h2>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading your memories...</p>
        </div>
      ) : files.length === 0 ? (
        <div className="empty-scrapbook">
          <p>Your scrapbook is empty! 📚</p>
          <p>Start adding memories using the camera or upload button above.</p>
        </div>
      ) : (
        <div className="posts-grid">
          {files.map((file) => (
            <div key={file._id} className="post-card">
              <div className="post-image-container">
                <img
                  src={file.file_url}
                  alt={file.file_name}
                  className="post-image"
                />
                
                {/* Simple Like button - no counter */}
                <button 
                  className="like-button-overlay"
                  onClick={() => handleLike(file._id)}
                  title={file.liked ? "Unlike this memory" : "Like this memory"}
                >
                  {file.liked ? <FaHeart className="liked" /> : <FaRegHeart />}
                </button>
              </div>
              
              <div className="post-footer">
                <p className="post-caption">{file.caption}</p>
                
                <div className="post-actions">
                  <button
                    className="download-button"
                    onClick={() => handleDownload(file)}
                    title="Download this memory"
                  >
                    <FaDownload /> Save
                  </button>
                  
                  <button
                    className="delete-button"
                    onClick={() => handleDelete(file._id)}
                    title="Delete this memory"
                  >
                    <FaTrash /> Delete
                  </button>
                </div>
                
                <p className="post-time">
                  📸 Added on {formatTime(file.upload_time)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ShowPost;