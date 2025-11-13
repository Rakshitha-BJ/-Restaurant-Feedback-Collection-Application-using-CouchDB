import { useState } from 'react';
import FeedbackForm from './components/FeedbackForm';
import AdminDashboard from './components/AdminDashboard';
import Navbar from './components/Navbar';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('feedback');

  const handleNavigation = (page) => {
    setCurrentPage(page);
  };

  return (
    <div className="App">
      <Navbar currentPage={currentPage} onNavigate={handleNavigation} />
      {currentPage === 'feedback' ? <FeedbackForm /> : <AdminDashboard />}
    </div>
  );
}

export default App;