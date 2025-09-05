import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Profile({ user }) {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [ordersItems, setOrdersItems] = useState([]);
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    if (user) {
      fetch(`http://localhost:5137/api/orders`)
        .then(res => res.json())
        .then(data => {
          // Фильтруем только успешные заказы пользователя
          const userOrders = data.filter(o => o.userId === user.userId && o.orderStatus === 0);
          setOrders(userOrders);
          fetch('http://localhost:5137/api/ordersitems')
            .then(res => res.json())
            .then(items => {
              const userOrderIds = userOrders.map(o => o.id);
              const userItems = items.filter(i => userOrderIds.includes(i.ordersId));
              setOrdersItems(userItems);
            });
        });
      fetch('http://localhost:5137/api/courses')
        .then(res => res.json())
        .then(data => setCourses(data));
    }
  }, [user]);

  if (!user) {
    return (
      <div className="card" style={{maxWidth: 400, margin: '40px auto'}}>
        <h2>Личный кабинет</h2>
        <div style={{marginBottom: 16}}>Для доступа к профилю необходимо <button className="button" onClick={() => navigate('/login')}>авторизоваться</button>.</div>
      </div>
    );
  }

  // Собираем id купленных курсов из OrdersItems
  const boughtCourseIds = Array.from(new Set(ordersItems.map(i => i.courseId)));
  const boughtCourses = courses.filter(c => boughtCourseIds.includes(c.id));

  return (
    <div className="card" style={{maxWidth: 900, margin: '40px auto'}}>
      <h2>Личный кабинет</h2>
      <div style={{marginBottom: 16}}>
        <strong>Email:</strong> {user.email}<br/>
        <strong>Имя:</strong> {user.name}
      </div>
      <div>
        <strong>Купленные курсы:</strong>
        {boughtCourses.length === 0 ? (
          <div>У вас пока нет купленных курсов.</div>
        ) : (
          <div style={{display:'flex', flexWrap:'wrap', gap:'24px', marginTop:12}}>
            {boughtCourses.map(course => (
              <div key={course.id} className="card" style={{width:'320px', minHeight:'140px', display:'flex', flexDirection:'column', justifyContent:'space-between'}}>
                <div>
                  <h3>{course.title || course.courseName || `Курс #${course.id}`}</h3>
                  <p>{course.courseDescription || 'Описание отсутствует'}</p>
                  <p>{course.duration || 'Длительность отсутствует'}</p>
                </div>
                <a href={`/courses/${course.id}`} className="button" style={{marginTop:8, alignSelf:'flex-end', textDecoration:'none', textAlign:'center'}}>Перейти</a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile; 