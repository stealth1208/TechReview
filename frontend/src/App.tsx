import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import Layout from './components/common/Layout.tsx';
import './App.css';

// Placeholder components - will be implemented
const AssessmentPage = () => <div>Assessment Page - Coming Soon</div>;
const ResultsPage = () => <div>Results Page - Coming Soon</div>;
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
