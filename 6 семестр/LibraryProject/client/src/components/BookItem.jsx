import React from 'react';
import { Card, Col, Image } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { BOOK_ROUTE } from '../utils/consts';
import { getPublicFileUrl } from '../utils/publicUrl';

const BookItem = ({ bookItem }) => {
    const navigate = useNavigate();
    return (
        <Col md={4} className="mt-3" onClick={() => navigate(BOOK_ROUTE + '/' + bookItem.ID)}>
            <Card style={{ width: 150, cursor: 'pointer', border: 'none' }} className="shadow-sm p-2 mb-2">
                <Image width={130} height={200} src={getPublicFileUrl(bookItem.COVER_FILE)} style={{ objectFit: 'cover', borderRadius: '5px' }}/>
                <div className="text-black-50 mt-1 d-flex justify-content-between align-items-center">
                    <div style={{ fontSize: 12 }}>{bookItem.book_author?.[0]?.authors?.AUTHOR_NAME || 'Неизвестен'}</div>
                </div>
                <div style={{ fontWeight: 'bold', fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {bookItem.BOOK_NAME}
                </div>
            </Card>
        </Col>
    );
};
export default BookItem;
