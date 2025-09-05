import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Cart({ cart, setCart, user }) {
  const [courses, setCourses] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetch('http://localhost:5137/api/courses')
      .then(res => res.json())
      .then(data => setCourses(data));
  }, []);

  if (!user) {
    return (
      <div className="card" style={{maxWidth: 400, margin: '40px auto'}}>
        <h2>Корзина</h2>
        <div style={{marginBottom: 16}}>Для оформления заказа необходимо <button className="button" onClick={() => navigate('/login')}>авторизоваться</button>.</div>
      </div>
    );
  }

  const cartCourses = courses.filter(c => cart.includes(c.id));
  const total = cartCourses.reduce((sum, c) => sum + (c.price || 0), 0);

  const handleRemove = (id) => {
    setCart(prev => prev.filter(cid => cid !== id));
  };

  const handleCheckout = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (cartCourses.length === 0) return;
    // 1. Создать заказ
    const orderRes = await fetch('http://localhost:5137/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderDate: new Date().toISOString(),
        orderStatus: 0,
        userId: user.userId
      })
    });
    if (!orderRes.ok) {
      alert('Ошибка при создании заказа');
      return;
    }
    const order = await orderRes.json();
    for (const course of cartCourses) {
      await fetch('http://localhost:5137/api/ordersitems', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId: course.id,
          ordersId: order.id,
          priceAtTheTimeOfBuy: course.price
        })
      });
      // Получить уроки курса
      const lessonsRes = await fetch(`http://localhost:5137/api/lessons`);
      const lessons = await lessonsRes.json();
      const courseLessons = lessons.filter(l => l.courseId === course.id);
      for (const lesson of courseLessons) {
        await fetch('http://localhost:5137/api/learningprogresses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            learningStatus: 0,
            lastUpdateDate: new Date().toISOString(),
            userId: user.userId,
            lessonId: lesson.id
          })
        });
      }
    }
    setCart([]);
    alert('Покупка успешно оформлена!');
  };

  return (
    <div className="card" style={{maxWidth: 900, margin: '40px auto', padding:32}}>
      <h2>Корзина</h2>
      {cartCourses.length === 0 ? (
        <div>Ваша корзина пуста.</div>
      ) : (
        <>
          <div style={{display:'flex', flexWrap:'wrap', gap:'24px', marginBottom:24}}>
            {cartCourses.map(course => (
              <div key={course.id} className="card" style={{width:'320px', minHeight:'120px', display:'flex', flexDirection:'column', justifyContent:'space-between', position:'relative'}}>
                <div>
                  <h3>{course.title || course.courseName || `Курс #${course.id}`}</h3>
                  <p style={{color:'#555'}}>{course.courseDescription || 'Описание отсутствует'}</p>
                  <div style={{color:'#888', fontSize:'0.95em'}}>{course.duration || 'Длительность отсутствует'}</div>
                </div>
                <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginTop:8}}>
                  <span style={{fontWeight:600, color:'#1976d2'}}>{course.price} ₽</span>
                  <button className="button" style={{background:'#e53935', color:'#fff'}} onClick={() => handleRemove(course.id)}>Удалить</button>
                </div>
              </div>
            ))}
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 24, justifyContent:'flex-end'}}>
            <span style={{fontSize:'1.2em'}}><strong>Сумма:</strong> {total} ₽</span>
            <button className="button" style={{fontSize:'1.1em', padding:'10px 32px'}} onClick={handleCheckout}>Оформить заказ</button>
          </div>
        </>
      )}
    </div>
  );
}

export default Cart; 