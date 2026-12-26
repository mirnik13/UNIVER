import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './index.css';
import App from './App';
import { Context } from './context';
import UserStore from './store/UserStore';
import BookStore from './store/BookStore';

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('root element missing');

const user = new UserStore();
const book = new BookStore();

ReactDOM.createRoot(rootEl).render(
  <React.StrictMode>
    <Context.Provider value={{ user, book }}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Context.Provider>
  </React.StrictMode>
);
