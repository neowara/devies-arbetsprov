import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { booksApi } from '../services/api';
import type { Book, SortBy } from '../types';

export default function BooksList() {
  const [books, setBooks] = useState<Book[]>([]);
  const [filteredBooks, setFilteredBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sortBy, setSortBy] = useState<SortBy>('name');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchBooks();
  }, [sortBy]);

  useEffect(() => {
    filterBooks();
  }, [books, searchTerm]);

  const fetchBooks = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await booksApi.getBooks(sortBy);
      setBooks(data);
    } catch (err: any) {
      setError('Failed to load books. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filterBooks = () => {
    let filtered = [...books];

    if (searchTerm) {
      filtered = filtered.filter((book) =>
        book.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredBooks(filtered);
  };

  if (loading) {
    return <div style={{ padding: '20px' }}>Loading books...</div>;
  }

  if (error) {
    return (
      <div style={{ padding: '20px', color: 'red' }}>
        {error}
        <button onClick={fetchBooks} style={{ marginLeft: '10px' }}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px' }}>
      <h1>Devies Reads</h1>

      <div style={{ marginBottom: '20px', display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
        <div>
          <label htmlFor="search" style={{ marginRight: '5px' }}>
            Search:
          </label>
          <input
            type="text"
            id="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name..."
            style={{
              padding: '8px',
              fontSize: '14px',
              border: '1px solid #ccc',
              borderRadius: '4px',
            }}
          />
        </div>

        <div>
          <label htmlFor="sort" style={{ marginRight: '5px' }}>
            Sort by:
          </label>
          <select
            id="sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortBy)}
            style={{
              padding: '8px',
              fontSize: '14px',
              border: '1px solid #ccc',
              borderRadius: '4px',
            }}
          >
            <option value="name">Name</option>
            <option value="haveRead">Most Read</option>
            <option value="currentlyReading">Currently Reading</option>
            <option value="wantToRead">Want to Read</option>
          </select>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: '20px',
        }}
      >
        {filteredBooks.map((book) => (
          <Link
            key={book.id}
            to={`/books/${book.id}`}
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <div
              style={{
                border: '1px solid #ddd',
                borderRadius: '8px',
                padding: '15px',
                cursor: 'pointer',
                transition: 'transform 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.05)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              {book.coverUrl && (
                <img
                  src={book.coverUrl}
                  alt={book.name}
                  style={{
                    width: '100%',
                    height: '250px',
                    objectFit: 'cover',
                    borderRadius: '4px',
                    marginBottom: '10px',
                  }}
                />
              )}
              <h3 style={{ margin: '10px 0 5px', fontSize: '16px' }}>{book.name}</h3>
              <p style={{ margin: '5px 0', fontSize: '14px', color: '#666' }}>
                {book.genre}
              </p>
              {book.averageRating !== undefined && (
                <p style={{ margin: '5px 0', fontSize: '14px' }}>
                  ⭐ {book.averageRating.toFixed(1)}
                </p>
              )}
              <div style={{ fontSize: '12px', color: '#888', marginTop: '10px' }}>
                {book.haveRead !== undefined && <div>Read: {book.haveRead}</div>}
                {book.currentlyReading !== undefined && (
                  <div>Reading: {book.currentlyReading}</div>
                )}
                {book.wantToRead !== undefined && (
                  <div>Want to read: {book.wantToRead}</div>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {filteredBooks.length === 0 && (
        <div style={{ textAlign: 'center', marginTop: '50px', color: '#888' }}>
          No books found.
        </div>
      )}
    </div>
  );
}
