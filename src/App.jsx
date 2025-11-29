import React, { useState, useEffect } from "react";
import CreatePost from "./components/CreatePost";
import ShowPost from "./components/ShowPost";
import Click from "./components/Click"; 
import Login from "./components/Login";
import Signup from "./components/Signup";
import "./components/Styles.css";
import { RiScissorsLine } from "react-icons/ri";
import { BsCameraFill, BsImages, BsCalendar3 } from "react-icons/bs";
import { FaSignOutAlt, FaHeart } from "react-icons/fa";

const App = () => {
  const [showCreate, setShowCreate] = useState(false);
  const [showClick, setShowClick] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [memoryStats, setMemoryStats] = useState({ total: 0, thisMonth: 0 });
  const [posts, setPosts] = useState([]);
  
  // Authentication State
  const [currentUser, setCurrentUser] = useState(null);
  const [showLogin, setShowLogin] = useState(true);
  const [showSignup, setShowSignup] = useState(false);

  const toggleCreatePost = () => setShowCreate((prev) => !prev);
  const refreshPosts = () => setRefreshTrigger((prev) => prev + 1);
  const toggleClick = () => setShowClick((prev) => !prev);

  // Fetch posts and calculate stats
  useEffect(() => {
    if (currentUser?.user_id) {
      fetch(`https://memory-book-backend.onrender.com/files?user_id=${currentUser.user_id}`)
        .then(response => response.json())
        .then(data => {
          setPosts(data);
          
          // Calculate stats
          const total = data.length;
          const currentMonth = new Date().getMonth();
          const currentYear = new Date().getFullYear();
          const thisMonth = data.filter(post => {
            const postDate = new Date(post.upload_time);
            return postDate.getMonth() === currentMonth && postDate.getFullYear() === currentYear;
          }).length;
          
          setMemoryStats({ total, thisMonth });
        })
        .catch(error => console.error("Error fetching posts:", error));
    }
  }, [refreshTrigger, currentUser]);

  // Authentication Functions
  const handleLogin = (username, user_id) => {
    setCurrentUser({ username, user_id });
    setShowLogin(false);
    setShowSignup(false);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setShowLogin(true);
    setShowCreate(false);
    setShowClick(false);
    setMemoryStats({ total: 0, thisMonth: 0 });
    setPosts([]);
  };

  const switchToSignup = () => {
    setShowLogin(false);
    setShowSignup(true);
  };

  const switchToLogin = () => {
    setShowSignup(false);
    setShowLogin(true);
  };

  // Show Authentication if no user logged in
  if (!currentUser) {
    return (
      <>
        {showLogin && <Login onLogin={handleLogin} switchToSignup={switchToSignup} />}
        {showSignup && <Signup onLogin={handleLogin} switchToLogin={switchToLogin} />}
      </>
    );
  }

  // Main App when user is logged in
  return (
    <div className="app-container">
      <header className="app-header">
        <div>
          <h1>
            <span className="scrapbook-icon"><RiScissorsLine /></span>
            <span className="logo">MemoryBook</span>
          </h1>
          <div className="memory-stats">
            <div className="stat-item">
              <BsImages className="stat-icon" />
              <span>{memoryStats.total} Memories</span>
            </div>
            <div className="stat-item">
              <BsCalendar3 className="stat-icon" />
              <span>{memoryStats.thisMonth} This Month</span>
            </div>
            <div className="stat-item">
              <FaHeart className="stat-icon" />
              <span>Your Story</span>
            </div>
          </div>
        </div>
        <div className="user-info">
          <span className="welcome-text">Welcome, {currentUser.username}!</span>
          <button className="logout-button" onClick={handleLogout}>
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </header>

      <main>
        <div className="action-buttons">
          <button className="plus-button" onClick={toggleCreatePost}>+</button>  
          <button className="camera-button" onClick={toggleClick}>
            <BsCameraFill/> Capture
          </button>
        </div>

        {showCreate && <CreatePost setRefreshTrigger={setRefreshTrigger} currentUser={currentUser} />}
        {showClick && <Click onClose={toggleClick} onUpload={refreshPosts} currentUser={currentUser} />} 

        <ShowPost refreshTrigger={refreshTrigger} currentUser={currentUser} />
      </main>
    </div>
  );
};

export default App;