import React, { useState, useEffect } from 'react';
import './VideoGenerator.css';

function VideoGenerator({ script, visuals }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Generate simple colored backgrounds with emoji icons
  const getSlideBackground = (visual, index) => {
    const gradients = [
      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      'linear-gradient(135deg, #fa709a 0%, #fee140 100%)'
    ];
    return gradients[index % gradients.length];
  };

  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => {
        if (prev >= visuals.length - 1) {
          setIsPlaying(false);
          window.speechSynthesis.cancel();
          return 0;
        }
        return prev + 1;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [isPlaying, visuals.length]);

  const handlePlay = () => {
    setIsPlaying(true);
    setCurrentSlide(0);
    
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(script);
    utterance.rate = 0.85;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  };

  const handlePause = () => {
    setIsPlaying(false);
    window.speechSynthesis.cancel();
  };

  return (
    <div className="video-generator">
      <div className="video-display">
        <div 
          className="slide-content"
          style={{ background: getSlideBackground(visuals[currentSlide], currentSlide) }}
        >
          <div className="slide-visual">
            <div className="visual-icon">📚</div>
            <h2 className="visual-title">{visuals[currentSlide]}</h2>
            <div className="slide-number">Slide {currentSlide + 1} of {visuals.length}</div>
          </div>
          
          <div className="progress-section">
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${((currentSlide + 1) / visuals.length) * 100}%` }}
              />
            </div>
            <div className="progress-dots">
              {visuals.map((_, index) => (
                <span 
                  key={index} 
                  className={`dot ${index === currentSlide ? 'active' : ''} ${index < currentSlide ? 'completed' : ''}`}
                  onClick={() => setCurrentSlide(index)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="video-controls">
        {!isPlaying ? (
          <button onClick={handlePlay} className="control-btn play-btn">
            <span className="btn-icon">▶️</span>
            <span className="btn-text">Play Video with AI Narration</span>
          </button>
        ) : (
          <button onClick={handlePause} className="control-btn pause-btn">
            <span className="btn-icon">⏸️</span>
            <span className="btn-text">Pause</span>
          </button>
        )}
      </div>
    </div>
  );
}

export default VideoGenerator;
