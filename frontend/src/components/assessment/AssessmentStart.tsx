import { useState } from 'react';
import type { FC } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetCategoriesQuery } from '../../store/api/categoriesApi';
import '../../styles/AssessmentStart.css';

interface AssessmentStartProps {
  onStart?: (categoryId: string) => void;
}

export const AssessmentStart: FC<AssessmentStartProps> = ({ onStart }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const navigate = useNavigate();

  // Load categories from RTK Query
  const { data: categories = [], isLoading, error } = useGetCategoriesQuery();

  const handleStartAssessment = () => {
    if (!selectedCategory) {
      return;
    }

    // Notify parent if callback provided
    if (onStart) {
      onStart(selectedCategory);
    }

    // Navigate to assessment page
    navigate(`/assessment/${selectedCategory}`);
  };

  const selectedCategoryData = categories.find(cat => cat.id === selectedCategory);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Technical Assessment
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Choose a technology category and test your knowledge with 20 carefully crafted questions.
          You'll have 20 minutes to complete the assessment.
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex">
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">
                Error
              </h3>
              <p className="text-sm text-red-700 mt-1">Failed to load categories. Please try again.</p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {categories.map((category) => (
          <div
            key={category.id}
            className={`relative rounded-lg border-2 p-6 cursor-pointer transition-all duration-200 hover:shadow-lg ${selectedCategory === category.id
              ? 'border-blue-500 bg-blue-50 shadow-md'
              : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            onClick={() => setSelectedCategory(category.id)}
          >
            <div className="flex items-start">
              <div
                className="flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center text-white text-xl font-bold bg-blue-600"
              >
                {category.iconUrl ? (
                  <img src={category.iconUrl} alt={category.name} className="w-8 h-8" />
                ) : (
                  category.name.charAt(0)
                )}
              </div>
              <div className="ml-4 flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {category.name}
                </h3>
                <p className="text-gray-600 text-sm mb-3">
                  {category.description}
                </p>
                <div className="flex items-center text-sm text-gray-500">
                  <span className="mr-4">
                    📝 {category.questionCount} questions available
                  </span>
                  <span>⏱️ 20 minutes</span>
                </div>
              </div>
            </div>
            {selectedCategory === category.id && (
              <div className="absolute top-4 right-4">
                <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {selectedCategoryData && (
        <div className="bg-gray-50 rounded-lg p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Assessment Details for {selectedCategoryData.name}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="font-medium text-gray-700">Questions:</span>
              <p className="text-gray-600">20 multiple choice questions</p>
            </div>
            <div>
              <span className="font-medium text-gray-700">Time Limit:</span>
              <p className="text-gray-600">20 minutes maximum</p>
            </div>
            <div>
              <span className="font-medium text-gray-700">Scoring:</span>
              <p className="text-gray-600">Percentage score with detailed explanations</p>
            </div>
          </div>
        </div>
      )}

      <div className="text-center">
        <button
          onClick={handleStartAssessment}
          disabled={!selectedCategory}
          className={`px-8 py-3 rounded-lg font-semibold text-white transition-all duration-200 ${selectedCategory
            ? 'bg-blue-600 hover:bg-blue-700 shadow-md hover:shadow-lg'
            : 'bg-gray-300 cursor-not-allowed'
            }`}
        >
          Start Assessment
        </button>

        {selectedCategory && (
          <p className="text-sm text-gray-500 mt-3">
            Click to begin your {selectedCategoryData?.name} assessment
          </p>
        )}
      </div>
    </div>
  );
};