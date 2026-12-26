import React, { useEffect, useState } from 'react';
import { Modal, Button, Form, Nav, Tab, Table } from 'react-bootstrap';
import {
  fetchGenres,
  fetchAuthors,
  fetchTags,
  updateGenre,
  deleteGenre,
  updateAuthor,
  deleteAuthor,
  updateTag,
  deleteTag,
} from '../../http/bookAPI';

export default function ManageClassifiersModal({ show, onHide }) {
  const [genres, setGenres] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(false);
  const [edits, setEdits] = useState({});

  const loadAll = () => {
    setLoading(true);
    Promise.all([fetchGenres(), fetchAuthors(), fetchTags()])
      .then(([g, a, t]) => {
        setGenres(g || []);
        setAuthors(a || []);
        setTags(t || []);
        setEdits({});
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (show) loadAll();
  }, [show]);

  const setEdit = (kind, id, value) => {
    setEdits((prev) => ({ ...prev, [`${kind}-${id}`]: value }));
  };

  const getEdit = (kind, id, fallback) => edits[`${kind}-${id}`] ?? fallback;

  const saveRow = async (kind, id, defaultLabel) => {
    const name = String(getEdit(kind, id, defaultLabel)).trim();
    if (!name) return alert('Введите название');
    try {
      if (kind === 'genre') await updateGenre(id, { name });
      if (kind === 'author') await updateAuthor(id, { name });
      if (kind === 'tag') await updateTag(id, { name });
      await loadAll();
    } catch (e) {
      alert(e.response?.data?.message || 'Ошибка сохранения');
    }
  };

  const delRow = async (kind, id, label) => {
    if (!window.confirm(`Удалить «${label}»? Связи с книгами могут помешать удалению.`)) return;
    try {
      if (kind === 'genre') await deleteGenre(id);
      if (kind === 'author') await deleteAuthor(id);
      if (kind === 'tag') await deleteTag(id);
      await loadAll();
    } catch (e) {
      alert(e.response?.data?.message || 'Ошибка удаления');
    }
  };

  const renderTable = (rows, kind, nameKey, idKey) => (
    <Table responsive size="sm" className="align-middle">
      <thead>
        <tr>
          <th>Название</th>
          <th style={{ width: 220 }}>Действия</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => {
          const id = row[idKey];
          const label = row[nameKey] || '';
          return (
            <tr key={`${kind}-${id}`}>
              <td>
                <Form.Control
                  size="sm"
                  key={`${kind}-${id}-input`}
                  value={getEdit(kind, id, label)}
                  onChange={(e) => setEdit(kind, id, e.target.value)}
                />
              </td>
              <td className="d-flex gap-1 flex-wrap">
                <Button size="sm" variant="outline-primary" onClick={() => saveRow(kind, id, label)}>
                  Сохранить
                </Button>
                <Button size="sm" variant="outline-danger" onClick={() => delRow(kind, id, label)}>
                  Удалить
                </Button>
              </td>
            </tr>
          );
        })}
      </tbody>
    </Table>
  );

  return (
    <Modal show={show} onHide={onHide} size="lg" centered scrollable>
      <Modal.Header closeButton>
        <Modal.Title>Справочники: жанры, авторы, теги</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {loading ? (
          <p className="text-muted">Загрузка…</p>
        ) : (
          <Tab.Container defaultActiveKey="genres">
            <Nav variant="tabs" className="mb-3">
              <Nav.Item>
                <Nav.Link eventKey="genres">Жанры ({genres.length})</Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link eventKey="authors">Авторы ({authors.length})</Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link eventKey="tags">Теги ({tags.length})</Nav.Link>
              </Nav.Item>
            </Nav>
            <Tab.Content>
              <Tab.Pane eventKey="genres">{renderTable(genres, 'genre', 'GENRE_NAME', 'ID')}</Tab.Pane>
              <Tab.Pane eventKey="authors">{renderTable(authors, 'author', 'AUTHOR_NAME', 'ID')}</Tab.Pane>
              <Tab.Pane eventKey="tags">{renderTable(tags, 'tag', 'TAG_NAME', 'ID')}</Tab.Pane>
            </Tab.Content>
          </Tab.Container>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Закрыть
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
