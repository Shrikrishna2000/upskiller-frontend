import React, { useState } from 'react';

// Props: currentVideo.quiz (the questions), onQuizSuccess (function to move to next video)
const QuizView = ({ quiz, onQuizSuccess }) => {
    // State to store user's selected option index for each question
    const [selectedAnswers, setSelectedAnswers] = useState({});
    const [quizSubmitted, setQuizSubmitted] = useState(false);
    const [score, setScore] = useState(0);

    // Handle user selecting an option
    const handleOptionSelect = (questionIndex, optionIndex) => {
        if (!quizSubmitted) {
            setSelectedAnswers({
                ...selectedAnswers,
                [questionIndex]: optionIndex,
            });
        }
    };

        // 1. Calculate Score
        const handleSubmit = (e) => {
            e.preventDefault();
            setQuizSubmitted(true);
            let correctCount = 0;
            
            quiz.forEach((question, index) => {
                // Check if the user's selected answer matches the correct index
                if (selectedAnswers[index] === question.correct) {
                    correctCount++;
                }
        });

        const calculatedScore = (correctCount / quiz.length) * 100;
        
        // 2. Set local state for UI feedback
        setScore(calculatedScore);
        setQuizSubmitted(true);
        
        // 3. CRITICAL: Hand off results to the parent component for API saving
        onQuizSubmission(currentVideoId, calculatedScore);
        // Mastery Gate Check (70% is the required passing score)
        if (calculatedScore >= 70) {
            alert(`Passed! Score: ${calculatedScore.toFixed(0)}%. Moving to the next video.`);
            onQuizSuccess();
        } else {
            alert(`Failed. Score: ${calculatedScore.toFixed(0)}%. Please review and try again.`);
        }
    };

    return (
        <div style={{ marginTop: '40px', padding: '20px', border: '1px solid #ccc', borderRadius: '5px' }}>
            <h3>Mastery Gate Quiz ({quiz.length} Questions)</h3>
            <form onSubmit={handleSubmit}>
                {quiz.map((q, qIndex) => (
                    <div key={qIndex} style={{ marginBottom: '20px', padding: '10px', borderBottom: '1px solid #eee' }}>
                        <p><strong>{qIndex + 1}. {q.question}</strong></p>
                        {q.options.map((option, oIndex) => {
                            // Logic for visual feedback
                            const isSelected = selectedAnswers[qIndex] === oIndex;
                            const isCorrect = q.correct === oIndex;
                            let style = { padding: '5px', cursor: 'pointer', margin: '5px 0', borderRadius: '3px', border: '1px solid #ddd' };

                            if (quizSubmitted) {
                                if (isCorrect) {
                                    style.backgroundColor = '#d4edda'; // Green for correct answer
                                } else if (isSelected && !isCorrect) {
                                    style.backgroundColor = '#f8d7da'; // Red for wrong selected answer
                                }
                            } else if (isSelected) {
                                style.backgroundColor = '#e9ecef'; // Gray for current selection
                            }

                            return (
                                <div
                                    key={oIndex}
                                    style={style}
                                    onClick={() => handleOptionSelect(qIndex, oIndex)}
                                >
                                    <input
                                        type="radio"
                                        name={`q-${qIndex}`}
                                        checked={isSelected}
                                        readOnly
                                        style={{ marginRight: '10px' }}
                                    />
                                    {option}
                                </div>
                            );
                        })}
                        {quizSubmitted && !q.explanation.includes("[NO_EXPLANATION]") && (
                            <p style={{ fontSize: '0.9em', color: '#6c757d', borderLeft: '3px solid #007bff', paddingLeft: '10px' }}>
                                **Explanation:** {q.explanation}
                            </p>
                        )}
                    </div>
                ))}
                
                {/* Check if submission is required */}
            {!quizSubmitted && (
                <button type="submit" onClick={handleSubmit} style={{ padding: '10px 20px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
                    Submit Quiz
                </button>
            )}

                {/* Display score and option to retry if already submitted */}
                {quizSubmitted && (
                    <div style={{ marginTop: '20px', fontWeight: 'bold' }}>
                        <p>Your Score: <span style={{ color: score >= 70 ? 'green' : 'red' }}>{score.toFixed(0)}%</span></p>
                        <button onClick={() => setQuizSubmitted(false)} style={{ marginRight: '10px' }}>Try Again</button>
                        <p style={{ color: score >= 70 ? 'green' : 'red' }}>
                            {score >= 70 ? "Mastery achieved! Proceed to the next video." : "Review the video and try again."}
                        </p>
                    </div>
                )}
            </form>
        </div>
    );
};

export default QuizView;