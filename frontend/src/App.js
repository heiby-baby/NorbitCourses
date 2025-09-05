import './App.css';
import { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import CourseList from './CourseList';
import CourseDetail from './CourseDetail';
import Login from './Login';
import Register from './Register';
import Header from './Header';
import LessonDetail from './LessonDetail';
import Profile from './Profile';
import Cart from './Cart';
import AdminPanel from './AdminPanel';
import TeacherPanel from './TeacherPanel';
import SalesReport from './SalesReport';

const COURSES_URL = 'http://localhost:5137/api/courses';

function App() {
  const [courses, setCourses] = useState([]);
  const [user, setUser] = useState(() => {
    const userData = localStorage.getItem('user');
    return userData ? JSON.parse(userData) : null;
  });
  const [isTeacher, setIsTeacher] = useState(false);

  // Получаем ключ корзины в зависимости от пользователя
  const getCartKey = (user) => user ? `cart_user_${user.userId}` : 'cart_guest';

  const [cart, setCart] = useState(() => {
    const userData = localStorage.getItem('user');
    const userObj = userData ? JSON.parse(userData) : null;
    const cartKey = getCartKey(userObj);
    const cartData = localStorage.getItem(cartKey);
    return cartData ? JSON.parse(cartData) : [];
  });

  useEffect(() => {
    fetch(COURSES_URL)
      .then(response => response.json())
      .then(data => setCourses(data));
  }, []);

  useEffect(() => {
    const cartKey = getCartKey(user);
    localStorage.setItem(cartKey, JSON.stringify(cart));
  }, [cart, user]);

  // Проверка isTeacher через /api/teachers/<userId>
  useEffect(() => {
    if (user) {
      const id = user.userId || user.id;
      fetch(`http://localhost:5137/api/teachers/${id}`)
        .then(res => {
          const isT = res.ok;
          if (user.isTeacher !== isT) {
            const newUser = { ...user, isTeacher: isT };
            setUser(newUser);
            localStorage.setItem('user', JSON.stringify(newUser));
          }
        });
    }
  }, [user]);

  const handleLogin = (userData) => {
    const id = userData.userId || userData.id;
    fetch(`http://localhost:5137/api/teachers/${id}`)
      .then(res => {
        const isT = res.ok;
        const newUser = { ...userData, isTeacher: isT };
        setUser(newUser);
        localStorage.setItem('user', JSON.stringify(newUser));
        const cartKey = getCartKey(newUser);
        const cartData = localStorage.getItem(cartKey);
        setCart(cartData ? JSON.parse(cartData) : []);
      });
  };

  const handleLogout = () => {
    const cartKey = getCartKey(user);
    localStorage.removeItem(cartKey);
    setUser(null);
    localStorage.removeItem('user');
    setCart([]);
  };

  return (
    <div className="App">
      <Header user={user} onLogout={handleLogout} cart={cart} />
      <Routes>
        <Route path="/" element={<CourseList courses={courses} user={user} />} />
        <Route path="/courses/:id" element={<CourseDetail courses={courses} user={user} cart={cart} setCart={setCart} />} />
        <Route path="/lesson/:courseId/:lessonId" element={<LessonDetail user={user} />} />
        <Route path="/profile" element={<Profile user={user} />} />
        <Route path="/cart" element={<Cart cart={cart} setCart={setCart} user={user} />} />
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="/register" element={<Register onRegister={handleLogin} />} />
        <Route path="/admin" element={<AdminPanel user={user} />} />
        <Route path="/teacher-panel" element={<TeacherPanel user={user} />} />
        <Route path="/sales-report" element={<SalesReport />} />
      </Routes>
    </div>
  );
}

export default App;
