import { useState, useEffect } from 'react';
import axios from 'axios';

function FeedbackForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    dish: '',
    rating: '',
    comments: ''
  });

  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [dishesLoading, setDishesLoading] = useState(true);

  // Fetch dishes on component mount
  useEffect(() => {
    fetchDishes();
  }, []);

  const fetchDishes = async () => {
    try {
      setDishesLoading(true);
      const response = await axios.get('/api/dishes');
      if (response.data.success) {
        setDishes(response.data.dishes);
      }
    } catch (error) {
      console.error('Error fetching dishes:', error);
      setMessage({
        type: 'error',
        text: 'Failed to load dishes. Please refresh the page.'
      });
    } finally {
      setDishesLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear message when user starts typing
    if (message.text) {
      setMessage({ type: '', text: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.name || !formData.email || !formData.dish || !formData.rating) {
      setMessage({
        type: 'error',
        text: 'Please fill in all required fields'
      });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await axios.post('/api/feedback', formData);
      
      if (response.data.success) {
        setMessage({
          type: 'success',
          text: 'Thank you! Your feedback has been submitted successfully.'
        });
        // Reset form
        setFormData({
          name: '',
          email: '',
          dish: '',
          rating: '',
          comments: ''
        });
      }
    } catch (error) {
      console.error('Error submitting feedback:', error);
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to submit feedback. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      const response = await axios.get('/api/feedback/export', {
        responseType: 'blob'
      });
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'feedback_export.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      setMessage({
        type: 'success',
        text: 'CSV file downloaded successfully!'
      });
    } catch (error) {
      console.error('Error exporting CSV:', error);
      setMessage({
        type: 'error',
        text: 'Failed to download CSV. Please try again.'
      });
    }
  };

  return (
    <div style={styles.outerContainer}>
      <div style={styles.card}>
        <h1 style={styles.title}>🍽️ Restaurant Feedback</h1>
        <p style={styles.subtitle}>We value your opinion! Please share your experience.</p>

        {message.text && (
          <div style={{
            ...styles.message,
            backgroundColor: message.type === 'success' ? '#d4edda' : '#f8d7da',
            color: message.type === 'success' ? '#155724' : '#721c24',
            border: `1px solid ${message.type === 'success' ? '#c3e6cb' : '#f5c6cb'}`
          }}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label}>
              Name <span style={styles.required}>*</span>
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              style={styles.input}
              placeholder="Enter your name"
              required
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>
              Email <span style={styles.required}>*</span>
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              style={styles.input}
              placeholder="Enter your email"
              required
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>
              Dish <span style={styles.required}>*</span>
            </label>
            <select
              name="dish"
              value={formData.dish}
              onChange={handleChange}
              style={styles.select}
              required
              disabled={dishesLoading}
            >
              <option value="">
                {dishesLoading ? 'Loading dishes...' : 'Select a dish'}
              </option>
              {dishes.map(dish => (
                <option key={dish.id} value={dish.name}>
                  {dish.name}
                </option>
              ))}
            </select>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>
              Rating <span style={styles.required}>*</span>
            </label>
            <select
              name="rating"
              value={formData.rating}
              onChange={handleChange}
              style={styles.select}
              required
            >
              <option value="">Select rating</option>
              <option value="5">⭐⭐⭐⭐⭐ Excellent (5)</option>
              <option value="4">⭐⭐⭐⭐ Good (4)</option>
              <option value="3">⭐⭐⭐ Average (3)</option>
              <option value="2">⭐⭐ Below Average (2)</option>
              <option value="1">⭐ Poor (1)</option>
            </select>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Comments (Optional)</label>
            <textarea
              name="comments"
              value={formData.comments}
              onChange={handleChange}
              style={styles.textarea}
              placeholder="Share your thoughts about the dish..."
              rows="4"
            />
          </div>

          <button
            type="submit"
            style={styles.submitButton}
            disabled={loading}
          >
            {loading ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </form>

        <div style={styles.exportSection}>
          
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: 'calc(100vh - 60px)',
    backgroundColor: '#f5f5f5',
    padding: '20px',
    fontFamily: 'Arial, sans-serif'
  },
  card: {
    maxWidth: '800px',
    margin: '0 auto',
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '40px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  title: {
    textAlign: 'center',
    color: '#333',
    marginBottom: '10px',
    fontSize: '28px'
  },
  subtitle: {
    textAlign: 'center',
    color: '#666',
    marginBottom: '30px',
    fontSize: '14px'
  },
  message: {
    padding: '12px',
    borderRadius: '4px',
    marginBottom: '20px',
    fontSize: '14px'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  label: {
    fontWeight: '600',
    color: '#333',
    fontSize: '14px'
  },
  required: {
    color: '#e74c3c'
  },
  input: {
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '14px',
    outline: 'none',
    transition: 'border-color 0.3s'
  },
  select: {
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '14px',
    outline: 'none',
    backgroundColor: 'white',
    color: '#333',
    cursor: 'pointer'
  },
  textarea: {
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '14px',
    outline: 'none',
    resize: 'vertical',
    fontFamily: 'Arial, sans-serif'
  },
  submitButton: {
    padding: '12px',
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.3s',
    marginTop: '10px'
  },
  exportSection: {
    marginTop: '30px',
    paddingTop: '30px',
    borderTop: '1px solid #eee'
  },
  exportButton: {
    width: '100%',
    padding: '12px',
    backgroundColor: '#27ae60',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.3s'
  }
};

export default FeedbackForm;