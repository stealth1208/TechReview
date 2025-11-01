import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetCategoriesQuery } from '../store/api/categoriesApi';
import { useAppSelector } from '../hooks/useAppSelector';
import CategoryCard from '../components/common/CategoryCard';
import '../styles/HomePage.css';

export default function HomePage() {
  const navigate = useNavigate();
  const { data: categories, isLoading, error } = useGetCategoriesQuery();
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    document.title = 'TechAssess - Technical Assessment Platform';
  }, []);

  const handleStartAssessment = (categoryId: string) => {
    navigate(`/assessment/${categoryId}`);
  };

  if (isLoading) {
    return (
      <div className="homepage">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading categories...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="homepage">
        <div className="error-container">
          <h2>Error Loading Categories</h2>
          <p>Unable to load assessment categories. Please try again later.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="homepage">
      <header className="hero-section">
        <h1>Welcome to TechAssess</h1>
        <p className="subtitle">
          Test your technical knowledge with AI-generated assessments
        </p>
        {!isAuthenticated && (
          <div className="guest-info">
            <p>
              ✨ Try assessments as a guest or{' '}
              <button
                className="inline-link-button"
                onClick={() => navigate('/login')}
              >
                sign in
              </button>{' '}
              to save your progress
            </p>
          </div>
        )}
        {isAuthenticated && user && (
          <div className="user-greeting">
            <p>Welcome back, {user.firstName}! 👋</p>
          </div>
        )}
      </header>

      <section className="categories-section">
        <h2>Choose a Category</h2>
        <div className="categories-grid">
          {categories?.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              onStartAssessment={handleStartAssessment}
            />
          ))}
        </div>
      </section>

      <section className="how-it-works">
        <h2>How It Works</h2>
        <div className="steps">
          <div className="step">
            <div className="step-number">1</div>
            <h3>Select a Category</h3>
            <p>Choose a technical area you want to assess</p>
          </div>
          <div className="step">
            <div className="step-number">2</div>
            <h3>Answer 20 Questions</h3>
            <p>Complete the assessment within 20 minutes</p>
          </div>
          <div className="step">
            <div className="step-number">3</div>
            <h3>Get Instant Feedback</h3>
            <p>Review your score and learn from detailed explanations</p>
          </div>
        </div>
      </section>
    </div>
  );
}
