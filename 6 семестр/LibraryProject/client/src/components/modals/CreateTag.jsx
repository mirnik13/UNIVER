import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Alert } from 'react-bootstrap';
import { createTag } from '../../http/bookAPI';

const CreateTag = ({ show, onHide }) => {
    const [value, setValue] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (show) setError('');
    }, [show]);

    const handleHide = () => {
        setError('');
        onHide();
    };

    const addTag = () => {
        setError('');
        createTag({ name: value })
            .then(() => {
                setValue('');
                onHide();
            })
            .catch((e) => {
                const msg = e?.response?.data?.message || 'Не удалось добавить тег';
                setError(msg);
            });
    };
    return (
        <Modal show={show} onHide={handleHide} centered>
            <Modal.Header closeButton><Modal.Title>Добавить тег</Modal.Title></Modal.Header>
            <Modal.Body>
                {error ? <Alert variant="danger" className="mb-3 py-2">{error}</Alert> : null}
                <Form>
                    <Form.Control
                        value={value}
                        onChange={(e) => {
                            setValue(e.target.value);
                            if (error) setError('');
                        }}
                        placeholder="Введите название тега"
                    />
                </Form>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="outline-danger" onClick={handleHide}>Закрыть</Button>
                <Button variant="outline-success" onClick={addTag}>Добавить</Button>
            </Modal.Footer>
        </Modal>
    );
};
export default CreateTag;
