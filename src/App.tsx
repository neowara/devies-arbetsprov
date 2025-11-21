import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import BooksList from './pages/BooksList';
import BookDetail from './pages/BookDetail';
import Login from './pages/Login';
import Register from './pages/Register';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<BooksList />} />
          <Route path="books/:id" element={<BookDetail />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
