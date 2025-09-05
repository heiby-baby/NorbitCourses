import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

function Header({ user, onLogout, cart }) {
  const navigate = useNavigate();
  const location = useLocation();
  return (
    <header style={{
      background: 'linear-gradient(90deg, #1976d2 0%, #42a5f5 100%)',
      color: '#fff',
      boxShadow: '0 2px 12px 0 rgba(25,118,210,0.10)',
      padding: '18px 0',
      marginBottom: 32,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <div style={{display:'flex', alignItems:'center', gap:16, marginLeft:32}}>
        <a href="/" style={{color:'#fff', fontWeight:700, fontSize:'1.5rem', textDecoration:'none', letterSpacing:'1px'}}>NorbitCourses</a>
      </div>
      <nav style={{display:'flex', alignItems:'center', gap:16, marginRight:32}}>
        <a href="/" className="button" style={{background:'rgba(255,255,255,0.10)', color:'#fff'}}>Курсы</a>
        {user && user.isAdmin && <a href="/admin" className="button" style={{background:'rgba(255,255,255,0.10)', color:'#fff'}}>Админ</a>}
        {user && user.isTeacher && <a href="/teacher-panel" className="button" style={{background:'rgba(255,255,255,0.10)', color:'#fff'}}>Учитель</a>}
        {user && <a href="/profile" className="button" style={{background:'rgba(255,255,255,0.10)', color:'#fff'}}>Профиль</a>}
        <a href="/cart" className="button" style={{background:'rgba(255,255,255,0.10)', color:'#fff', position:'relative'}}>
          Корзина{cart && cart.length > 0 ? <span style={{background:'#fff', color:'#1976d2', borderRadius: '50%', padding:'2px 8px', fontSize:'0.9em', marginLeft:4}}>{cart.length}</span> : null}
        </a>
        {!user && <a href="/login" className="button" style={{background:'rgba(255,255,255,0.10)', color:'#fff'}}>Войти</a>}
        {!user && <a href="/register" className="button" style={{background:'rgba(255,255,255,0.10)', color:'#fff'}}>Регистрация</a>}
        {user && <button className="button" style={{background:'#fff', color:'#1976d2', fontWeight:600}} onClick={onLogout}>Выйти</button>}
      </nav>
    </header>
  );
}

export default Header; 