import React, { useState } from 'react';

function formatDate(date) {
  return date.toISOString().slice(0, 10);
}

function SalesReport() {
  const [startDate, setStartDate] = useState(formatDate(new Date(new Date().getFullYear(), new Date().getMonth(), 1)));
  const [endDate, setEndDate] = useState(formatDate(new Date()));
  const [report, setReport] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchReport = async () => {
    setLoading(true);
    setError('');
    try {
      // Получаем все заказы, элементы заказа, пользователей, курсы
      const [orders, orderItems, users, courses] = await Promise.all([
        fetch('http://localhost:5137/api/orders').then(res => res.json()),
        fetch('http://localhost:5137/api/ordersitems').then(res => res.json()),
        fetch('http://localhost:5137/api/users').then(res => res.json()),
        fetch('http://localhost:5137/api/courses').then(res => res.json()),
      ]);
      // Фильтруем заказы по дате и статусу
      const start = new Date(startDate);
      const end = new Date(endDate);
      const filteredOrders = orders.filter(o => {
        const d = new Date(o.orderDate);
        return o.orderStatus === 0 && d >= start && d <= end;
      });
      const orderIds = filteredOrders.map(o => o.id);
      const filteredItems = orderItems.filter(i => orderIds.includes(i.ordersId));
      // Собираем отчёт
      const rows = filteredItems.map(item => {
        const order = filteredOrders.find(o => o.id === item.ordersId);
        const user = users.find(u => u.id === order.userId);
        const course = courses.find(c => c.id === item.courseId);
        return {
          userName: user ? user.name : '—',
          userEmail: user ? user.email : '—',
          courseName: course ? course.courseName : '—',
          price: item.priceAtTheTimeOfBuy || course?.price || '—',
          orderDate: order ? new Date(order.orderDate).toLocaleDateString() : '—',
        };
      });
      setReport(rows);
    } catch (e) {
      setError('Ошибка загрузки отчёта');
    }
    setLoading(false);
  };

  const downloadExcel = () => {
    // Простая генерация CSV для Excel
    const header = 'Имя пользователя,Email,Курс,Цена,Дата заказа\n';
    const rows = report.map(r => [r.userName, r.userEmail, r.courseName, r.price, r.orderDate].join(','));
    const csv = header + rows.join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales_report_${startDate}_to_${endDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="card" style={{padding:24, maxWidth:900, margin:'40px auto'}}>
      <h2 style={{marginBottom:24}}>Отчёт по продажам курсов</h2>
      <div style={{marginBottom:16}}>
        <label>Дата начала: <input className="input" type="date" value={startDate} onChange={e=>setStartDate(e.target.value)} /></label>
        <label style={{marginLeft:16}}>Дата конца: <input className="input" type="date" value={endDate} onChange={e=>setEndDate(e.target.value)} /></label>
        <button className="button" style={{marginLeft:16}} onClick={fetchReport}>Показать</button>
        {report.length > 0 && <button className="button" style={{marginLeft:16}} onClick={downloadExcel}>Скачать Excel</button>}
      </div>
      {loading && <div>Загрузка...</div>}
      {error && <div style={{color:'red'}}>{error}</div>}
      {report.length > 0 && (
        <table className="table">
          <thead>
            <tr>
              <th>Имя пользователя</th>
              <th>Email</th>
              <th>Курс</th>
              <th>Цена</th>
              <th>Дата заказа</th>
            </tr>
          </thead>
          <tbody>
            {report.map((r,i)=>(
              <tr key={i}>
                <td>{r.userName}</td>
                <td>{r.userEmail}</td>
                <td>{r.courseName}</td>
                <td>{r.price}</td>
                <td>{r.orderDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {report.length === 0 && !loading && <div style={{color:'#888'}}>Нет данных за выбранный период.</div>}
    </div>
  );
}

export default SalesReport; 