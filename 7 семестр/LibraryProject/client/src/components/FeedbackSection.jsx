import React, { useContext, useEffect, useState } from 'react';
import { Form, Button, Card, ListGroup } from 'react-bootstrap';
import { Context } from '../context';
import { getApiBase } from '../utils/apiBase';
import { createFeedback, fetchFeedback } from '../http/feedbackAPI';
import { io } from 'socket.io-client';
import { observer } from 'mobx-react-lite';

const FeedbackSection = observer((/** @type {{bookId: number}} */ { bookId }) => {
    const ctx = useContext(Context);
    if (!ctx) return null;
    const { user } = ctx;
    const [feedbacks, setFeedbacks] = useState([]);
    const [text, setText] = useState('');
    const [rating, setRating] = useState(5);

    useEffect(() => {
        fetchFeedback(bookId).then(data => setFeedbacks(data)).catch(() => setFeedbacks([]));

        const api = getApiBase();
        const socket = api.startsWith('http')
            ? io(api.replace(/\/api\/?$/, ''))
            : io();
        
        socket.emit('join_book_room', bookId);

        socket.on('deleted_feedback', ({id}) => setFeedbacks(prev => prev.filter(f => f.ID !== id)));
        socket.on('new_feedback', (feedback) => {
            setFeedbacks(prev => [feedback, ...prev]);
        });

        return () => {
            socket.disconnect();
        }
    }, [bookId]);

    const addFeedback = async () => {
        try {
            if (!Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5) return alert('Оценка должна быть целым числом от 1 до 5');
            if (!text.trim()) return alert("Напишите текст отзыва");
            await createFeedback(bookId, text, rating);
            setText('');
            setRating(5);
        } catch (e) {
            alert(e.response?.data?.message || "Ошибка при добавлении отзыва");
        }
    };

    return (
        <div className="mt-5 mb-5">
            <h4 className="mb-3">Отзывы читателей</h4>
            {user.isAuth ? (
                <Card className="p-3 mb-4 shadow-sm border-0 bg-light">
                    <Form>
                        <Form.Group className="mb-3">
                            <Form.Label>Оценка (от 1 до 5)</Form.Label>
                            <Form.Control type="number" min="1" max="5" value={rating} onChange={e => setRating(e.target.value)} style={{width: '100px'}} />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Control as="textarea" rows={3} placeholder="Напишите ваш отзыв..." value={text} onChange={e => setText(e.target.value)} />
                        </Form.Group>
                        <Button variant="success" onClick={addFeedback}>Оставить отзыв</Button>
                    </Form>
                </Card>
            ) : (
                <p className="text-muted">Авторизуйтесь, чтобы оставить отзыв.</p>
            )}
            
            <ListGroup variant="flush">
                {feedbacks.length ? feedbacks.map(f => (
                    <ListGroup.Item key={f.ID} className="mb-3 border rounded shadow-sm p-3">
                        <div className="d-flex justify-content-between">
                            <strong>{f.users?.USER_NAME || 'Пользователь'}</strong>
                            <span className="text-warning">{'★'.repeat(Math.max(0, Math.min(5, Math.round(Number(f.RATING) || 0))))}{'☆'.repeat(5 - Math.max(0, Math.min(5, Math.round(Number(f.RATING) || 0))))}</span>
                        </div>
                        <div className="mt-2">{f.FEEDBACK}</div>
                        <div className="text-muted mt-2" style={{fontSize: '0.8rem', textAlign: 'right'}}>
                            {new Date(f.DATE).toLocaleString()}
                        </div>
                    </ListGroup.Item>
                )) : <p className="text-muted">Отзывов пока нет. Будьте первым!</p>}
            </ListGroup>
        </div>
    );
});
export default FeedbackSection;
