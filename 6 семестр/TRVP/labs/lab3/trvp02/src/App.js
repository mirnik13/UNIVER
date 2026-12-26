import React, { useState } from 'react';
import './App.css';

function App() {
  const [vals, setVals] = useState({ op: '', x: 0, y: 0 });
  const [result, setResult] = useState('Нет данных');

  const request = async (method) => {
    const config = {
      method,
      headers: { 'Content-Type': 'application/json' }
    };
    if (method === 'POST' || method === 'PUT') {
      config.body = JSON.stringify({ ...vals, x: Number(vals.x), y: Number(vals.y) });
    }

    try {
      const res = await fetch('/api/Save-JSON', config);
      const data = await res.json();
      setResult(JSON.stringify(data, null, 2));
    } catch (e) {
      setResult('Ошибка: ' + e.message);
    }
  };

  return (
    <div className="App" style={{ padding: '20px' }}>
      <h2>React SPA (TDWA02-02)</h2>
      <input placeholder="op" onChange={e => setVals({...vals, op: e.target.value})} />
      <input type="number" placeholder="x" onChange={e => setVals({...vals, x: e.target.value})} />
      <input type="number" placeholder="y" onChange={e => setVals({...vals, y: e.target.value})} />
      <br /><br />
      <button onClick={() => request('GET')}>GET</button>
      <button onClick={() => request('POST')}>POST</button>
      <button onClick={() => request('PUT')}>PUT</button>
      <button onClick={() => request('DELETE')}>DELETE</button>
      <pre>{result}</pre>
    </div>
  );
}

export default App;