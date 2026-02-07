'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, SkipForward, ThumbsUp, ThumbsDown, CheckCircle } from 'lucide-react';
import clsx from 'clsx';
import { tapMapDrill } from '@/store/useStore';

interface DrillTimerProps {
  drills: tapMapDrill[];
  onComplete: (id: string) => void;
  onRate: (id: string, feedback: 'good' | 'bad') => void;
  onFinish: () => void;
}

export default function DrillTimer({ drills, onComplete, onRate, onFinish }: DrillTimerProps) {
  const [currentDrillIndex, setCurrentDrillIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(180); // Default 3 mins
  const [isActive, setIsActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentDrill = drills[currentDrillIndex];
  const isLastDrill = currentDrillIndex === drills.length - 1;

  useEffect(() => {
    // Create audio element for beep
    audioRef.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3'); 
  }, []);

  // Reset timer on drill change
  useEffect(() => {
      setIsActive(false);
      setTimeLeft(180); 
  }, [currentDrillIndex]);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      setIsActive(false);
      if (!isMuted && audioRef.current) {
        audioRef.current.play().catch(e => console.log('Audio play failed', e));
      }
    }

    return () => clearInterval(interval);
  }, [isActive, timeLeft, isMuted]);

  const toggleTimer = () => setIsActive(!isActive);
  
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(180);
  };

  const handleNext = () => {
      // Mark current as complete
      if (currentDrill) {
          onComplete(currentDrill.id);
      }

      if (isLastDrill) {
          onFinish();
      } else {
          setCurrentDrillIndex(prev => prev + 1);
      }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!currentDrill) return <div className="text-center p-4">session complete!</div>;

  return (
    <div className="bg-gray-100 dark:bg-gray-800 rounded-xl p-4 flex flex-col items-center gap-4 w-full border border-gray-200 dark:border-gray-700">
        
        {/* Header: Progress & Sound */}
        <div className="flex justify-between w-full items-center">
             <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                 Drill {currentDrillIndex + 1} of {drills.length}
             </span>
             <button onClick={() => setIsMuted(!isMuted)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
             </button>
        </div>

        {/* Drill Info */}
        <div className="text-center space-y-1">
            <h3 className="font-bold text-xl text-gray-900 dark:text-white">{currentDrill.name}</h3>
            <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">{currentDrill.reps}</p>
        </div>

        {/* Focus Points */}
        {currentDrill.focus_points && currentDrill.focus_points.length > 0 && (
            <div className="w-full bg-white dark:bg-gray-900/50 p-3 rounded-lg text-sm text-gray-600 dark:text-gray-300">
                <p className="font-bold mb-1 text-xs uppercase text-gray-400">Focus On:</p>
                <ul className="list-disc pl-4 space-y-1">
                    {currentDrill.focus_points.map((fp, i) => <li key={i}>{fp}</li>)}
                </ul>
            </div>
        )}

        {/* Timer Display */}
        <div className={clsx("text-5xl font-mono font-bold tracking-tight py-4", timeLeft < 10 && isActive ? "text-red-500 animate-pulse" : "text-gray-900 dark:text-gray-100")}>
            {formatTime(timeLeft)}
        </div>

        {/* Controls */}
        <div className="flex gap-4 w-full justify-center items-center">
            <button 
                onClick={resetTimer}
                className="p-3 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 bg-white dark:bg-gray-700 rounded-full shadow-sm"
                title="Reset Timer"
            >
                <RotateCcw size={20} />
            </button>
            
            <button 
                onClick={toggleTimer}
                className={clsx(
                    "p-5 rounded-full shadow-lg text-white transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center",
                    isActive ? "bg-amber-500 hover:bg-amber-600" : "bg-green-600 hover:bg-green-700"
                )}
            >
                {isActive ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
            </button>

            <button 
                onClick={handleNext}
                className="p-3 text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 bg-white dark:bg-gray-700 rounded-full shadow-sm"
                title="Next Drill"
            >
                <SkipForward size={20} />
            </button>
        </div>

        {/* Feedback (Rate this drill) */}
        {!isActive && timeLeft < 180 && (
             <div className="flex gap-2 w-full mt-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center">Rate:</span>
                <button onClick={() => onRate(currentDrill.id, 'good')} className="flex-1 py-1 px-2 rounded bg-green-50 text-green-700 hover:bg-green-100 text-xs font-bold flex items-center justify-center gap-1">
                    <ThumbsUp size={12} /> Good
                </button>
                <button onClick={() => onRate(currentDrill.id, 'bad')} className="flex-1 py-1 px-2 rounded bg-red-50 text-red-700 hover:bg-red-100 text-xs font-bold flex items-center justify-center gap-1">
                    <ThumbsDown size={12} /> Bad
                </button>
             </div>
        )}
    </div>
  );
}
