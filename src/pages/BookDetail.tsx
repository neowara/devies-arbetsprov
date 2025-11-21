import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { booksApi, usersApi } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { useRatingsStore } from '../store/ratingsStore';
import type { Book, ShelfStatus } from '../types';

export default function BookDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, userId, user, refreshUser } = useAuthStore();
  const { getRating, setRating: saveRating } = useRatingsStore();

  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rating, setRating] = useState<number>(0);
  const [shelfStatus, setShelfStatus] = useState<ShelfStatus | ''>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (id) {
      fetchBook();
    }
    if (isAuthenticated && userId) {
      refreshUser();
    }
  }, [id]);

  useEffect(() => {
    if (book && id) {
      // Check for rating from API first
      const apiRating = book.userRating;
      // Then check local storage
      const localRating = getRating(id);

      if (apiRating !== undefined && apiRating > 0) {
        setRating(apiRating);
      } else if (localRating !== undefined && localRating > 0) {
        setRating(localRating);
      } else {
        setRating(0);
      }
    }
  }, [book, id]);

  useEffect(() => {
    if (book && user) {
      const shelfItem = user.shelf.find((item) => item.bookId === book.id);
      if (shelfItem) {
        setShelfStatus(shelfItem.status);
      } else {
        setShelfStatus('');
      }
    }
  }, [book, user]);

  const fetchBook = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await booksApi.getBook(id!);
      setBook(data);
    } catch (err: any) {
      setError('Failed to load book details.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRating = async (newRating: number) => {
    if (!isAuthenticated || !book) {
      alert('Please login to rate this book');
      return;
    }

    setIsSubmitting(true);
    try {
      const updatedBook = await booksApi.rateBook({
        bookId: book.id,
        rating: newRating,
      });
      setBook(updatedBook);
      setRating(newRating);
      // Save to local storage as backup
      saveRating(book.id, newRating);
    } catch (err: any) {
      alert('Failed to rate book. Please try again.');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleShelfStatus = async (status: ShelfStatus) => {
    if (!isAuthenticated || !userId || !book) {
      alert('Please login to add this book to your shelf');
      return;
    }

    setIsSubmitting(true);
    const payload = { bookId: book.id, status };

    try {
      // Try POST first (add to shelf), if it fails try PUT (update)
      try {
        await usersApi.addToShelf(userId, payload);
      } catch (addError: any) {
        // If POST fails, the book might already exist on shelf, try PUT
        if (addError.response?.status === 400 || addError.response?.status === 409) {
          await usersApi.updateShelf(userId, payload);
        } else {
          throw addError;
        }
      }

      setShelfStatus(status);
      await refreshUser();
      await fetchBook();
    } catch (err: any) {
      const errorMsg = Array.isArray(err.response?.data?.message)
        ? err.response.data.message.join(', ')
        : err.response?.data?.message || err.message;
      alert(`Failed to update shelf: ${errorMsg}`);
      console.error('Shelf update error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <div style={{ padding: '20px' }}>Loading book details...</div>;
  }

  if (error || !book) {
    return (
      <div style={{ padding: '20px' }}>
        <p style={{ color: 'red' }}>{error || 'Book not found'}</p>
        <button onClick={() => navigate('/')}>Back to Books</button>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <button onClick={() => navigate('/')} style={{ marginBottom: '20px' }}>
        ← Back to Books
      </button>

      <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap' }}>
        {book.coverUrl && (
          <img
            src={book.coverUrl}
            alt={book.name}
            style={{
              width: '300px',
              height: 'auto',
              objectFit: 'cover',
              borderRadius: '8px',
            }}
          />
        )}

        <div style={{ flex: 1, minWidth: '300px' }}>
          <h1>{book.name}</h1>
          <p style={{ fontSize: '18px', color: '#666', marginBottom: '15px' }}>
            Genre: {book.genre}
          </p>

          <p style={{ marginBottom: '20px', lineHeight: '1.6' }}>{book.description}</p>

          {book.averageRating !== undefined && (
            <div style={{ marginBottom: '15px' }}>
              <strong>Average Rating:</strong> ⭐ {book.averageRating.toFixed(1)}
            </div>
          )}

          <div style={{ marginBottom: '15px', fontSize: '14px', color: '#666' }}>
            <div>📚 Have read: {book.haveRead || 0}</div>
            <div>📖 Currently reading: {book.currentlyReading || 0}</div>
            <div>📋 Want to read: {book.wantToRead || 0}</div>
          </div>

          {isAuthenticated ? (
            <>
              <div style={{ marginTop: '30px', marginBottom: '20px' }}>
                <h3>Your Rating:</h3>
                <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => handleRating(star)}
                      disabled={isSubmitting}
                      style={{
                        fontSize: '30px',
                        background: 'none',
                        border: 'none',
                        cursor: isSubmitting ? 'not-allowed' : 'pointer',
                        padding: '5px',
                      }}
                    >
                      {star <= rating ? '⭐' : '☆'}
                    </button>
                  ))}
                </div>
                {rating > 0 && <p style={{ marginTop: '10px' }}>Your rating: {rating}/5</p>}
              </div>

              <div style={{ marginTop: '30px' }}>
                <h3>Add to Shelf:</h3>
                <div style={{ display: 'flex', gap: '10px', marginTop: '10px', flexWrap: 'wrap' }}>
                  <button
                    onClick={() => handleShelfStatus('haveRead')}
                    disabled={isSubmitting}
                    style={{
                      padding: '10px 15px',
                      backgroundColor: shelfStatus === 'haveRead' ? '#28a745' : '#6c757d',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: isSubmitting ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {shelfStatus === 'haveRead' ? '✓ ' : ''}Read
                  </button>
                  <button
                    onClick={() => handleShelfStatus('currentlyReading')}
                    disabled={isSubmitting}
                    style={{
                      padding: '10px 15px',
                      backgroundColor: shelfStatus === 'currentlyReading' ? '#007bff' : '#6c757d',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: isSubmitting ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {shelfStatus === 'currentlyReading' ? '✓ ' : ''}Reading
                  </button>
                  <button
                    onClick={() => handleShelfStatus('wantToRead')}
                    disabled={isSubmitting}
                    style={{
                      padding: '10px 15px',
                      backgroundColor: shelfStatus === 'wantToRead' ? '#ffc107' : '#6c757d',
                      color: shelfStatus === 'wantToRead' ? 'black' : 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: isSubmitting ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {shelfStatus === 'wantToRead' ? '✓ ' : ''}Want to Read
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div style={{ marginTop: '30px', padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
              <p>Please <a href="/login">login</a> to rate this book and add it to your shelf.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
