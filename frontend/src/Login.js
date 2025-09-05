import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch('http://localhost:5137/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (!res.ok) {
        const msg = await res.text();
        setError(msg);
        return;
      }
      const data = await res.json();
      onLogin(data);
      navigate('/');
    } catch (err) {
      setError('Ошибка сети');
    }
  };

  return (
    <div style={{maxWidth: 400, margin: '40px auto'}}>
      <h2>Вход</h2>
      <form onSubmit={handleSubmit}>
        <div style={{marginBottom: 12}}>
          <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required style={{width: '100%', padding: 8}} />
        </div>
        <div style={{marginBottom: 12}}>
          <input type="password" placeholder="Пароль" value={password} onChange={e => setPassword(e.target.value)} required style={{width: '100%', padding: 8}} />
        </div>
        {error && <div style={{color: 'red', marginBottom: 12}}>{error}</div>}
        <button type="submit" style={{width: '100%'}}>Войти</button>
      </form>
    </div>
  );
}

export default Login; 