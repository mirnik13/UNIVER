import React, { useEffect, useState } from 'react';
import { Modal, Button, Table, Badge } from 'react-bootstrap';
import { fetchUsersAdmin, deleteUserAdmin } from '../../http/userAPI';

export default function UsersModerationModal({ show, onHide }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const load = () => {
    setLoading(true);
    fetchUsersAdmin()
      .then((data) => setUsers(Array.isArray(data) ? data : []))
      .catch(() => {
        setUsers([]);
        alert('Не удалось загрузить список пользователей');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (show) load();
  }, [show]);

  const handleDelete = async (row) => {
    if (!window.confirm(`Удалить пользователя ${row.EMAIL} (ID ${row.ID})?`)) return;
    try {
      setDeletingId(row.ID);
      await deleteUserAdmin(row.ID);
      setUsers((prev) => prev.filter((u) => u.ID !== row.ID));
    } catch (e) {
      alert(e.response?.data?.message || 'Не удалось удалить');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered scrollable>
      <Modal.Header closeButton>
        <Modal.Title>Пользователи</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {loading ? (
          <p className="text-muted">Загрузка…</p>
        ) : (
          <Table responsive size="sm" striped hover className="align-middle">
            <thead>
              <tr>
                <th>ID</th>
                <th>Email</th>
                <th>Имя</th>
                <th>Роль</th>
                <th>Создан</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.ID}>
                  <td>{u.ID}</td>
                  <td>{u.EMAIL}</td>
                  <td>{u.USER_NAME}</td>
                  <td>
                    <Badge bg={u.ACCESS_LEVEL === 'ADMIN' ? 'danger' : 'secondary'}>{u.ACCESS_LEVEL}</Badge>
                  </td>
                  <td>{u.DATA_CREATE ? new Date(u.DATA_CREATE).toLocaleString('ru-RU') : '—'}</td>
                  <td>
                    <Button
                      size="sm"
                      variant="outline-danger"
                      disabled={deletingId === u.ID}
                      onClick={() => handleDelete(u)}
                    >
                      {deletingId === u.ID ? '…' : 'Удалить'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
        {!loading && users.length === 0 ? <p className="text-muted mb-0">Список пуст.</p> : null}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outline-primary" onClick={load} disabled={loading}>
          Обновить
        </Button>
        <Button variant="secondary" onClick={onHide}>
          Закрыть
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
