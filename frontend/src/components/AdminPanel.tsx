import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';

interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: string;
  tags: string[];
}

interface GenerationResult {
  success: boolean;
  result?: {
    categoryName: string;
    totalRequested: number;
    generated: number;
    saved: number;
    questions: Question[];
  };
  error?: string;
}

interface Stats {
  totalQuestions: number;
  bySource: Array<{ source: string; count: number }>;
  byCategory: Array<{ categoryName: string; questionCount: number }>;
}

const AdminPanel: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [connectionTest, setConnectionTest] = useState<{ success: boolean; response?: string; error?: string } | null>(null);

  const testAIConnection = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch('/api/admin/test-ai', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      setConnectionTest(data);
    } catch (error) {
      setConnectionTest({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    } finally {
      setLoading(false);
    }
  };

  const generateQuestionsForAllCategories = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch('/api/admin/generate/all', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ questionsPerCategory: 3 })
      });

      const data = await response.json();
      setResult(data);
    } catch (error) {
      setResult({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    } finally {
      setLoading(false);
    }
  };

  const getStats = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch('/api/admin/stats', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getStats();
  }, []);

  // Only show admin panel to admin users
  if (!user?.email?.includes('admin')) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600">This page is restricted to administrators.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
            <p className="mt-1 text-sm text-gray-600">
              Manage AI question generation and view statistics
            </p>
          </div>

          <div className="p-6 space-y-6">
            {/* AI Connection Test */}
            <div className="border border-gray-200 rounded-lg p-4">
              <h2 className="text-lg font-medium text-gray-900 mb-4">AI Service Connection</h2>
              <button
                onClick={testAIConnection}
                disabled={loading}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Testing...' : 'Test AI Connection'}
              </button>

              {connectionTest && (
                <div className={`mt-4 p-3 rounded-md ${connectionTest.success ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
                  }`}>
                  {connectionTest.success ? (
                    <p>✅ AI service is connected: {connectionTest.response}</p>
                  ) : (
                    <p>❌ AI service error: {connectionTest.error}</p>
                  )}
                </div>
              )}
            </div>

            {/* Question Generation */}
            <div className="border border-gray-200 rounded-lg p-4">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Generate Questions</h2>
              <button
                onClick={generateQuestionsForAllCategories}
                disabled={loading}
                className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:opacity-50"
              >
                {loading ? 'Generating...' : 'Generate 3 Questions per Category'}
              </button>

              {result && (
                <div className={`mt-4 p-4 rounded-md ${result.success ? 'bg-green-50' : 'bg-red-50'
                  }`}>
                  {result.success && result.result ? (
                    <div>
                      <h3 className="font-medium text-green-800 mb-2">Generation Complete!</h3>
                      <div className="text-sm text-green-700">
                        <p>Total Categories Processed: {Array.isArray(result.result) ? result.result.length : 1}</p>
                        {Array.isArray(result.result) ? (
                          result.result.map((categoryResult, index) => (
                            <div key={index} className="mt-2 p-2 bg-white rounded border">
                              <p><strong>{categoryResult.categoryName}:</strong></p>
                              <p>• Generated: {categoryResult.generated}</p>
                              <p>• Saved: {categoryResult.saved}</p>
                            </div>
                          ))
                        ) : (
                          <div className="mt-2 p-2 bg-white rounded border">
                            <p>Generated: {result.result.generated}</p>
                            <p>Saved: {result.result.saved}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <p className="text-red-800">❌ {result.error}</p>
                  )}
                </div>
              )}
            </div>

            {/* Statistics */}
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-medium text-gray-900">Question Statistics</h2>
                <button
                  onClick={getStats}
                  disabled={loading}
                  className="text-blue-600 hover:text-blue-800 text-sm"
                >
                  Refresh
                </button>
              </div>

              {stats ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-medium text-gray-900 mb-2">Total Questions</h3>
                    <p className="text-3xl font-bold text-blue-600">{stats.totalQuestions}</p>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-medium text-gray-900 mb-2">By Source</h3>
                    {stats.bySource.map((source, index) => (
                      <div key={index} className="flex justify-between">
                        <span className="capitalize">{source.source}:</span>
                        <span className="font-medium">{source.count}</span>
                      </div>
                    ))}
                  </div>

                  <div className="md:col-span-2 bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-medium text-gray-900 mb-2">By Category</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {stats.byCategory.map((category, index) => (
                        <div key={index} className="flex justify-between">
                          <span>{category.categoryName}:</span>
                          <span className="font-medium">{category.questionCount}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500">Loading statistics...</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;