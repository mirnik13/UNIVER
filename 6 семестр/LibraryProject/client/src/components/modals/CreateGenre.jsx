import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Alert } from 'react-bootstrap';
import { createGenre } from '../../http/bookAPI';

const CreateGenre = ({ show, onHide }) => {
    const [value, setValue] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (show) setError('');
    }, [show]);

    const handleHide = () => {
        setError('');
        onHide();
    };

    const addGenre = () => {
        setError('');
        createGenre({ name: value })
            .then(() => {
                setValue('');
                onHide();
            })
            .catch((e) => {
                const msg = e?.response?.data?.message || 'Не удалось добавить жанр';
                setError(msg);
            });
    };
    return (
        <Modal show={show} onHide={handleHide} centered>
            <Modal.Header closeButton><Modal.Title>Добавить жанр</Modal.Title></Modal.Header>
            <Modal.Body>
                {error ? <Alert variant="danger" className="mb-3 py-2">{error}</Alert> : null}
                <Form>
                    <Form.Control
                        value={value}
                        onChange={(e) => {
                            setValue(e.target.value);
                            if (error) setError('');
                        }}
                        placeholder="Введите название жанра"
                    />
                </Form>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="outline-danger" onClick={handleHide}>Закрыть</Button>
                <Button variant="outline-success" onClick={addGenre}>Добавить</Button>
            </Modal.Footer>
        </Modal>
    );
};
export default CreateGenre;
