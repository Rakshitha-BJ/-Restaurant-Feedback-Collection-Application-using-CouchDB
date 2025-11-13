import { useState, useEffect } from 'react';
import axios from 'axios';

function AdminDashboard() {
  const [feedbackList, setFeedbackList] = useState([]);
  const [filteredFeedback, setFilteredFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    rating: '',
    dish: ''
  });
  const [availableDishes, setAvailableDishes] = useState([]);
  
  // Dish management states
  const [dishes, setDishes] = useState([]);
  const [showDishModal, setShowDishModal] = useState(false);
  const [editingDish, setEditingDish] = useState(null);
  const [dishForm, setDishForm] = useState({
    name: '',
    category: '',
    price: ''
  });
  const [activeTab, setActiveTab] = useState('feedback'); // 'feedback' or 'dishes'

  useEffect(() => {
    fetchFeedback();
    fetchDishes();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filters, feedbackList]);

  const fetchFeedback = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/feedback');
      if (response.data.success) {
        const feedback = response.data.feedback;
        setFeedbackList(feedback);
        setFilteredFeedback(feedback);
        
        const uniqueDishes = [...new Set(feedback.map(f => f.dish))];
        setAvailableDishes(uniqueDishes);
      }
    } catch (error) {
      console.error('Error fetching feedback:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDishes = async () => {
    try {
      const response = await axios.get('/api/dishes');
      if (response.data.success) {
        setDishes(response.data.dishes);
      }
    } catch (error) {
      console.error('Error fetching dishes:', error);
    }
  };

  const applyFilters = () => {
    let filtered = [...feedbackList];

    if (filters.rating) {
      filtered = filtered.filter(f => f.rating === parseInt(filters.rating));
    }

    if (filters.dish) {
      filtered = filtered.filter(f => f.dish === filters.dish);
    }

    setFilteredFeedback(filtered);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      rating: '',
      dish: ''
    });
  };

  const handleExportCSV = async () => {
    try {
      const response = await axios.get('/api/feedback/export', {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'feedback_export.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Error exporting CSV:', error);
      alert('Failed to download CSV');
    }
  };

  // Dish Management Functions
  const openAddDishModal = () => {
    setEditingDish(null);
    setDishForm({ name: '', category: '', price: '' });
    setShowDishModal(true);
  };

  const openEditDishModal = (dish) => {
    setEditingDish(dish);
    setDishForm({
      name: dish.name,
      category: dish.category || '',
      price: dish.price || ''
    });
    setShowDishModal(true);
  };

  const closeDishModal = () => {
    setShowDishModal(false);
    setEditingDish(null);
    setDishForm({ name: '', category: '', price: '' });
  };

  const handleDishFormChange = (e) => {
    const { name, value } = e.target;
    setDishForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSaveDish = async (e) => {
    e.preventDefault();
    
    if (!dishForm.name.trim()) {
      alert('Please enter dish name');
      return;
    }

    try {
      if (editingDish) {
        // Update existing dish
        const response = await axios.put(`/api/dishes/${editingDish.id}`, {
          ...dishForm,
          rev: editingDish.rev
        });
        
        if (response.data.success) {
          alert('Dish updated successfully!');
          fetchDishes();
          closeDishModal();
        }
      } else {
        // Add new dish
        const response = await axios.post('/api/dishes', dishForm);
        
        if (response.data.success) {
          alert('Dish added successfully!');
          fetchDishes();
          closeDishModal();
        }
      }
    } catch (error) {
      console.error('Error saving dish:', error);
      alert('Failed to save dish: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleDeleteDish = async (dish) => {
    if (!confirm(`Are you sure you want to delete "${dish.name}"?`)) {
      return;
    }

    try {
      const response = await axios.delete(`/api/dishes/${dish.id}?rev=${dish.rev}`);
      
      if (response.data.success) {
        alert('Dish deleted successfully!');
        fetchDishes();
      }
    } catch (error) {
      console.error('Error deleting dish:', error);
      alert('Failed to delete dish: ' + (error.response?.data?.message || error.message));
    }
  };

  const getStars = (rating) => {
    return '⭐'.repeat(rating);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStats = () => {
    const total = feedbackList.length;
    const avgRating = feedbackList.length > 0
      ? (feedbackList.reduce((sum, f) => sum + f.rating, 0) / total).toFixed(1)
      : 0;
    
    const ratingCounts = [1, 2, 3, 4, 5].map(r => ({
      rating: r,
      count: feedbackList.filter(f => f.rating === r).length
    }));

    return { total, avgRating, ratingCounts };
  };

  const stats = getStats();

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>Loading data...</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <h1 style={styles.title}>📊 Admin Dashboard</h1>
        
        {/* Tab Navigation */}
        <div style={styles.tabContainer}>
          <button
            style={{
              ...styles.tab,
              ...(activeTab === 'feedback' ? styles.tabActive : {})
            }}
            onClick={() => setActiveTab('feedback')}
          >
            📋 Feedback Management
          </button>
          <button
            style={{
              ...styles.tab,
              ...(activeTab === 'dishes' ? styles.tabActive : {})
            }}
            onClick={() => setActiveTab('dishes')}
          >
            🍽️ Dish Management
          </button>
        </div>

        {/* Feedback Management Tab */}
        {activeTab === 'feedback' && (
          <>
            {/* Statistics Cards */}
            <div style={styles.statsGrid}>
              <div style={styles.statCard}>
                <div style={styles.statValue}>{stats.total}</div>
                <div style={styles.statLabel}>Total Feedback</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statValue}>{stats.avgRating} ⭐</div>
                <div style={styles.statLabel}>Average Rating</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statValue}>{availableDishes.length}</div>
                <div style={styles.statLabel}>Dishes Reviewed</div>
              </div>
            </div>

            {/* Rating Distribution */}
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>Rating Distribution</h3>
              <div style={styles.ratingDist}>
                {stats.ratingCounts.reverse().map(({ rating, count }) => (
                  <div key={rating} style={styles.ratingRow}>
                    <span style={styles.ratingLabel}>{rating} ⭐</span>
                    <div style={styles.ratingBar}>
                      <div 
                        style={{
                          ...styles.ratingBarFill,
                          width: `${stats.total > 0 ? (count / stats.total) * 100 : 0}%`
                        }}
                      />
                    </div>
                    <span style={styles.ratingCount}>{count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Filters */}
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>Filter Feedback</h3>
              <div style={styles.filterGrid}>
                <div style={styles.filterGroup}>
                  <label style={styles.label}>Filter by Rating:</label>
                  <select
                    name="rating"
                    value={filters.rating}
                    onChange={handleFilterChange}
                    style={styles.select}
                  >
                    <option value="">All Ratings</option>
                    <option value="5">⭐⭐⭐⭐⭐ (5)</option>
                    <option value="4">⭐⭐⭐⭐ (4)</option>
                    <option value="3">⭐⭐⭐ (3)</option>
                    <option value="2">⭐⭐ (2)</option>
                    <option value="1">⭐ (1)</option>
                  </select>
                </div>

                <div style={styles.filterGroup}>
                  <label style={styles.label}>Filter by Dish:</label>
                  <select
                    name="dish"
                    value={filters.dish}
                    onChange={handleFilterChange}
                    style={styles.select}
                  >
                    <option value="">All Dishes</option>
                    {availableDishes.map(dish => (
                      <option key={dish} value={dish}>{dish}</option>
                    ))}
                  </select>
                </div>

                <div style={styles.filterActions}>
                  <button onClick={clearFilters} style={styles.clearButton}>
                    Clear Filters
                  </button>
                  <button onClick={handleExportCSV} style={styles.exportButton}>
                    📥 Export CSV
                  </button>
                </div>
              </div>

              <div style={styles.resultCount}>
                Showing {filteredFeedback.length} of {feedbackList.length} feedback entries
              </div>
            </div>

            {/* Feedback List */}
            <div style={styles.feedbackGrid}>
              {filteredFeedback.length === 0 ? (
                <div style={styles.noData}>
                  No feedback found matching the selected filters.
                </div>
              ) : (
                filteredFeedback.map((feedback) => (
                  <div key={feedback.id} style={styles.feedbackCard}>
                    <div style={styles.feedbackHeader}>
                      <div>
                        <div style={styles.feedbackName}>{feedback.name}</div>
                        <div style={styles.feedbackEmail}>{feedback.email}</div>
                      </div>
                      <div style={styles.feedbackRating}>
                        {getStars(feedback.rating)}
                      </div>
                    </div>

                    <div style={styles.feedbackDish}>
                      <strong>Dish:</strong> {feedback.dish}
                    </div>

                    {feedback.comments && (
                      <div style={styles.feedbackComments}>
                        <strong>Comments:</strong>
                        <p style={styles.commentsText}>{feedback.comments}</p>
                      </div>
                    )}

                    <div style={styles.feedbackDate}>
                      {formatDate(feedback.submitted_at)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {/* Dish Management Tab */}
        {activeTab === 'dishes' && (
          <>
            <div style={styles.card}>
              <div style={styles.dishHeader}>
                <h3 style={styles.cardTitle}>Manage Dishes</h3>
                <button onClick={openAddDishModal} style={styles.addDishButton}>
                  ➕ Add New Dish
                </button>
              </div>

              <div style={styles.dishGrid}>
                {dishes.length === 0 ? (
                  <div style={styles.noData}>No dishes available. Add a new dish to get started.</div>
                ) : (
                  dishes.map(dish => (
                    <div key={dish.id} style={styles.dishCard}>
                      <div style={styles.dishCardHeader}>
                        <h4 style={styles.dishName}>{dish.name}</h4>
                        <div style={styles.dishPrice}>₹{dish.price || 0}</div>
                      </div>
                      <div style={styles.dishCategory}>{dish.category}</div>
                      <div style={styles.dishActions}>
                        <button
                          onClick={() => openEditDishModal(dish)}
                          style={styles.editButton}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          onClick={() => handleDeleteDish(dish)}
                          style={styles.deleteButton}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}

        {/* Dish Modal */}
        {showDishModal && (
          <div style={styles.modalOverlay} onClick={closeDishModal}>
            <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
              <h3 style={styles.modalTitle}>
                {editingDish ? 'Edit Dish' : 'Add New Dish'}
              </h3>
              
              <form onSubmit={handleSaveDish} style={styles.modalForm}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Dish Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={dishForm.name}
                    onChange={handleDishFormChange}
                    style={styles.input}
                    placeholder="Enter dish name"
                    required
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Category</label>
                  <input
                    type="text"
                    name="category"
                    value={dishForm.category}
                    onChange={handleDishFormChange}
                    style={styles.input}
                    placeholder="e.g., Main Course, Appetizer"
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Price (₹)</label>
                  <input
                    type="number"
                    name="price"
                    value={dishForm.price}
                    onChange={handleDishFormChange}
                    style={styles.input}
                    placeholder="Enter price"
                    min="0"
                    step="0.01"
                  />
                </div>

                <div style={styles.modalActions}>
                  <button type="button" onClick={closeDishModal} style={styles.cancelButton}>
                    Cancel
                  </button>
                  <button type="submit" style={styles.saveButton}>
                    {editingDish ? 'Update Dish' : 'Add Dish'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: 'calc(100vh - 60px)',
    backgroundColor: '#f5f5f5',
    padding: '20px'
  },
  content: {
    maxWidth: '1400px',
    margin: '0 auto'
  },
  loading: {
    textAlign: 'center',
    padding: '40px',
    fontSize: '18px',
    color: '#666'
  },
  title: {
    textAlign: 'center',
    color: '#333',
    marginBottom: '30px',
    fontSize: '32px'
  },
  tabContainer: {
    display: 'flex',
    gap: '10px',
    marginBottom: '30px',
    borderBottom: '2px solid #ddd'
  },
  tab: {
    padding: '12px 24px',
    backgroundColor: 'transparent',
    border: 'none',
    borderBottom: '3px solid transparent',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    color: '#666',
    transition: 'all 0.3s'
  },
  tabActive: {
    color: '#3498db',
    borderBottom: '3px solid #3498db'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px',
    marginBottom: '30px'
  },
  statCard: {
    backgroundColor: 'white',
    padding: '25px',
    borderRadius: '8px',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
    textAlign: 'center'
  },
  statValue: {
    fontSize: '36px',
    fontWeight: 'bold',
    color: '#3498db',
    marginBottom: '8px'
  },
  statLabel: {
    fontSize: '14px',
    color: '#666',
    fontWeight: '500'
  },
  card: {
    backgroundColor: 'white',
    padding: '25px',
    borderRadius: '8px',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
    marginBottom: '30px'
  },
  cardTitle: {
    fontSize: '20px',
    color: '#333',
    marginBottom: '20px',
    fontWeight: '600'
  },
  dishHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    flexWrap: 'wrap',
    gap: '15px'
  },
  addDishButton: {
    padding: '10px 20px',
    backgroundColor: '#27ae60',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer'
  },
  dishGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '20px'
  },
  dishCard: {
    backgroundColor: '#f8f9fa',
    padding: '20px',
    borderRadius: '8px',
    border: '1px solid #e0e0e0'
  },
  dishCardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '10px'
  },
  dishName: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#333',
    margin: 0
  },
  dishPrice: {
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#27ae60'
  },
  dishCategory: {
    fontSize: '14px',
    color: '#666',
    marginBottom: '15px',
    fontStyle: 'italic'
  },
  dishActions: {
    display: 'flex',
    gap: '10px'
  },
  editButton: {
    flex: 1,
    padding: '8px',
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer'
  },
  deleteButton: {
    flex: 1,
    padding: '8px',
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer'
  },
  ratingDist: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  ratingRow: {
    display: 'grid',
    gridTemplateColumns: '80px 1fr 50px',
    alignItems: 'center',
    gap: '15px'
  },
  ratingLabel: {
    fontSize: '14px',
    fontWeight: '500'
  },
  ratingBar: {
    height: '24px',
    backgroundColor: '#e0e0e0',
    borderRadius: '12px',
    overflow: 'hidden'
  },
  ratingBarFill: {
    height: '100%',
    backgroundColor: '#3498db',
    transition: 'width 0.3s ease'
  },
  ratingCount: {
    fontSize: '14px',
    fontWeight: '600',
    textAlign: 'right'
  },
  filterGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px',
    marginBottom: '20px'
  },
  filterGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  label: {
    fontWeight: '600',
    color: '#333',
    fontSize: '14px'
  },
  select: {
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '14px',
    backgroundColor: 'white',
    color: '#333',
    cursor: 'pointer'
  },
  input: {
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '14px',
    outline: 'none'
  },
  filterActions: {
    display: 'flex',
    gap: '10px',
    alignItems: 'flex-end'
  },
  clearButton: {
    padding: '10px 20px',
    backgroundColor: '#95a5a6',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    flex: 1
  },
  exportButton: {
    padding: '10px 20px',
    backgroundColor: '#27ae60',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    flex: 1
  },
  resultCount: {
    fontSize: '14px',
    color: '#666',
    fontStyle: 'italic',
    marginTop: '15px'
  },
  feedbackGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
    gap: '20px'
  },
  noData: {
    gridColumn: '1 / -1',
    textAlign: 'center',
    padding: '40px',
    fontSize: '16px',
    color: '#666',
    backgroundColor: 'white',
    borderRadius: '8px'
  },
  feedbackCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
    transition: 'transform 0.2s, box-shadow 0.2s'
  },
  feedbackHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '15px',
    paddingBottom: '15px',
    borderBottom: '1px solid #eee'
  },
  feedbackName: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#333',
    marginBottom: '4px'
  },
  feedbackEmail: {
    fontSize: '13px',
    color: '#666'
  },
  feedbackRating: {
    fontSize: '18px'
  },
  feedbackDish: {
    fontSize: '14px',
    color: '#555',
    marginBottom: '12px',
    padding: '8px',
    backgroundColor: '#f8f9fa',
    borderRadius: '4px'
  },
  feedbackComments: {
    fontSize: '14px',
    color: '#555',
    marginBottom: '12px'
  },
  commentsText: {
    marginTop: '6px',
    fontSize: '13px',
    color: '#666',
    lineHeight: '1.5',
    fontStyle: 'italic'
  },
  feedbackDate: {
    fontSize: '12px',
    color: '#999',
    textAlign: 'right',
    marginTop: '10px',
    paddingTop: '10px',
    borderTop: '1px solid #eee'
  },
  // Modal styles
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000
  },
  modal: {
    backgroundColor: 'white',
    padding: '30px',
    borderRadius: '8px',
    maxWidth: '500px',
    width: '90%',
    maxHeight: '90vh',
    overflow: 'auto'
  },
  modalTitle: {
    fontSize: '24px',
    fontWeight: '600',
    marginBottom: '20px',
    color: '#333'
  },
  modalForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  modalActions: {
    display: 'flex',
    gap: '10px',
    marginTop: '10px'
  },
  cancelButton: {
    flex: 1,
    padding: '12px',
    backgroundColor: '#95a5a6',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer'
  },
  saveButton: {
    flex: 1,
    padding: '12px',
    backgroundColor: '#27ae60',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer'
  }
};

export default AdminDashboard;