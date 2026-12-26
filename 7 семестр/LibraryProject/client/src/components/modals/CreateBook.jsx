import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Button, Form, Dropdown } from 'react-bootstrap';
import { fetchAuthors, fetchGenres, fetchTags, createBook } from '../../http/bookAPI';
import { observer } from 'mobx-react-lite';

const CreateBook = observer((/** @type {{show: boolean, onHide: () => void}} */ { show, onHide }) => {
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

    useEffect(() => {
        if (!show) return;
        fetchAuthors().then((data) => setAuthors(data || []));
        fetchGenres().then((data) => setGenres(data || []));
        fetchTags().then((data) => setTags(data || []));
    }, [show]);

    const selectFile = e => { setFile(e.target.files[0]); }
    const selectCover = e => { setCover(e.target.files[0]); }

    const resetForm = () => {
        setName('');
        setDescription('');
        setSelectedAuthor(null);
        setSelectedGenre(null);
        setSelectedTagIds([]);
        setCover(null);
        setFile(null);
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

    const addBook = async () => {
        if (!name.trim()) return alert('Введите название книги');
        if (!selectedAuthor?.ID) return alert('Выберите автора');
        if (!selectedGenre?.ID) return alert('Выберите жанр');
        if (!cover) return alert('Выберите обложку');
        if (!file) return alert('Выберите файл книги');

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
            await createBook(formData);
            resetForm();
            onHide();
        } catch (e) {
            alert(e.response?.data?.message || 'Не удалось добавить книгу');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal show={show} onHide={onHide} centered size="lg">
            <Modal.Header closeButton><Modal.Title>Добавить книгу</Modal.Title></Modal.Header>
            <Modal.Body>
                <Form>
                    <Form.Label>Название</Form.Label>
                    <Form.Control
                        className="mt-1 mb-3"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        placeholder="Введите название книги"
                    />

                    <Form.Label>Описание</Form.Label>
                    <Form.Control
                        className="mt-1 mb-3"
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                        as="textarea"
                        rows={4}
                        placeholder="Введите описание книги"
                    />

                    <Form.Label>Автор</Form.Label>
                    <Dropdown className="mt-2 mb-2">
                        <Dropdown.Toggle>{selectedAuthor?.AUTHOR_NAME || "Выберите автора"}</Dropdown.Toggle>
                        <Dropdown.Menu>
                            {authors.map(author => (
                                <Dropdown.Item onClick={() => setSelectedAuthor(author)} key={author.ID}>
                                    {author.AUTHOR_NAME}
                                </Dropdown.Item>
                            ))}
                        </Dropdown.Menu>
                    </Dropdown>

                    <Form.Label className="mt-2">Жанр</Form.Label>
                    <Dropdown className="mt-2 mb-2">
                        <Dropdown.Toggle>{selectedGenre?.GENRE_NAME || "Выберите жанр"}</Dropdown.Toggle>
                        <Dropdown.Menu>
                            {genres.map(genre => (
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
                                id={`tag-${tag.ID}`}
                                label={tag.TAG_NAME}
                                checked={selectedTagIds.includes(tag.ID)}
                                onChange={() => toggleTag(tag.ID)}
                                className="mb-1"
                            />
                        ))}
                        {!tags.length && <div className="text-muted">Список тегов пуст</div>}
                    </div>
                    <div className="text-muted" style={{ fontSize: 12 }}>{selectedTagsLabel}</div>

                    <Form.Label className="mt-3">Выбрать обложку</Form.Label>
                    <Form.Control type="file" accept="image/*" onChange={selectCover} />
                    <Form.Label className="mt-3">Выбрать файл книги</Form.Label>
                    <Form.Control type="file" accept=".pdf,.epub,.fb2" onChange={selectFile} />
                </Form>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="outline-danger" onClick={onHide}>Закрыть</Button>
                <Button variant="outline-success" onClick={addBook} disabled={isSubmitting}>
                    {isSubmitting ? 'Добавление...' : 'Добавить'}
                </Button>
            </Modal.Footer>
        </Modal>
    );
});
export default CreateBook;
