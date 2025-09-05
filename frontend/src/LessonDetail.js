import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

function LessonDetail({ user }) {
  const { courseId, lessonId } = useParams();
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [test, setTest] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [userAnswers, setUserAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`http://localhost:5137/api/lessons/${lessonId}`)
      .then(res => res.json())
      .then(data => {
        setLesson(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [lessonId]);

  useEffect(() => {
    fetch('http://localhost:5137/api/tests')
      .then(res => res.json())
      .then(data => {
        const found = data.find(t => String(t.lessonId) === String(lessonId));
        setTest(found || null);
        if (found) {
          fetch('http://localhost:5137/api/testsquestions')
            .then(res => res.json())
            .then(qs => {
              const testQs = qs.filter(q => q.testId === found.id);
              setQuestions(testQs);
              fetch('http://localhost:5137/api/testsanswers')
                .then(res => res.json())
                .then(ans => setAnswers(ans));
            });
        }
      });
  }, [lessonId]);

  const handleSelect = (questionId, answerIdx) => {
    setUserAnswers(prev => ({ ...prev, [questionId]: answerIdx }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    let sc = 0;
    questions.forEach(q => {
      if (userAnswers[q.id] === q.correctAnswer) sc++;
    });
    setScore(sc);
    setSubmitted(true);
    if (user && test) {
      await fetch('http://localhost:5137/api/testsresults', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          score: sc,
          finishedDate: new Date().toISOString(),
          testId: test.id,
          userId: user.userId
        })
      });
    }
  };

  if (loading) return <div>Загрузка...</div>;
  if (!lesson) return <div className="card">Урок не найден <button className="button" onClick={() => navigate(-1)}>Назад</button></div>;

  return (
    <div className="card" style={{maxWidth: 900, margin: '40px auto', padding: 32}}>
      <h1 style={{marginBottom: 8}}>{lesson.lessonNumber}. {lesson.lessonName}</h1>
      <div style={{margin: '16px 0', color:'#555', fontSize:'1.1em'}}>{lesson.content || 'Нет содержимого'}</div>
      <button className="button" onClick={() => navigate(-1)} style={{marginBottom: 24}}>Назад</button>
      <div style={{marginTop: 32, borderTop: '1px solid #eee', paddingTop: 24}}>
        <h2 style={{marginBottom: 12}}>Тест к уроку</h2>
        {test ? (
          <div className="card" style={{background:'#f5f7fa', boxShadow:'none', marginBottom:0}}>
            <h3 style={{marginBottom:4}}>{test.testName}</h3>
            <div style={{marginBottom:8}}>{test.content}</div>
            <div style={{marginTop: 8, color: '#888', marginBottom:16}}>Максимальный балл: {test.maxScore}</div>
            {questions.length > 0 ? (
              <form onSubmit={handleSubmit} style={{marginTop: 12}}>
                {questions.map((q, idx) => {
                  const qAnswers = answers.filter(a => a.idTestQuestion === q.id);
                  const isCorrect = userAnswers[q.id] === q.correctAnswer;
                  return (
                    <div key={q.id} style={{marginBottom: 28, padding: '16px 12px', borderRadius: 10, background:'#fff', boxShadow:'0 1px 4px 0 #e3eaf2'}}>
                      <div style={{fontWeight:600, marginBottom:8, fontSize:'1.08em'}}>{idx+1}. {q.question}</div>
                      <div style={{display:'flex', flexDirection:'column', gap:8}}>
                        {qAnswers.map((a, i) => (
                          <label key={a.id} style={{display: 'flex', alignItems:'center', gap:8, padding:'4px 0', borderRadius:6, background: submitted ? (userAnswers[q.id] === i+1 ? (isCorrect ? '#e8f5e9' : '#ffebee') : undefined) : undefined}}>
                            <input
                              type="radio"
                              name={`q_${q.id}`}
                              value={i+1}
                              checked={userAnswers[q.id] === i+1}
                              disabled={submitted}
                              onChange={() => handleSelect(q.id, i+1)}
                              style={{marginRight:8}}
                            />
                            <span style={{fontSize:'1.05em'}}>{a.answer}</span>
                          </label>
                        ))}
                      </div>
                      {submitted && (
                        <div style={{marginTop:8, fontWeight:500, color: isCorrect ? '#388e3c' : '#e53935'}}>
                          {isCorrect ? 'Верно!' : 'Неверно!'}
                        </div>
                      )}
                    </div>
                  );
                })}
                {!submitted && <button className="button" type="submit" style={{fontSize:'1.1em', padding:'10px 32px'}}>Проверить</button>}
                {submitted && (
                  <div style={{marginTop: 24, textAlign:'center'}}>
                    <div style={{fontWeight:600, fontSize:'1.2em', marginBottom:8}}>Ваш результат: {score} из {questions.length}</div>
                    <div style={{background:'#eee', borderRadius:4, height:14, width:220, margin:'0 auto', overflow:'hidden', boxShadow:'0 1px 4px 0 #e3eaf2'}}>
                      <div style={{background:'#1976d2', width:`${Math.round((score/questions.length)*100)}%`, height:'100%', transition:'width 0.3s'}}></div>
                    </div>
                  </div>
                )}
              </form>
            ) : <div>Нет вопросов для этого теста.</div>}
          </div>
        ) : (
          <div>Тест для этого урока не найден.</div>
        )}
      </div>
    </div>
  );
}

export default LessonDetail; 