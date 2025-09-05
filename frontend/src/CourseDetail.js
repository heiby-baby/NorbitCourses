import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

function CourseDetail({ courses, user, cart, setCart }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const course = courses.find(c => String(c.id) === id);
  const [reviews, setReviews] = useState([]);
  const [reviewText, setReviewText] = useState('');
  const [rating, setRating] = useState(5);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [lessons, setLessons] = useState([]);
  const [boughtCourseIds, setBoughtCourseIds] = useState([]);
  const [progress, setProgress] = useState([]);
  const [courseActive, setCourseActive] = useState(course ? course.isActive : false);

  useEffect(() => {
    fetch('http://localhost:5137/api/reviews')
      .then(res => res.json())
      .then(data => setReviews(data));
    fetch('http://localhost:5137/api/lessons')
      .then(res => res.json())
      .then(data => setLessons(data.filter(l => String(l.courseId) === String(id))));
  }, [id]);

  useEffect(() => {
    if (user) {
      fetch('http://localhost:5137/api/orders')
        .then(res => res.json())
        .then(orders => {
          const userOrders = orders.filter(o => o.userId === user.userId && o.orderStatus === 0);
          fetch('http://localhost:5137/api/ordersitems')
            .then(res => res.json())
            .then(items => {
              const userOrderIds = userOrders.map(o => o.id);
              const userItems = items.filter(i => userOrderIds.includes(i.ordersId));
              setBoughtCourseIds(Array.from(new Set(userItems.map(i => i.courseId))));
            });
        });
      // подгружаем learningprogress
      fetch('http://localhost:5137/api/learningprogresses')
        .then(res => res.json())
        .then(data => setProgress(data.filter(p => p.userId === user.userId)));
    } else {
      setBoughtCourseIds([]);
      setProgress([]);
    }
  }, [user]);

  useEffect(() => {
    setCourseActive(course ? course.isActive : false);
  }, [course]);

  const courseReviews = reviews.filter(r => String(r.courseId) === String(id) && r.reviewText);
  const alreadyBought = user && course && boughtCourseIds.includes(course.id);
  const inCart = cart && course && cart.includes(course.id);

  const handleBuy = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (alreadyBought) {
      alert('Курс уже куплен!');
      return;
    }
    if (inCart) {
      alert('Курс уже в корзине!');
      return;
    }
    setCart(prev => [...prev, course.id]);
    alert('Курс добавлен в корзину!');
  };

  const handleComment = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!user) {
      setError('Только авторизованные пользователи могут оставлять комментарии');
      return;
    }
    if (!reviewText.trim()) {
      setError('Комментарий не может быть пустым');
      return;
    }
    try {
      const res = await fetch('http://localhost:5137/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.userId,
          courseId: Number(id),
          reviewText,
          rating: Number(rating),
          createDate: new Date().toISOString()
        })
      });
      if (!res.ok) {
        setError('Ошибка при отправке комментария');
        return;
      }
      setSuccess('Комментарий добавлен!');
      setReviewText('');
      setRating(5);
      // обновить отзывы
      fetch('http://localhost:5137/api/reviews')
        .then(res => res.json())
        .then(data => setReviews(data));
    } catch {
      setError('Ошибка сети');
    }
  };

  const handleToggleActive = async () => {
    if (!course) return;
    const updated = { ...course, isActive: !courseActive };
    await fetch(`http://localhost:5137/api/courses/${course.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated)
    });
    setCourseActive(!courseActive);
    // Можно обновить courses глобально, если нужно
  };

  if (!course) return <div className="card">Курс не найден <button className="button" onClick={() => navigate('/')}>Назад</button></div>;

  // вычисляем прогресс курса
  let percent = 0;
  if (user && lessons.length > 0) {
    const finished = lessons.filter(lesson => {
      const lp = progress.find(p => p.lessonId === lesson.id);
      return lp && lp.learningStatus === 1;
    }).length;
    percent = Math.round((finished / lessons.length) * 100);
  }

  return (
    <div className="card" style={{maxWidth: 900, margin: '40px auto', padding: 32}}>
      <h1 style={{marginBottom: 8}}>{course.title || course.courseName || `Курс #${course.id}`}</h1>
      <div style={{color:'#555', marginBottom: 16}}>{course.courseDescription || 'Описание отсутствует'}</div>
      <div style={{marginBottom: 16, color:'#888'}}>{course.duration || 'Длительность отсутствует'}</div>
      {user && user.isAdmin && (
        <button
          className="button"
          style={{marginBottom: 12, marginRight: 12, minWidth: 180}}
          onClick={handleToggleActive}
        >
          {courseActive ? 'Выключить курс' : 'Включить курс'}
        </button>
      )}
      <button className="button" onClick={handleBuy} disabled={!user || alreadyBought || inCart} style={{minWidth: 140}}>
        {alreadyBought ? 'Куплен' : inCart ? 'В корзине' : 'В корзину'}
      </button>
      <button className="button" style={{marginLeft: 16}} onClick={() => navigate('/')}>Назад</button>
      {!user && (
        <div style={{marginTop: 12, color: 'red'}}>
          Для покупки курса и комментирования <button className="button" onClick={() => navigate('/login')}>войдите</button> в аккаунт.
        </div>
      )}
      <div style={{marginTop: 24}}>
        {/* Прогресс курса */}
        {user && alreadyBought && lessons.length > 0 && (
          <div style={{marginBottom: 20, fontWeight: 'bold'}}>
            Прогресс курса: {percent}%
            <div style={{background:'#eee', borderRadius:4, height:14, width:220, marginTop:4, overflow:'hidden', boxShadow:'0 1px 4px 0 #e3eaf2'}}>
              <div style={{background:'#4caf50', width:`${percent}%`, height:'100%', transition:'width 0.3s'}}></div>
            </div>
          </div>
        )}
        <div style={{marginTop: 24}}>
          <strong>Уроки:</strong>
          {lessons.length === 0 ? (
            <div>Уроков пока нет</div>
          ) : (
            <div style={{display:'flex', flexWrap:'wrap', gap:'18px', marginTop:8}}>
              {lessons.map(lesson => {
                const lp = progress.find(p => p.lessonId === lesson.id);
                const isFinished = lp && lp.learningStatus === 1;
                return (
                  <div
                    key={lesson.id}
                    className="card"
                    style={{width:'240px', minHeight:'80px', background: isFinished ? '#e8f5e9' : undefined, color: isFinished ? '#388e3c' : undefined, cursor:'pointer', border:isFinished ? '1.5px solid #4caf50' : undefined}}
                    onClick={() => {
                      if (!alreadyBought) {
                        alert('Доступ к уроку только для купивших курс!');
                        return;
                      }
                      navigate(`/lesson/${id}/${lesson.id}`);
                    }}
                  >
                    <div style={{fontWeight:600, marginBottom:4}}>{lesson.lessonNumber}. {lesson.lessonName}</div>
                    {isFinished && <div style={{fontSize:'0.95em'}}>Завершён</div>}
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <div style={{marginTop:32}}>
          <strong>Комментарии:</strong>
          {courseReviews.length === 0 ? (
            <div>Комментариев пока нет, оставьте свой!</div>
          ) : (
            <ul style={{marginTop:8}}>
              {courseReviews.map(r => (
                <li key={r.id} style={{marginBottom: 4, display: 'flex', alignItems: 'center'}}>
                  <span>{r.reviewText}</span> <span style={{color:'#888', marginLeft: 8}}>({r.rating}/5)</span>
                  {user && user.isAdmin && (
                    <button
                      className="button"
                      style={{marginLeft: 12, color: 'white', background: 'red', border: 'none', borderRadius: 4, padding: '2px 8px', cursor: 'pointer'}}
                      onClick={async () => {
                        if (window.confirm('Удалить комментарий?')) {
                          await fetch(`http://localhost:5137/api/reviews/${r.id}`, { method: 'DELETE' });
                          fetch('http://localhost:5137/api/reviews')
                            .then(res => res.json())
                            .then(data => setReviews(data));
                        }
                      }}
                    >Удалить</button>
                  )}
                </li>
              ))}
            </ul>
          )}
          {user && (
            <form onSubmit={handleComment} style={{marginTop: 16}}>
              <textarea className="input" value={reviewText} onChange={e => setReviewText(e.target.value)} placeholder="Ваш комментарий" rows={3} style={{width: '100%', marginBottom: 8}} />
              <div style={{marginBottom: 8}}>
                <label>Оценка: </label>
                <select className="input" value={rating} onChange={e => setRating(e.target.value)}>
                  {[5,4,3,2,1].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
              {error && <div style={{color: 'red', marginBottom: 8}}>{error}</div>}
              {success && <div style={{color: 'green', marginBottom: 8}}>{success}</div>}
              <button className="button" type="submit">Оставить комментарий</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default CourseDetail; 