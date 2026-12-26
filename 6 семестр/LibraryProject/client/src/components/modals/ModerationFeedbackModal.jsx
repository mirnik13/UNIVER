import React, { useEffect, useState } from 'react';
import { Modal, Button, Spinner, Table } from 'react-bootstrap';
import { deleteFeedback, fetchAllFeedbackAdmin } from '../../http/feedbackAPI';

const ModerationFeedbackModal = ({ show, onHide }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const load = () => {
    setLoading(true);
    fetchAllFeedbackAdmin()
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .catch(() => {
        setItems([]);
        alert('Не удалось загрузить отзывы');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (show) load();
  }, [show]);

  const handleDelete = async (id) => {
    if (!window.confirm('Удалить этот отзыв?')) return;
    try {
      setDeletingId(id);
      await deleteFeedback(id);
      setItems((prev) => prev.filter((x) => x.ID !== id));
    } catch (e) {
      alert(e.response?.data?.message || 'Ошибка удаления');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered size="lg" scrollable>
      <Modal.Header closeButton>
        <Modal.Title>Модерация отзывов</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {loading ? (
          <div className="text-center py-4">
            <Spinner animation="border" />
          </div>
        ) : items.length === 0 ? (
          <p className="text-muted mb-0">Отзывов пока нет.</p>
        ) : (
          <Table responsive hover size="sm" className="align-middle">
            <thead>
              <tr>
                <th>Дата</th>
                <th>Книга</th>
                <th>Пользователь</th>
                <th>Оценка</th>
                <th>Текст</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((f) => (
                <tr key={f.ID}>
                  <td className="text-nowrap small">
                    {f.DATE ? new Date(f.DATE).toLocaleString('ru-RU') : '—'}
                  </td>
                  <td className="small">{f.books?.BOOK_NAME || '—'}</td>
                  <td className="small">{f.users?.USER_NAME || '—'}</td>
                  <td>{f.RATING}</td>
                  <td className="small" style={{ maxWidth: 240 }}>
                    {f.FEEDBACK || '—'}
                  </td>
                  <td>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      disabled={deletingId === f.ID}
                      onClick={() => handleDelete(f.ID)}
                    >
                      {deletingId === f.ID ? '…' : 'Удалить'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Закрыть
        </Button>
        <Button variant="outline-primary" onClick={load} disabled={loading}>
          Обновить
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default ModerationFeedbackModal;
