import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function AdminPanel({ user }) {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [teachers, setTeachers] = useState([]); // список учителей
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(null); // id пользователя, для которого идёт сохранение
  const [selectedUser, setSelectedUser] = useState(null); // выбранный пользователь для подробного просмотра
  const [showDetails, setShowDetails] = useState(false); // показывать ли модалку/блок подробностей
  const [userCourses, setUserCourses] = useState([]); // курсы, которые проходит пользователь
  const [userProgress, setUserProgress] = useState([]); // прогресс пользователя по урокам
  const [allCourses, setAllCourses] = useState([]); // все курсы
  const [allLessons, setAllLessons] = useState([]); // все уроки
  const [teacherCourses, setTeacherCourses] = useState([]); // курсы, которые ведёт учитель
  const [courseStudents, setCourseStudents] = useState({}); // {courseId: количество учеников}
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [page, setPage] = useState(1); // текущая страница
  const USERS_PER_PAGE = 15;

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch('http://localhost:5137/api/users').then(res => res.json()),
      fetch('http://localhost:5137/api/teachers').then(res => res.json())
    ]).then(([usersData, teachersData]) => {
      setUsers(usersData);
      setTeachers(teachersData);
      setLoading(false);
    });
  }, []);

  // Фильтрация пользователей по поиску
  const filtered = users.filter(u =>
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    (u.name && u.name.toLowerCase().includes(search.toLowerCase()))
  );

  // Пагинация
  const pageCount = Math.ceil(filtered.length / USERS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * USERS_PER_PAGE, page * USERS_PER_PAGE);

  // Сброс страницы при изменении поиска
  useEffect(() => {
    setPage(1);
  }, [search]);

  const isTeacher = (userId) => teachers.some(t => t.teacherId === userId);

  const handleAdminChange = async (id, value) => {
    setSaving(id);
    const userToUpdate = users.find(u => u.id === id);
    if (!userToUpdate) return;
    const updated = { ...userToUpdate, isAdmin: value };
    try {
      const res = await fetch(`http://localhost:5137/api/users/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
      if (res.ok) {
        setUsers(users.map(u => u.id === id ? { ...u, isAdmin: value } : u));
      }
    } finally {
      setSaving(null);
    }
  };

  const handleTeacherChange = async (id, value) => {
    setSaving(id);
    try {
      if (value) {
        // добавить учителя
        await fetch('http://localhost:5137/api/teachers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ teacherId: id })
        });
      } else {
        // удалить учителя
        await fetch(`http://localhost:5137/api/teachers/${id}`, {
          method: 'DELETE'
        });
      }
      // обновить список учителей
      const teachersData = await fetch('http://localhost:5137/api/teachers').then(res => res.json());
      setTeachers(teachersData);
    } finally {
      setSaving(null);
    }
  };

  // Загрузка подробной информации о пользователе
  useEffect(() => {
    if (!showDetails || !selectedUser) return;
    setDetailsLoading(true);
    // Получаем все нужные данные параллельно
    Promise.all([
      fetch('http://localhost:5137/api/orders').then(res => res.json()),
      fetch('http://localhost:5137/api/ordersitems').then(res => res.json()),
      fetch('http://localhost:5137/api/courses').then(res => res.json()),
      fetch('http://localhost:5137/api/learningprogresses').then(res => res.json()),
      fetch('http://localhost:5137/api/lessons').then(res => res.json())
    ]).then(([orders, orderItems, courses, progress, lessons]) => {
      setAllCourses(courses);
      setAllLessons(lessons);
      // 1. Курсы пользователя (по успешным заказам)
      const userOrders = orders.filter(o => o.userId === selectedUser.id && o.orderStatus === 0);
      const userOrderIds = userOrders.map(o => o.id);
      const userItems = orderItems.filter(i => userOrderIds.includes(i.ordersId));
      const boughtCourseIds = Array.from(new Set(userItems.map(i => i.courseId)));
      setUserCourses(courses.filter(c => boughtCourseIds.includes(c.id)));
      setUserProgress(progress.filter(p => p.userId === selectedUser.id));
      // 2. Если это учитель — курсы, которые он ведёт
      const tCourses = courses.filter(c => c.teacherId === selectedUser.id);
      setTeacherCourses(tCourses);
      // 3. Для каждого курса учителя — сколько пользователей купили
      const courseToStudents = {};
      tCourses.forEach(tc => {
        const count = orderItems.filter(i => i.courseId === tc.id && userOrders.some(o => o.id === i.ordersId)).length;
        // Но нам нужно по всем заказам, не только этого пользователя:
        const allOrderIds = orders.filter(o => o.orderStatus === 0).map(o => o.id);
        courseToStudents[tc.id] = orderItems.filter(i => i.courseId === tc.id && allOrderIds.includes(i.ordersId)).length;
      });
      setCourseStudents(courseToStudents);
      setDetailsLoading(false);
    });
  }, [showDetails, selectedUser]);

  if (!user || !user.isAdmin) return <div style={{padding:24, color:'red'}}>Доступ только для администратора</div>;

  return (
    <div style={{padding: 24}}>
      <h2>Пользователи</h2>
      <button className="button" style={{marginBottom:16}} onClick={()=>navigate('/sales-report')}>Отчёт по продажам курсов</button>
      <input
        className="input"
        type="text"
        placeholder="Поиск по email или имени"
        value={search}
        onChange={e => setSearch(e.target.value)}
        style={{marginBottom: 16, padding: 4, width: 300}}
      />
      {loading ? <div>Загрузка...</div> : (
        <>
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Имя</th>
                <th>Email</th>
                <th>Админ</th>
                <th>Учитель</th>
                <th>Дата регистрации</th>
                <th>Подробнее</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map(u => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <input type="checkbox" checked={!!u.isAdmin} disabled={saving===u.id} onChange={e => handleAdminChange(u.id, e.target.checked)} />
                  </td>
                  <td>
                    <input type="checkbox" checked={isTeacher(u.id)} disabled={saving===u.id} onChange={e => handleTeacherChange(u.id, e.target.checked)} />
                  </td>
                  <td>{u.registrationDate ? new Date(u.registrationDate).toLocaleDateString() : ''}</td>
                  <td>
                    <button className="button" onClick={() => { setSelectedUser(u); setShowDetails(true); }}>Подробнее</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {/* Пагинация */}
          {pageCount > 1 && (
            <div className="pagination">
              <button className="button" onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1}>Назад</button>
              {Array.from({length: pageCount}, (_,i)=>(
                <button
                  key={i+1}
                  className="button"
                  onClick={()=>setPage(i+1)}
                  style={{fontWeight: page===i+1 ? 'bold' : undefined}}
                  aria-current={page===i+1 ? 'page' : undefined}
                >{i+1}</button>
              ))}
              <button className="button" onClick={()=>setPage(p=>Math.min(pageCount,p+1))} disabled={page===pageCount}>Вперёд</button>
            </div>
          )}
        </>
      )}
      {/* Модальное окно или блок подробностей */}
      {showDetails && selectedUser && (
        <div className="modal-backdrop" onClick={()=>setShowDetails(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <button className="close-btn" onClick={()=>setShowDetails(false)}>×</button>
            <h3>Пользователь: {selectedUser.name} ({selectedUser.email})</h3>
            <div style={{margin:'16px 0'}}>
              {detailsLoading ? <div>Загрузка...</div> : (
                <>
                  {/* Курсы пользователя */}
                  <div style={{marginBottom:16}}>
                    <strong>Курсы, которые проходит пользователь:</strong>
                    {userCourses.length === 0 ? (
                      <div style={{color:'#888'}}>У пользователя нет курсов.</div>
                    ) : (
                      <div style={{display:'flex', flexWrap:'wrap', gap:'16px', marginTop:8}}>
                        {userCourses.map(course => {
                          const lessons = allLessons.filter(l => l.courseId === course.id);
                          const finished = lessons.filter(lesson => userProgress.some(p => p.lessonId === lesson.id && p.learningStatus === 1)).length;
                          const percent = lessons.length > 0 ? Math.round((finished / lessons.length) * 100) : 0;
                          return (
                            <div key={course.id} className="card" style={{width:'260px', minHeight:'100px', display:'flex', flexDirection:'column', justifyContent:'space-between'}}>
                              <div>
                                <h4>{course.courseName}</h4>
                                <div style={{fontSize:'0.95em', color:'#555'}}>Прогресс: {percent}%</div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  {/* Курсы, которые ведёт учитель */}
                  {teacherCourses.length > 0 && (
                    <div style={{marginBottom:16}}>
                      <strong>Курсы, которые ведёт как учитель:</strong>
                      <div style={{display:'flex', flexWrap:'wrap', gap:'16px', marginTop:8}}>
                        {teacherCourses.map(course => (
                          <div key={course.id} className="card" style={{width:'260px', minHeight:'100px', display:'flex', flexDirection:'column', justifyContent:'space-between'}}>
                            <div>
                              <h4>{course.courseName}</h4>
                              <div style={{fontSize:'0.95em', color:'#555'}}>Учеников: {courseStudents[course.id] || 0}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPanel; 