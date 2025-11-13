import '../../styles/CategoryCard.css';

interface Category {
  id: string;
  name: string;
  description: string;
  iconUrl?: string;
  difficulty: string;
  isActive: boolean;
  questionCount: number;
}

interface CategoryCardProps {
  category: Category;
  onStartAssessment: (categoryId: string) => void;
}

export default function CategoryCard({
  category,
  onStartAssessment,
}: CategoryCardProps) {
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'beginner':
        return '#10b981'; // green
      case 'intermediate':
      case 'middle':
        return '#3b82f6'; // blue
      case 'advanced':
      case 'senior':
        return '#8b5cf6'; // purple
      default:
        return '#6b7280'; // gray
    }
  };

  const getDifficultyIcon = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'beginner':
        return '⭐';
      case 'intermediate':
      case 'middle':
        return '⭐⭐';
      case 'advanced':
      case 'senior':
        return '⭐⭐⭐';
      default:
        return '⭐';
    }
  };

  return (
    <div className="category-card">
      {category.iconUrl && (
        <div className="category-icon">
          <img src={category.iconUrl} alt={category.name} />
        </div>
      )}
      {!category.iconUrl && (
        <div className="category-icon-placeholder">
          <span className="icon-text">{category.name.charAt(0)}</span>
        </div>
      )}

      <div className="category-content">
        <h3 className="category-name">{category.name}</h3>
        <p className="category-description">{category.description}</p>

        <div className="category-meta">
          <span
            className="difficulty-badge"
            style={{ backgroundColor: getDifficultyColor(category.difficulty) }}
          >
            {getDifficultyIcon(category.difficulty)} {category.difficulty}
          </span>
          <span className="question-count">
            {category.questionCount} questions
          </span>
        </div>
      </div>

      <button
        className="start-button"
        onClick={() => onStartAssessment(category.id)}
        disabled={!category.isActive}
      >
        {category.isActive ? 'Start Assessment' : 'Coming Soon'}
      </button>
    </div>
  );
}
