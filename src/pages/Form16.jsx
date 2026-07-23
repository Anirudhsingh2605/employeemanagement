import React from 'react';
import { Container, Card } from 'react-bootstrap';
import { FaFilePdf } from 'react-icons/fa';

const Form16 = () => {
  return (
    <Container fluid className="py-5" style={{ maxWidth: '800px' }}>
      <div className="text-center mb-4">
        <h2 className="fw-bold" style={{ color: '#0d6efd' }}>
          <FaFilePdf className="me-2" /> Form 16
        </h2>
      </div>
      <Card className="shadow-sm border-0 rounded-3">
        <Card.Body className="p-5">
          <div 
            className="text-center p-4 rounded" 
            style={{ 
              backgroundColor: '#d1f4fa', 
              color: '#055160', 
              border: '1px solid #b6effb',
              fontSize: '16px'
            }}
          >
            Form 16 will be available for download here at the end of the financial year.
          </div>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Form16;
