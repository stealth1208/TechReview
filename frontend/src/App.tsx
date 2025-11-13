import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import AssessmentPage from './pages/AssessmentPage';
import ResultsPage from './pages/ResultsPage';
import Layout from './components/common/Layout.tsx';
import './App.css';

// Placeholder component - will be implemented in Phase 4 (User Story 2)
const LoginPage = () => <div>Login Page - Coming Soon</div>;

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/assessment/:categoryId" element={<AssessmentPage />} />
          <Route path="/results/:assessmentId" element={<ResultsPage />} />
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
