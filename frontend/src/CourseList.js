import React from 'react';
import { useNavigate } from 'react-router-dom';

function CourseList({ courses }) {
  const navigate = useNavigate();
  return (
    <div className="course-list">
      <h1>Все курсы</h1>
      <div style={{display:'flex', flexWrap:'wrap', gap:'24px', justifyContent:'center'}}>
        {courses.map(course => {
          const isActive = course.isActive !== undefined ? course.isActive : true;
          return (
            <div
              key={course.id}
              className="card"
              style={{
                width: '320px',
                minHeight: '180px',
                cursor: isActive ? 'pointer' : 'not-allowed',
                color: isActive ? 'inherit' : '#888',
                opacity: isActive ? 1 : 0.6,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
              onClick={() => {
                if (!isActive) {
                  alert('Курс неактивен. Доступ закрыт.');
                  return;
                }
                navigate(`/courses/${course.id}`);
              }}
            >
              <div>
                <h2>{course.title || course.courseName || `Курс #${course.id}`}</h2>
                <p>{course.courseDescription || 'Описание отсутствует'}</p>
                <p>{course.duration || 'Длительность отсутствует'}</p>
              </div>
              <button className="button" style={{marginTop:8, alignSelf:'flex-end'}}>Подробнее</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default CourseList; 