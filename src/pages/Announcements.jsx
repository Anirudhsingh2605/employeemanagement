import React, { useState } from 'react';
import { Container, Row, Col, Card, Button, Modal, Form, Badge } from 'react-bootstrap';
import { useSelector } from 'react-redux';
import { FaBullhorn, FaPlus, FaTrash, FaRegClock, FaInfoCircle } from 'react-icons/fa';

const Announcements = () => {
  const { user } = useSelector(state => state.auth);
  
  // Mock data for announcements
  const [announcements, setAnnouncements] = useState([
    {
      id: 1,
      title: 'Company Town Hall Meeting',
      content: 'Please join us for the Q3 Town Hall meeting this Friday at 3:00 PM in the main conference room. We will discuss our recent achievements and upcoming goals.',
      type: 'Important',
      date: '2026-07-14',
      author: 'Super Admin'
    },
    {
      id: 2,
      title: 'New Health Insurance Policy',
      content: 'We have updated our health insurance benefits. Please review the new policy document available in the HR portal.',
      type: 'Info',
      date: '2026-07-12',
      author: 'HR Department'
    },
    {
      id: 3,
      title: 'Office Maintenance Scheduled',
      content: 'The office network will undergo maintenance this Saturday from 10:00 AM to 2:00 PM. Expect intermittent outages during this time.',
      type: 'Warning',
      date: '2026-07-10',
      author: 'IT Department'
    }
  ]);

  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    type: 'Info'
  });

  const handleClose = () => {
    setShowModal(false);
    setFormData({ title: '', content: '', type: 'Info' });
  };

  const handleShow = () => setShowModal(true);

  const handleSubmit = (e) => {
    e.preventDefault();
    const newAnnouncement = {
      id: Date.now(),
      title: formData.title,
      content: formData.content,
      type: formData.type,
      date: new Date().toISOString().split('T')[0],
      author: user?.role || 'Admin'
    };
    
    // Add to top of list
    setAnnouncements([newAnnouncement, ...announcements]);
    handleClose();
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this announcement?')) {
      setAnnouncements(announcements.filter(a => a.id !== id));
    }
  };

  const getTypeBadge = (type) => {
    switch (type) {
      case 'Important': return 'danger';
      case 'Warning': return 'warning text-dark';
      case 'Info': return 'info text-dark';
      default: return 'primary';
    }
  };

  return (
    <Container fluid className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-primary fw-bold mb-1">
            <FaBullhorn className="me-2 mb-1" /> Announcements
          </h2>
          <p className="text-muted mb-0">Stay updated with the latest company news and notices.</p>
        </div>
        
        {/* Only Admin/HR can create announcements */}
        {(user?.role === 'Super Admin' || user?.role === 'Admin' || user?.role === 'HR') && (
          <Button variant="primary" onClick={handleShow} className="px-4 py-2 shadow-sm rounded-pill fw-bold">
            <FaPlus className="me-2" /> New Announcement
          </Button>
        )}
      </div>

      <Row>
        {announcements.length === 0 ? (
          <Col>
            <Card className="border-0 shadow-sm text-center p-5 bg-light rounded-4">
              <FaInfoCircle size={48} className="text-muted mb-3 mx-auto" />
              <h4 className="text-muted">No Announcements Yet</h4>
              <p className="text-muted mb-0">There are currently no active announcements to display.</p>
            </Card>
          </Col>
        ) : (
          announcements.map((item) => (
            <Col lg={6} xl={4} className="mb-4" key={item.id}>
              <Card className="h-100 border-0 shadow-sm rounded-4 hover-effect overflow-hidden">
                <div className={`bg-${getTypeBadge(item.type).split(' ')[0]} p-1`}></div>
                <Card.Body className="p-4">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <Badge bg={getTypeBadge(item.type).split(' ')[0]} className={`px-3 py-2 rounded-pill ${getTypeBadge(item.type).includes('text-dark') ? 'text-dark' : ''}`}>
                      {item.type}
                    </Badge>
                    
                    {(user?.role === 'Super Admin' || user?.role === 'Admin' || user?.role === 'HR') && (
                      <Button variant="link" className="text-danger p-0 ms-2 text-decoration-none shadow-none" onClick={() => handleDelete(item.id)}>
                        <FaTrash />
                      </Button>
                    )}
                  </div>
                  
                  <Card.Title className="fw-bold mb-3 fs-5">{item.title}</Card.Title>
                  <Card.Text className="text-muted mb-4" style={{ lineHeight: '1.6' }}>
                    {item.content}
                  </Card.Text>
                  
                  <div className="mt-auto d-flex justify-content-between align-items-center pt-3 border-top">
                    <small className="text-muted fw-semibold">
                      By {item.author}
                    </small>
                    <div className="d-flex align-items-center text-muted small bg-light px-2 py-1 rounded">
                      <FaRegClock className="me-1" />
                      {item.date}
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))
        )}
      </Row>

      {/* New Announcement Modal */}
      <Modal show={showModal} onHide={handleClose} centered size="lg">
        <Modal.Header closeButton className="border-0 pb-0">
          <Modal.Title className="fw-bold text-primary">Create Announcement</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body className="pt-3">
            <Form.Group className="mb-3">
              <Form.Label className="fw-semibold">Title</Form.Label>
              <Form.Control 
                type="text" 
                placeholder="Enter announcement title" 
                required
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label className="fw-semibold">Announcement Type</Form.Label>
              <Form.Select 
                value={formData.type}
                onChange={(e) => setFormData({...formData, type: e.target.value})}
              >
                <option value="Info">General Info</option>
                <option value="Important">Important</option>
                <option value="Warning">Warning</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="fw-semibold">Content</Form.Label>
              <Form.Control 
                as="textarea" 
                rows={5} 
                placeholder="Type the detailed announcement here..." 
                required
                value={formData.content}
                onChange={(e) => setFormData({...formData, content: e.target.value})}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer className="border-0 pt-0">
            <Button variant="light" onClick={handleClose} className="px-4">
              Cancel
            </Button>
            <Button variant="primary" type="submit" className="px-4 shadow-sm rounded-pill">
              Publish Announcement
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <style type="text/css">
        {`
          .hover-effect {
            transition: transform 0.2s ease, box-shadow 0.2s ease;
          }
          .hover-effect:hover {
            transform: translateY(-5px);
            box-shadow: 0 .5rem 1rem rgba(0,0,0,.15)!important;
          }
        `}
      </style>
    </Container>
  );
};

export default Announcements;
