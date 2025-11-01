import type { FC } from 'react';
import { useEffect } from 'react';
import { useAppSelector } from '../../hooks/useAppSelector';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { tick } from '../../store/slices/timerSlice';
import '../../styles/AssessmentTimer.css';

export const AssessmentTimer: FC = () => {
  const dispatch = useAppDispatch();
  const { timeRemaining, isRunning } = useAppSelector((state) => state.timer);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      dispatch(tick());
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, dispatch]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimerClass = (): string => {
    if (timeRemaining <= 60) return 'timer-critical'; // Last minute
    if (timeRemaining <= 300) return 'timer-warning'; // Last 5 minutes
    return 'timer-normal';
  };

  const percentage = (timeRemaining / (20 * 60)) * 100;

  return (
    <div className={`assessment-timer ${getTimerClass()}`}>
      <div className="timer-content">
        <div className="timer-icon">⏱️</div>
        <div className="timer-display">
          <div className="timer-label">Time Remaining</div>
          <div className="timer-value">{formatTime(timeRemaining)}</div>
        </div>
      </div>
      <div className="timer-progress-bar">
        <div 
          className="timer-progress-fill"
          style={{ width: `${percentage}%` }}
        />
      </div>
      {timeRemaining <= 60 && (
        <div className="timer-alert">
          ⚠️ Less than 1 minute remaining!
        </div>
      )}
    </div>
  );
};
