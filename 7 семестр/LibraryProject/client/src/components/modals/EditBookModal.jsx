import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Button, Form, Dropdown } from 'react-bootstrap';
import { fetchAuthors, fetchGenres, fetchTags, fetchOneBook, updateBook } from '../../http/bookAPI';
import { observer } from 'mobx-react-lite';

const EditBookModal = observer((/** @type {{show: boolean, bookId: number, onHide: () => void}} */ { show, bookId, onHide }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [authors, setAuthors] = useState([]);
  const [genres, setGenres] = useState([]);
  const [tags, setTags] = useState([]);
  const [selectedAuthor, setSelectedAuthor] = useState(null);
  const [selectedGenre, setSelectedGenre] = useState(null);
  const [selectedTagIds, setSelectedTagIds] = useState([]);
  const [cover, setCover] = useState(null);
  const [file, setFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!show) return;
    setLoading(true);
    Promise.all([fetchAuthors(), fetchGenres(), fetchTags(), fetchOneBook(bookId)])
      .then(([a, g, t, book]) => {
        const authorList = a || [];
        const genreList = g || [];
        setAuthors(authorList);
        setGenres(genreList);
        setTags(t || []);
        setName(book.BOOK_NAME || '');
        setDescription(book.BOOK_DESCRIPTION || '');
        const aid =
          book.book_author?.[0]?.AUTHORID ?? book.book_author?.[0]?.authors?.ID ?? null;
        if (aid) {
          const authorObj = authorList.find((x) => x.ID === aid);
          if (authorObj) setSelectedAuthor(authorObj);
        } else setSelectedAuthor(null);
        const gid = book.book_genre?.[0]?.GENREID ?? book.book_genre?.[0]?.genre?.ID ?? null;
        if (gid) {
          const genreObj =
            genreList.find((x) => x.ID === gid) ||
            book.book_genre?.[0]?.genre ||
            book.book_genre?.[0]?.genres;
          if (genreObj?.ID) setSelectedGenre(genreObj);
        } else setSelectedGenre(null);
        const tagIds = (book.book_tag || []).map((x) => x.tag?.ID ?? x.TAGID).filter(Boolean);
        setSelectedTagIds(tagIds);
        setCover(null);
        setFile(null);
      })
      .catch(() => alert('Не удалось загрузить книгу'))
      .finally(() => setLoading(false));
  }, [show, bookId]);

  const selectFile = (e) => {
    setFile(e.target.files[0]);
  };
  const selectCover = (e) => {
    setCover(e.target.files[0]);
  };

  const toggleTag = (tagId) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
  };

  const selectedTagsLabel = useMemo(() => {
    if (!selectedTagIds.length) return 'Теги не выбраны';
    return `Выбрано тегов: ${selectedTagIds.length}`;
  }, [selectedTagIds]);

  const saveBook = async () => {
    if (!name.trim()) return alert('Введите название книги');
    if (!selectedAuthor?.ID) return alert('Выберите автора');
    if (!selectedGenre?.ID) return alert('Выберите жанр');

    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    if (file) formData.append('bookFile', file);
    if (cover) formData.append('cover', cover);
    formData.append('authors', JSON.stringify([selectedAuthor.ID]));
    formData.append('genres', JSON.stringify([selectedGenre.ID]));
    formData.append('tags', JSON.stringify(selectedTagIds));

    try {
      setIsSubmitting(true);
      await updateBook(bookId, formData);
      onHide();
    } catch (e) {
      alert(e.response?.data?.message || 'Не удалось сохранить книгу');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Редактировать книгу</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {loading ? (
          <p className="text-muted">Загрузка…</p>
        ) : (
          <Form>
            <Form.Label>Название</Form.Label>
            <Form.Control
              className="mt-1 mb-3"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Название"
            />

            <Form.Label>Описание</Form.Label>
            <Form.Control
              className="mt-1 mb-3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              as="textarea"
              rows={4}
            />

            <Form.Label>Автор</Form.Label>
            <Dropdown className="mt-2 mb-2">
              <Dropdown.Toggle>{selectedAuthor?.AUTHOR_NAME || 'Выберите автора'}</Dropdown.Toggle>
              <Dropdown.Menu>
                {authors.map((author) => (
                  <Dropdown.Item onClick={() => setSelectedAuthor(author)} key={author.ID}>
                    {author.AUTHOR_NAME}
                  </Dropdown.Item>
                ))}
              </Dropdown.Menu>
            </Dropdown>

            <Form.Label className="mt-2">Жанр</Form.Label>
            <Dropdown className="mt-2 mb-2">
              <Dropdown.Toggle>{selectedGenre?.GENRE_NAME || 'Выберите жанр'}</Dropdown.Toggle>
              <Dropdown.Menu>
                {genres.map((genre) => (
                  <Dropdown.Item onClick={() => setSelectedGenre(genre)} key={genre.ID}>
                    {genre.GENRE_NAME}
                  </Dropdown.Item>
                ))}
              </Dropdown.Menu>
            </Dropdown>

            <Form.Label className="mt-3">Теги</Form.Label>
            <div className="border rounded p-2 mb-2" style={{ maxHeight: 180, overflowY: 'auto' }}>
              {tags.map((tag) => (
                <Form.Check
                  key={tag.ID}
                  type="checkbox"
                  id={`edit-tag-${tag.ID}`}
                  label={tag.TAG_NAME}
                  checked={selectedTagIds.includes(tag.ID)}
                  onChange={() => toggleTag(tag.ID)}
                  className="mb-1"
                />
              ))}
            </div>
            <div className="text-muted" style={{ fontSize: 12 }}>
              {selectedTagsLabel}
            </div>

            <Form.Label className="mt-3">Новая обложка (необязательно)</Form.Label>
            <Form.Control type="file" accept="image/*" onChange={selectCover} />
            <Form.Label className="mt-3">Новый файл книги (необязательно)</Form.Label>
            <Form.Control type="file" accept=".pdf,.epub,.fb2" onChange={selectFile} />
          </Form>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outline-danger" onClick={onHide}>
          Закрыть
        </Button>
        <Button variant="outline-success" onClick={saveBook} disabled={isSubmitting || loading}>
          {isSubmitting ? 'Сохранение...' : 'Сохранить'}
        </Button>
      </Modal.Footer>
    </Modal>
  );
});

export default EditBookModal;
