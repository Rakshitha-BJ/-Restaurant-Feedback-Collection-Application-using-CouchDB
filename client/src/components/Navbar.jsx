function Navbar({ currentPage, onNavigate }) {
  return (
    <nav className="nav-container">
      <div className="nav-content">
        <div className="nav-brand">
          🍽️ Restaurant Feedback System
        </div>
        <div className="nav-links">
          <button
            className={`nav-link ${currentPage === 'feedback' ? 'active' : ''}`}
            onClick={() => onNavigate('feedback')}
          >
            Submit Feedback
          </button>
          <button
            className={`nav-link ${currentPage === 'admin' ? 'active' : ''}`}
            onClick={() => onNavigate('admin')}
          >
            Admin Dashboard
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;