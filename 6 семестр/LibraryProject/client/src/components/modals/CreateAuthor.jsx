import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Alert } from 'react-bootstrap';
import { createAuthor } from '../../http/bookAPI';

const CreateAuthor = ({ show, onHide }) => {
    const [value, setValue] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (show) setError('');
    }, [show]);

    const handleHide = () => {
        setError('');
        onHide();
    };

    const addAuthor = () => {
        setError('');
        createAuthor({ name: value })
            .then(() => {
                setValue('');
                onHide();
            })
            .catch((e) => {
                const msg = e?.response?.data?.message || 'Не удалось добавить автора';
                setError(msg);
            });
    };
    return (
        <Modal show={show} onHide={handleHide} centered>
            <Modal.Header closeButton><Modal.Title>Добавить автора</Modal.Title></Modal.Header>
            <Modal.Body>
                {error ? <Alert variant="danger" className="mb-3 py-2">{error}</Alert> : null}
                <Form>
                    <Form.Control
                        value={value}
                        onChange={(e) => {
                            setValue(e.target.value);
                            if (error) setError('');
                        }}
                        placeholder="Введите имя автора"
                    />
                </Form>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="outline-danger" onClick={handleHide}>Закрыть</Button>
                <Button variant="outline-success" onClick={addAuthor}>Добавить</Button>
            </Modal.Footer>
        </Modal>
    );
};
export default CreateAuthor;
