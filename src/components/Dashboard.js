import React, { useState } from 'react';
import { generateEducationalContent } from '../services/gemini';
import './Dashboard.css';
import { testApiKey } from '../services/testGemini';
import VideoGenerator from './VideoGenerator';

const topicToVideo = {
  "photosynthesis for 8th class": "/videos/photosynthesis.mp4",
   "computer networks for btech 3rd year": "/videos/computer_networks.mp4",
   "water cycle": "/videos/water_cycle.mp4",
  "solar system": "/videos/solar_system.mp4",
  
  
  // Add more mappings here if needed (use /videos/ for local files)
};

function Dashboard() {
  React.useEffect(() => {
    testApiKey();
  }, []);

  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState(null);
  const [currentQuiz, setCurrentQuiz] = useState(0);
  const [score, setScore] = useState(0);
  const [showScore, setShowScore] = useState(false);
  const [videoUrl, setVideoUrl] = useState(null);

  const speakText = (text) => {
    window.speechSynthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;
    window.speechSynthesis.speak(utterance);
  };

  const handleGenerate = async () => {
  if (!topic.trim()) {
    alert('Please enter a topic');
    return;
  }
  setLoading(true);
  setContent(null);
  setVideoUrl(null);
  setCurrentQuiz(0);
  setScore(0);
  setShowScore(false);

  // Always fetch API-generated educational content (summary/notes/quiz)
  let generatedContent = null;
  try {
    generatedContent = await generateEducationalContent(topic);
  } catch (error) {
    console.error('Error:', error);
    alert('Failed to generate content.');
    setLoading(false);
    return;
  }

  // Show a local video if it exists for this topic, otherwise use image/slideshow fallback
  const normalized = topic.trim().toLowerCase();
  if (topicToVideo[normalized]) {
    setVideoUrl(topicToVideo[normalized]);
  } else {
    setVideoUrl(null);
  }

  setContent(generatedContent);
  setLoading(false);
};

  const handleQuizAnswer = (selectedIndex) => {
    if (selectedIndex === content.quiz[currentQuiz].correct) {
      setScore(score + 1);
    }

    const nextQuestion = currentQuiz + 1;
    if (nextQuestion < content.quiz.length) {
      setCurrentQuiz(nextQuestion);
    } else {
      setShowScore(true);
    }
  };

  const resetQuiz = () => {
    setCurrentQuiz(0);
    setScore(0);
    setShowScore(false);
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>🎓 EduVision AI</h1>
        <p>Learn anything in under a minute!</p>
      </header>

      <div className="input-section">
        <input
          type="text"
          className="topic-input"
          placeholder="🔍 Enter a topic (e.g., Photosynthesis, DNA, Solar System...)"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleGenerate()}
        />
        <button className="generate-btn" onClick={handleGenerate} disabled={loading}>
          {loading ? '🔄 Generating...' : '✨ Generate Learning Content'}
        </button>
      </div>

      {loading && (
        <div className="loading stylish-loading">
          <div className="spinner"></div>
          <p>🚀 Creating your personalized learning experience...</p>
        </div>
      )}

      {content && !loading && (
        <div className="content-sections">
          {/* Summary Card */}
          <section className="summary-section stylish-card">
            <h2>📝 Learning Summary</h2>
            <div className="summary-content">
              <p className="summary-script">{content.script}</p>
            </div>
          </section>

          {/* Video Section */}
          <section className="video-section stylish-card">
            <h2>📹 Educational Video</h2>
            <div className="video-container">
              {videoUrl ? (
                <div className="ai-video-player">
                  <video controls style={{ width: '100%', borderRadius: '20px', boxShadow: '0 15px 35px rgba(0,0,0,0.1)' }}>
                    <source src={videoUrl} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                  <div className="video-controls" style={{ marginTop: '20px', textAlign: 'center' }}>
                    <button onClick={() => speakText(content.script)} className="stylish-btn narrate-btn">
                      🔊 Listen to Summary
                    </button>
                    <a href={videoUrl} download className="stylish-btn download-btn">
                      ⬇️ Download Video
                    </a>
                  </div>
                </div>
              ) : (
                <VideoGenerator script={content.script} visuals={content.visuals || []} />
              )}
            </div>
          </section>

          {/* Study Notes */}
          {content.notes && content.notes.length > 0 && (
            <section className="notes-section stylish-card">
              <h2>📚 Key Learning Points</h2>
              <ul className="notes-list">
                {content.notes.map((note, index) => (
                  <li key={index} className="note-item">
                    <span className="note-bullet">💡</span>
                    <span className="note-text">{note}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Interactive Quiz Section */}
          {content.quiz && content.quiz.length > 0 && (
            <section className="quiz-section stylish-card">
              <h2>🧠 Test Your Knowledge</h2>
              {!showScore ? (
                <div className="quiz-container">
                  <div className="quiz-progress">
                    <div className="progress-bar">
                      <div 
                        className="progress-fill"
                        style={{ width: `${((currentQuiz + 1) / content.quiz.length) * 100}%` }}
                      ></div>
                    </div>
                    <p className="quiz-number">Question {currentQuiz + 1} of {content.quiz.length}</p>
                  </div>
                  
                  <div className="quiz-card">
                    <h3 className="quiz-question">{content.quiz[currentQuiz].question}</h3>
                    <div className="quiz-options">
                      {content.quiz[currentQuiz].options.map((option, index) => (
                        <button
                          key={index}
                          onClick={() => handleQuizAnswer(index)}
                          className="quiz-option stylish-btn quiz-btn"
                        >
                          <span className="option-letter">{String.fromCharCode(65 + index)}</span>
                          <span className="option-text">{option}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="quiz-result">
                  <div className="result-icon">🎉</div>
                  <h3>Quiz Complete!</h3>
                  <div className="score-display">
                    <p className="score">Your Score: {score} / {content.quiz.length}</p>
                    <div className="score-percentage">{Math.round((score / content.quiz.length) * 100)}%</div>
                  </div>
                  <button onClick={resetQuiz} className="stylish-btn retry-btn">
                    🔄 Retake Quiz
                  </button>
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}

export default Dashboard;
