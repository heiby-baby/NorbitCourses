import React, { useEffect, useState } from 'react';

function TeacherPanel({ user }) {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [tests, setTests] = useState([]);
  const [selectedTest, setSelectedTest] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [answers, setAnswers] = useState([]);
  // Формы для создания/редактирования
  const [courseForm, setCourseForm] = useState({ courseName: '', courseDescription: '', price: '', duration: '', isActive: true });
  const [lessonForm, setLessonForm] = useState({ lessonNumber: '', lessonName: '', content: '' });
  const [testForm, setTestForm] = useState({ testName: '', content: '', maxScore: 1 });
  const [questionForm, setQuestionForm] = useState({ question: '', correctAnswer: 1 });
  const [answerForm, setAnswerForm] = useState({ answer: '' });
  // Состояния редактирования
  const [editingCourse, setEditingCourse] = useState(null);
  const [editingLesson, setEditingLesson] = useState(null);
  const [editingTest, setEditingTest] = useState(null);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [editingAnswer, setEditingAnswer] = useState(null);
  const [loading, setLoading] = useState(true);

  // Загрузка курсов
  useEffect(() => {
    if (user) {
      fetch('http://localhost:5137/api/courses')
        .then(res => res.json())
        .then(data => {
          setCourses(data.filter(c => c.teacherId === user.userId));
          setLoading(false);
        });
    }
  }, [user]);

  // Загрузка уроков при выборе курса
  useEffect(() => {
    if (selectedCourse) {
      fetch('http://localhost:5137/api/lessons')
        .then(res => res.json())
        .then(data => setLessons(data.filter(l => l.courseId === selectedCourse.id)));
    } else {
      setLessons([]);
    }
    setSelectedLesson(null);
    setTests([]);
    setSelectedTest(null);
    setQuestions([]);
    setSelectedQuestion(null);
    setAnswers([]);
  }, [selectedCourse]);

  // Загрузка тестов при выборе урока
  useEffect(() => {
    if (selectedLesson) {
      fetch('http://localhost:5137/api/tests')
        .then(res => res.json())
        .then(data => setTests(data.filter(t => t.lessonId === selectedLesson.id)));
    } else {
      setTests([]);
    }
    setSelectedTest(null);
    setQuestions([]);
    setSelectedQuestion(null);
    setAnswers([]);
  }, [selectedLesson]);

  // Загрузка вопросов при выборе теста
  useEffect(() => {
    if (selectedTest) {
      fetch('http://localhost:5137/api/testsquestions')
        .then(res => res.json())
        .then(data => setQuestions(data.filter(q => q.testId === selectedTest.id)));
    } else {
      setQuestions([]);
    }
    setSelectedQuestion(null);
    setAnswers([]);
  }, [selectedTest]);

  // Загрузка ответов при выборе вопроса
  useEffect(() => {
    if (selectedQuestion) {
      fetch('http://localhost:5137/api/testsanswers')
        .then(res => res.json())
        .then(data => setAnswers(data.filter(a => a.idTestQuestion === selectedQuestion.id)));
    } else {
      setAnswers([]);
    }
  }, [selectedQuestion]);

  // CRUD для курсов
  const handleCourseSave = async (e) => {
    e.preventDefault();
    if (editingCourse === 'new') {
      const res = await fetch('http://localhost:5137/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...courseForm, price: Number(courseForm.price), teacherId: user.userId })
      });
      if (res.ok) {
        const newCourse = await res.json();
        setCourses([...courses, newCourse]);
        setEditingCourse(null);
      }
    } else {
      const res = await fetch(`http://localhost:5137/api/courses/${editingCourse.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...editingCourse, ...courseForm, price: Number(courseForm.price) })
      });
      if (res.ok) {
        setCourses(courses.map(c => c.id === editingCourse.id ? { ...c, ...courseForm, price: Number(courseForm.price) } : c));
        setEditingCourse(null);
      }
    }
  };
  const handleCourseDelete = async (id) => {
    if (!window.confirm('Удалить курс?')) return;
    await fetch(`http://localhost:5137/api/courses/${id}`, { method: 'DELETE' });
    setCourses(courses.filter(c => c.id !== id));
    setSelectedCourse(null);
  };

  // CRUD для уроков
  const handleLessonSave = async (e) => {
    e.preventDefault();
    if (editingLesson === 'new') {
      const res = await fetch('http://localhost:5137/api/lessons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...lessonForm, courseId: selectedCourse.id })
      });
      if (res.ok) {
        const newLesson = await res.json();
        setLessons([...lessons, newLesson]);
        setEditingLesson(null);
      }
    } else {
      const res = await fetch(`http://localhost:5137/api/lessons/${editingLesson.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...editingLesson, ...lessonForm, courseId: selectedCourse.id })
      });
      if (res.ok) {
        setLessons(lessons.map(l => l.id === editingLesson.id ? { ...l, ...lessonForm } : l));
        setEditingLesson(null);
      }
    }
  };
  const handleLessonDelete = async (id) => {
    if (!window.confirm('Удалить урок?')) return;
    await fetch(`http://localhost:5137/api/lessons/${id}`, { method: 'DELETE' });
    setLessons(lessons.filter(l => l.id !== id));
    setSelectedLesson(null);
  };

  // CRUD для тестов
  const handleTestSave = async (e) => {
    e.preventDefault();
    if (!testForm.testName || !testForm.content || !selectedLesson || !testForm.maxScore) {
      alert('Заполните все поля!');
      return;
    }
    const payload = {
      ...testForm,
      lessonId: selectedLesson.id,
      maxScore: Number(testForm.maxScore)
    };
    console.log('POST /api/tests payload:', payload);
    if (editingTest === 'new') {
      const res = await fetch('http://localhost:5137/api/tests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const newTest = await res.json();
        setTests([...tests, newTest]);
        setEditingTest(null);
      }
    } else {
      const res = await fetch(`http://localhost:5137/api/tests/${editingTest.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...editingTest,
          ...testForm,
          lessonId: selectedLesson.id,
          maxScore: Number(testForm.maxScore)
        })
      });
      if (res.ok) {
        setTests(tests.map(t => t.id === editingTest.id ? { ...t, ...testForm, maxScore: Number(testForm.maxScore) } : t));
        setEditingTest(null);
      }
    }
  };
  const handleTestDelete = async (id) => {
    if (!window.confirm('Удалить тест?')) return;
    await fetch(`http://localhost:5137/api/tests/${id}`, { method: 'DELETE' });
    setTests(tests.filter(t => t.id !== id));
    setSelectedTest(null);
  };

  // CRUD для вопросов
  const handleQuestionSave = async (e) => {
    e.preventDefault();
    if (editingQuestion === 'new') {
      const res = await fetch('http://localhost:5137/api/testsquestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...questionForm, testId: selectedTest.id })
      });
      if (res.ok) {
        const newQ = await res.json();
        setQuestions([...questions, newQ]);
        setEditingQuestion(null);
      }
    } else {
      const res = await fetch(`http://localhost:5137/api/testsquestions/${editingQuestion.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...editingQuestion, ...questionForm, testId: selectedTest.id })
      });
      if (res.ok) {
        setQuestions(questions.map(q => q.id === editingQuestion.id ? { ...q, ...questionForm } : q));
        setEditingQuestion(null);
      }
    }
  };
  const handleQuestionDelete = async (id) => {
    if (!window.confirm('Удалить вопрос?')) return;
    await fetch(`http://localhost:5137/api/testsquestions/${id}`, { method: 'DELETE' });
    setQuestions(questions.filter(q => q.id !== id));
    setSelectedQuestion(null);
  };

  // CRUD для ответов
  const handleAnswerSave = async (e) => {
    e.preventDefault();
    if (editingAnswer === 'new') {
      const res = await fetch('http://localhost:5137/api/testsanswers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...answerForm, idTestQuestion: selectedQuestion.id })
      });
      if (res.ok) {
        const newA = await res.json();
        setAnswers([...answers, newA]);
        setEditingAnswer(null);
      }
    } else {
      const res = await fetch(`http://localhost:5137/api/testsanswers/${editingAnswer.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...editingAnswer, ...answerForm, idTestQuestion: selectedQuestion.id })
      });
      if (res.ok) {
        setAnswers(answers.map(a => a.id === editingAnswer.id ? { ...a, ...answerForm } : a));
        setEditingAnswer(null);
      }
    }
  };
  const handleAnswerDelete = async (id) => {
    if (!window.confirm('Удалить ответ?')) return;
    await fetch(`http://localhost:5137/api/testsanswers/${id}`, { method: 'DELETE' });
    setAnswers(answers.filter(a => a.id !== id));
  };

  if (!user) return <div style={{padding:24, color:'red'}}>Доступ только для учителей</div>;

  return (
    <div style={{padding: 24, maxWidth: 900, margin: '0 auto'}}>
      <h2>Панель учителя</h2>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16}}>
        <button className="button" onClick={() => { setEditingCourse('new'); setCourseForm({ courseName: '', courseDescription: '', price: '', duration: '', isActive: true }); }}>Создать новый курс</button>
        <button className="button" onClick={() => {
          setSelectedCourse(null);
          setSelectedLesson(null);
          setSelectedTest(null);
          setSelectedQuestion(null);
        }}>Свернуть всё</button>
      </div>
      {loading ? <div>Загрузка...</div> : (
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Название</th>
              <th>Описание</th>
              <th>Цена</th>
              <th>Длительность</th>
              <th>Активен</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {courses.map(c => (
              <tr key={c.id} style={{background: selectedCourse && selectedCourse.id === c.id ? '#e0f7fa' : undefined}}>
                <td>{c.id}</td>
                <td>{c.courseName}</td>
                <td>{c.courseDescription}</td>
                <td>{c.price}</td>
                <td>{c.duration}</td>
                <td>{c.isActive ? 'Да' : 'Нет'}</td>
                <td>
                  <button className="button" onClick={() => { setSelectedCourse(c); setSelectedLesson(null); setSelectedTest(null); setSelectedQuestion(null); }}>Открыть</button>
                  <button className="button" onClick={() => { setEditingCourse(c); setCourseForm({ courseName: c.courseName, courseDescription: c.courseDescription, price: c.price, duration: c.duration, isActive: c.isActive }); }}>Редактировать</button>
                  <button className="button" onClick={() => handleCourseDelete(c.id)}>Удалить</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {editingCourse && (
        <form className="card" onSubmit={handleCourseSave} style={{marginBottom: 24}}>
          <h3>{editingCourse === 'new' ? 'Создать курс' : 'Редактировать курс'}</h3>
          <div style={{marginBottom: 8}}>
            <input className="input" type="text" placeholder="Название" value={courseForm.courseName} onChange={e => setCourseForm(f => ({...f, courseName: e.target.value}))} required style={{width: '100%'}} />
          </div>
          <div style={{marginBottom: 8}}>
            <textarea className="input" placeholder="Описание" value={courseForm.courseDescription} onChange={e => setCourseForm(f => ({...f, courseDescription: e.target.value}))} rows={3} style={{width: '100%'}} />
          </div>
          <div style={{marginBottom: 8}}>
            <input className="input" type="number" placeholder="Цена" value={courseForm.price} onChange={e => setCourseForm(f => ({...f, price: e.target.value}))} required style={{width: '100%'}} />
          </div>
          <div style={{marginBottom: 8}}>
            <input className="input" type="text" placeholder="Длительность (например, 30 days)" value={courseForm.duration} onChange={e => setCourseForm(f => ({...f, duration: e.target.value}))} required style={{width: '100%'}} />
          </div>
          <div style={{marginBottom: 8}}>
            <label>
              <input type="checkbox" checked={courseForm.isActive} onChange={e => setCourseForm(f => ({...f, isActive: e.target.checked}))} /> Активен
            </label>
          </div>
          <button className="button" type="submit">Сохранить</button>
          <button className="button" type="button" onClick={() => setEditingCourse(null)} style={{marginLeft: 8}}>Отмена</button>
        </form>
      )}

      {/* УРОКИ */}
      {selectedCourse && (
        <div style={{marginBottom: 32}}>
          <h3>Уроки курса: {selectedCourse.courseName}</h3>
          <button onClick={() => { setEditingLesson('new'); setLessonForm({ lessonNumber: '', lessonName: '', content: '' }); }}>Добавить урок</button>
          <table border="1" cellPadding={8} style={{borderCollapse:'collapse', width:'100%', marginTop: 8}}>
            <thead>
              <tr>
                <th>ID</th>
                <th>№</th>
                <th>Название</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {lessons.map(l => (
                <tr key={l.id} style={{background: selectedLesson && selectedLesson.id === l.id ? '#f1f8e9' : undefined}}>
                  <td>{l.id}</td>
                  <td>{l.lessonNumber}</td>
                  <td>{l.lessonName}</td>
                  <td>
                    <button onClick={() => { setSelectedLesson(l); setSelectedTest(null); setSelectedQuestion(null); }}>Открыть</button>
                    <button onClick={() => { setEditingLesson(l); setLessonForm({ lessonNumber: l.lessonNumber, lessonName: l.lessonName, content: l.content || '' }); }}>Редактировать</button>
                    <button onClick={() => handleLessonDelete(l.id)}>Удалить</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {editingLesson && (
            <form onSubmit={handleLessonSave} style={{border: '1px solid #ccc', padding: 16, borderRadius: 8, marginBottom: 24, marginTop: 16}}>
              <h4>{editingLesson === 'new' ? 'Добавить урок' : 'Редактировать урок'}</h4>
              <div style={{marginBottom: 8}}>
                <input type="number" placeholder="№" value={lessonForm.lessonNumber} onChange={e => setLessonForm(f => ({...f, lessonNumber: e.target.value}))} required style={{width: 80}} />
                <input type="text" placeholder="Название" value={lessonForm.lessonName} onChange={e => setLessonForm(f => ({...f, lessonName: e.target.value}))} required style={{width: 300, marginLeft: 8}} />
              </div>
              <div style={{marginBottom: 8}}>
                <textarea placeholder="Содержимое" value={lessonForm.content} onChange={e => setLessonForm(f => ({...f, content: e.target.value}))} rows={3} style={{width: '100%'}} />
              </div>
              <button type="submit">Сохранить</button>
              <button type="button" onClick={() => setEditingLesson(null)} style={{marginLeft: 8}}>Отмена</button>
            </form>
          )}
        </div>
      )}

      {/* ТЕСТЫ */}
      {selectedLesson && (
        <div style={{marginBottom: 32}}>
          <h3>Тесты урока: {selectedLesson.lessonName}</h3>
          <button onClick={() => { setEditingTest('new'); setTestForm({ testName: '', content: '', maxScore: 1 }); }}>Добавить тест</button>
          <table border="1" cellPadding={8} style={{borderCollapse:'collapse', width:'100%', marginTop: 8}}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Название</th>
                <th>Макс. балл</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {tests.map(t => (
                <tr key={t.id} style={{background: selectedTest && selectedTest.id === t.id ? '#fffde7' : undefined}}>
                  <td>{t.id}</td>
                  <td>{t.testName}</td>
                  <td>{t.maxScore}</td>
                  <td>
                    <button onClick={() => { setSelectedTest(t); setSelectedQuestion(null); }}>Открыть</button>
                    <button onClick={() => { setEditingTest(t); setTestForm({ testName: t.testName, content: t.content, maxScore: t.maxScore }); }}>Редактировать</button>
                    <button onClick={() => handleTestDelete(t.id)}>Удалить</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {editingTest && (
            <form onSubmit={handleTestSave} style={{border: '1px solid #ccc', padding: 16, borderRadius: 8, marginBottom: 24, marginTop: 16}}>
              <h4>{editingTest === 'new' ? 'Добавить тест' : 'Редактировать тест'}</h4>
              <div style={{marginBottom: 8}}>
                <input type="text" placeholder="Название" value={testForm.testName} onChange={e => setTestForm(f => ({...f, testName: e.target.value}))} required style={{width: 300}} />
                <input type="number" placeholder="Макс. балл" value={testForm.maxScore} onChange={e => setTestForm(f => ({...f, maxScore: e.target.value}))} required style={{width: 120, marginLeft: 8}} />
              </div>
              <div style={{marginBottom: 8}}>
                <textarea placeholder="Содержимое" value={testForm.content} onChange={e => setTestForm(f => ({...f, content: e.target.value}))} rows={2} style={{width: '100%'}} />
              </div>
              <button type="submit">Сохранить</button>
              <button type="button" onClick={() => setEditingTest(null)} style={{marginLeft: 8}}>Отмена</button>
            </form>
          )}
        </div>
      )}

      {/* ВОПРОСЫ */}
      {selectedTest && (
        <div style={{marginBottom: 32}}>
          <h3>Вопросы теста: {selectedTest.testName}</h3>
          <button onClick={() => { setEditingQuestion('new'); setQuestionForm({ question: '', correctAnswer: 1 }); }}>Добавить вопрос</button>
          <table border="1" cellPadding={8} style={{borderCollapse:'collapse', width:'100%', marginTop: 8}}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Вопрос</th>
                <th>Правильный ответ (№)</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {questions.map(q => (
                <tr key={q.id} style={{background: selectedQuestion && selectedQuestion.id === q.id ? '#fce4ec' : undefined}}>
                  <td>{q.id}</td>
                  <td>{q.question}</td>
                  <td>{q.correctAnswer}</td>
                  <td>
                    <button onClick={() => setSelectedQuestion(q)}>Открыть</button>
                    <button onClick={() => { setEditingQuestion(q); setQuestionForm({ question: q.question, correctAnswer: q.correctAnswer }); }}>Редактировать</button>
                    <button onClick={() => handleQuestionDelete(q.id)}>Удалить</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {editingQuestion && (
            <form onSubmit={handleQuestionSave} style={{border: '1px solid #ccc', padding: 16, borderRadius: 8, marginBottom: 24, marginTop: 16}}>
              <h4>{editingQuestion === 'new' ? 'Добавить вопрос' : 'Редактировать вопрос'}</h4>
              <div style={{marginBottom: 8}}>
                <input type="text" placeholder="Вопрос" value={questionForm.question} onChange={e => setQuestionForm(f => ({...f, question: e.target.value}))} required style={{width: '100%'}} />
              </div>
              <div style={{marginBottom: 8}}>
                <input type="number" placeholder="№ правильного ответа" value={questionForm.correctAnswer} onChange={e => setQuestionForm(f => ({...f, correctAnswer: e.target.value}))} required style={{width: 120}} />
              </div>
              <button type="submit">Сохранить</button>
              <button type="button" onClick={() => setEditingQuestion(null)} style={{marginLeft: 8}}>Отмена</button>
            </form>
          )}
        </div>
      )}

      {/* ОТВЕТЫ */}
      {selectedQuestion && (
        <div style={{marginBottom: 32}}>
          <h3>Ответы к вопросу: {selectedQuestion.question}</h3>
          <button onClick={() => { setEditingAnswer('new'); setAnswerForm({ answer: '' }); }}>Добавить ответ</button>
          <table border="1" cellPadding={8} style={{borderCollapse:'collapse', width:'100%', marginTop: 8}}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Ответ</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {answers.map(a => (
                <tr key={a.id}>
                  <td>{a.id}</td>
                  <td>{a.answer}</td>
                  <td>
                    <button onClick={() => { setEditingAnswer(a); setAnswerForm({ answer: a.answer }); }}>Редактировать</button>
                    <button onClick={() => handleAnswerDelete(a.id)}>Удалить</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {editingAnswer && (
            <form onSubmit={handleAnswerSave} style={{border: '1px solid #ccc', padding: 16, borderRadius: 8, marginBottom: 24, marginTop: 16}}>
              <h4>{editingAnswer === 'new' ? 'Добавить ответ' : 'Редактировать ответ'}</h4>
              <div style={{marginBottom: 8}}>
                <input type="text" placeholder="Ответ" value={answerForm.answer} onChange={e => setAnswerForm(f => ({...f, answer: e.target.value}))} required style={{width: '100%'}} />
              </div>
              <button type="submit">Сохранить</button>
              <button type="button" onClick={() => setEditingAnswer(null)} style={{marginLeft: 8}}>Отмена</button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

export default TeacherPanel; 