import React, { useState, useEffect, useRef } from 'react';
import { Container, Row, Col, Card, Badge, Button, Modal, Form, OverlayTrigger, Tooltip, Dropdown, Alert, Spinner } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { FaPlus, FaTasks, FaRegCalendarAlt, FaUserCircle, FaEllipsisV, FaCheckCircle, FaSpinner, FaRegCircle } from 'react-icons/fa';
import { fetchAllTasks, fetchEmployeeTasks, createTask, updateTask, deleteTask, clearTaskMessages, uploadTaskAttachment } from '../redux/slices/taskSlice';
import api from '../services/api';

const Tasks = () => {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { tasks, loading, error, successMessage } = useSelector(state => state.task);
  
  const [employees, setEmployees] = useState([]);
  const [show, setShow] = useState(false);
  const [showView, setShowView] = useState(false);
  const [currentTask, setCurrentTask] = useState({ id: null, title: '', description: '', status: 'todo', priority: 'Medium', due_date: '', employee_id: '', employee_notes: '', attachment_url: '' });
  
  const fileInputRef = useRef(null);
  const [uploadingTaskId, setUploadingTaskId] = useState(null);

  useEffect(() => {
    // Fetch Tasks based on Role
    if (user.role === 'Employee') {
      const empId = user.employeeDetails?.id || user.id; // Fallback
      dispatch(fetchEmployeeTasks(empId));
    } else {
      dispatch(fetchAllTasks());
    }

    // Fetch employees for the assignment dropdown (only needed for Admins)
    if (user.role !== 'Employee') {
      const fetchEmployees = async () => {
        try {
          const res = await api.get('/employees');
          setEmployees(res.data);
        } catch (err) {
          console.error('Failed to fetch employees', err);
        }
      };
      fetchEmployees();
    }
  }, [dispatch, user]);

  useEffect(() => {
    if (successMessage || error) {
      setTimeout(() => dispatch(clearTaskMessages()), 3000);
    }
  }, [successMessage, error, dispatch]);

  const handleClose = () => {
    setShow(false);
    setCurrentTask({ id: null, title: '', description: '', status: 'todo', priority: 'Medium', due_date: '', employee_id: '' });
  };

  const handleShow = () => setShow(true);

  const openViewModal = (task) => {
    setCurrentTask(task);
    setShowView(true);
  };

  const closeViewModal = () => {
    setShowView(false);
    setCurrentTask({ id: null, title: '', description: '', status: 'todo', priority: 'Medium', due_date: '', employee_id: '', employee_notes: '', attachment_url: '' });
  };

  const handleUpdateNotes = () => {
    if (currentTask.id) {
      dispatch(updateTask({ id: currentTask.id, taskData: currentTask }));
      setShowView(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (currentTask.id) {
      dispatch(updateTask({ id: currentTask.id, taskData: currentTask }));
    } else {
      dispatch(createTask(currentTask));
    }
    handleClose();
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      dispatch(deleteTask(id));
    }
  };

  const handleUpdateStatus = (task, newStatus) => {
    dispatch(updateTask({ id: task.id, taskData: { ...task, status: newStatus } }));
  };

  const handleUpdatePriority = (task, newPriority) => {
    dispatch(updateTask({ id: task.id, taskData: { ...task, priority: newPriority } }));
  };

  const triggerFileUpload = (taskId) => {
    setUploadingTaskId(taskId);
    fileInputRef.current.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file || !uploadingTaskId) return;

    await dispatch(uploadTaskAttachment({ id: uploadingTaskId, file }));
    
    // Refresh tasks after upload to get updated attachment url
    if (user.role === 'Employee') {
      const empId = user.employeeDetails?.id || user.id;
      dispatch(fetchEmployeeTasks(empId));
    } else {
      dispatch(fetchAllTasks());
    }

    e.target.value = null; // Reset input
    setUploadingTaskId(null);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'danger';
      case 'Medium': return 'warning text-dark';
      case 'Low': return 'info text-dark';
      default: return 'secondary';
    }
  };

  const renderTaskColumn = (status, title, borderColor) => {
    const columnTasks = tasks.filter(t => t.status === status);
    return (
      <Col md={4} className="mb-4">
        <Card className={`h-100 border-0 shadow-sm bg-light`}>
          <Card.Header className={`bg-white border-bottom-0 pt-4 pb-2 border-top border-3 border-${borderColor}`}>
            <h5 className="fw-bold mb-0 d-flex justify-content-between align-items-center">
              {title}
              <Badge bg="secondary" pill className="fs-6">{columnTasks.length}</Badge>
            </h5>
          </Card.Header>
          <Card.Body className="p-3">
            {loading && tasks.length === 0 ? (
              <div className="text-center p-4">
                <Spinner animation="border" variant="primary" />
              </div>
            ) : columnTasks.length === 0 ? (
              <div className="text-center text-muted p-4 border border-dashed rounded bg-white">
                No tasks here
              </div>
            ) : (
              columnTasks.map(task => (
                <Card key={task.id} className="mb-3 border-0 shadow-sm task-card hover-effect">
                  <Card.Body className="p-3">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <Badge bg={getPriorityColor(task.priority).split(' ')[0]} className={`mb-2 ${getPriorityColor(task.priority).includes('text-dark') ? 'text-dark' : ''}`}>
                        {task.priority}
                      </Badge>
                      <Dropdown align="end">
                        <Dropdown.Toggle variant="link" className="p-0 text-muted shadow-none remove-arrow">
                          <FaEllipsisV />
                        </Dropdown.Toggle>
                        <Dropdown.Menu>
                          <Dropdown.Item onClick={() => openViewModal(task)}>View Details</Dropdown.Item>
                          <Dropdown.Item onClick={() => triggerFileUpload(task.id)}>Upload Attachment</Dropdown.Item>
                          <Dropdown.Divider />
                          
                          <Dropdown.Header>Change Priority</Dropdown.Header>
                          <Dropdown.Item onClick={() => handleUpdatePriority(task, 'Low')}>Low</Dropdown.Item>
                          <Dropdown.Item onClick={() => handleUpdatePriority(task, 'Medium')}>Medium</Dropdown.Item>
                          <Dropdown.Item onClick={() => handleUpdatePriority(task, 'High')}>High</Dropdown.Item>
                          <Dropdown.Divider />

                          <Dropdown.Header>Change Status</Dropdown.Header>
                          <Dropdown.Item onClick={() => handleUpdateStatus(task, 'todo')}>Move to To Do</Dropdown.Item>
                          <Dropdown.Item onClick={() => handleUpdateStatus(task, 'in-progress')}>Move to In Progress</Dropdown.Item>
                          <Dropdown.Item onClick={() => handleUpdateStatus(task, 'done')}>Move to Done</Dropdown.Item>

                          {user.role !== 'Employee' && (
                            <>
                              <Dropdown.Divider />
                              <Dropdown.Item onClick={() => { setCurrentTask(task); handleShow(); }}>Edit Task Details</Dropdown.Item>
                              <Dropdown.Item className="text-danger" onClick={() => handleDelete(task.id)}>Delete Task</Dropdown.Item>
                            </>
                          )}
                        </Dropdown.Menu>
                      </Dropdown>
                    </div>
                    <div 
                      className="text-start" 
                      onClick={() => openViewModal(task)} 
                      style={{ cursor: 'pointer' }}
                      title="Click to view full details"
                    >
                      <h6 className="fw-bold text-dark mb-1 hover-text-primary transition-colors">{task.title}</h6>
                      <p className="text-muted small mb-3 text-truncate-2" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {task.description}
                      </p>
                    </div>
                    
                    <div className="d-flex align-items-center pt-3 border-top text-start">
                      <FaUserCircle size={32} className="text-secondary me-3 flex-shrink-0" />
                      <div className="d-flex flex-column">
                        <small className="text-dark fw-bold" style={{ fontSize: '0.85rem' }}>
                          {task.Employee ? `${task.Employee.first_name} ${task.Employee.last_name}` : 'Unknown'}
                        </small>
                        <small className="text-muted d-flex align-items-center" style={{ fontSize: '0.75rem', marginTop: '2px' }}>
                          <FaRegCalendarAlt className="me-1" /> {task.due_date}
                        </small>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              ))
            )}
          </Card.Body>
        </Card>
      </Col>
    );
  };

  return (
    <Container fluid className="py-4">
      {/* Hidden File Input for Attachments */}
      <input type="file" ref={fileInputRef} style={{ display: 'none' }} onChange={handleFileChange} />
      
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold text-primary mb-1">
            <FaTasks className="me-2 mb-1" /> Task Management
          </h2>
          <p className="text-muted mb-0">
            {user.role === 'Employee' ? 'View and track your assigned tasks.' : 'Organize, track, and manage employee tasks efficiently.'}
          </p>
        </div>
        
        {/* Only Admins/HR can assign new tasks */}
        {user.role !== 'Employee' && (
          <Button variant="primary" className="px-4 py-2 shadow-sm rounded-pill fw-bold" onClick={handleShow}>
            <FaPlus className="me-2" /> Assign New Task
          </Button>
        )}
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {successMessage && <Alert variant="success">{successMessage}</Alert>}

      <Row>
        {renderTaskColumn('todo', 'To Do', 'secondary')}
        {renderTaskColumn('in-progress', 'In Progress', 'primary')}
        {renderTaskColumn('done', 'Completed', 'success')}
      </Row>

      {/* Add/Edit Task Modal */}
      <Modal show={show} onHide={handleClose} size="lg" centered>
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton className="border-0 pb-0">
            <Modal.Title className="fw-bold text-primary">
              {currentTask.id ? 'Edit Task' : 'Assign New Task'}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body className="pt-3">
            <Row>
              <Col md={12}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">Task Title</Form.Label>
                  <Form.Control 
                    type="text" 
                    placeholder="Enter a descriptive title"
                    required 
                    value={currentTask.title}
                    onChange={(e) => setCurrentTask({ ...currentTask, title: e.target.value })}
                  />
                </Form.Group>
              </Col>
              <Col md={12}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">Description</Form.Label>
                  <Form.Control 
                    as="textarea" 
                    rows={3} 
                    placeholder="Provide details and instructions for this task"
                    required
                    value={currentTask.description}
                    onChange={(e) => setCurrentTask({ ...currentTask, description: e.target.value })}
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">Assign To</Form.Label>
                  <Form.Select 
                    required 
                    value={currentTask.employee_id}
                    onChange={(e) => setCurrentTask({ ...currentTask, employee_id: e.target.value })}
                  >
                    <option value="">Select Employee</option>
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.id}>
                        {emp.first_name} {emp.last_name} ({emp.emp_id})
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">Due Date</Form.Label>
                  <Form.Control 
                    type="date" 
                    required 
                    value={currentTask.due_date}
                    onChange={(e) => setCurrentTask({ ...currentTask, due_date: e.target.value })}
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">Priority</Form.Label>
                  <Form.Select 
                    value={currentTask.priority}
                    onChange={(e) => setCurrentTask({ ...currentTask, priority: e.target.value })}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">Status</Form.Label>
                  <Form.Select 
                    value={currentTask.status}
                    onChange={(e) => setCurrentTask({ ...currentTask, status: e.target.value })}
                  >
                    <option value="todo">To Do</option>
                    <option value="in-progress">In Progress</option>
                    <option value="done">Completed</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer className="border-0 pt-0">
            <Button variant="light" className="px-4" onClick={handleClose}>Cancel</Button>
            <Button variant="primary" type="submit" disabled={loading} className="px-4 shadow-sm rounded-pill">
              {loading ? <Spinner size="sm" /> : currentTask.id ? 'Update Task' : 'Create Task'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* View Task Details Modal */}
      <Modal show={showView} onHide={closeViewModal} size="md" centered>
        <Modal.Header closeButton className="border-0 pb-0">
          <Modal.Title className="fw-bold text-primary">Task Details</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pt-4 pb-4">
          <div className="mb-4">
            <h4 className="fw-bold text-dark mb-2">{currentTask.title}</h4>
            <div className="d-flex gap-3 align-items-center">
              <div className="d-flex align-items-center">
                <span className="fw-semibold text-muted small me-2">Priority:</span>
                <Form.Select 
                  size="sm" 
                  value={currentTask.priority} 
                  onChange={(e) => setCurrentTask({ ...currentTask, priority: e.target.value })}
                  style={{ width: 'auto', fontWeight: '500' }}
                  className={`shadow-none bg-${getPriorityColor(currentTask.priority).split(' ')[0]} ${getPriorityColor(currentTask.priority).includes('text-dark') ? 'text-dark' : 'text-white'} border-0`}
                >
                  <option value="Low" className="bg-white text-dark">Low</option>
                  <option value="Medium" className="bg-white text-dark">Medium</option>
                  <option value="High" className="bg-white text-dark">High</option>
                </Form.Select>
              </div>
              <div className="d-flex align-items-center">
                <span className="fw-semibold text-muted small me-2">Status:</span>
                <Form.Select 
                  size="sm" 
                  value={currentTask.status} 
                  onChange={(e) => setCurrentTask({ ...currentTask, status: e.target.value })}
                  style={{ width: 'auto', fontWeight: '500' }}
                  className={`shadow-none bg-${currentTask.status === 'done' ? 'success' : currentTask.status === 'in-progress' ? 'primary' : 'secondary'} text-white border-0`}
                >
                  <option value="todo" className="bg-white text-dark">To Do</option>
                  <option value="in-progress" className="bg-white text-dark">In Progress</option>
                  <option value="done" className="bg-white text-dark">Completed</option>
                </Form.Select>
              </div>
            </div>
          </div>
          
          <div className="mb-4">
            <h6 className="fw-semibold text-secondary mb-2 border-bottom pb-2">Description</h6>
            <p className="text-dark" style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
              {currentTask.description}
            </p>
          </div>

          {/* Attachment Section */}
          {currentTask.attachment_url && (
            <div className="mb-4 bg-light p-3 rounded-3 border">
              <h6 className="fw-semibold text-secondary mb-2">Attached Document</h6>
              <a href={`http://localhost:5000/${currentTask.attachment_url}`} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline-primary rounded-pill px-3">
                View Attachment
              </a>
            </div>
          )}

          <Row className="bg-light p-3 rounded-3 mx-0">
            <Col xs={6} className="mb-3 mb-md-0">
              <small className="text-muted d-block mb-1">Assigned To</small>
              <div className="fw-semibold text-dark d-flex align-items-center">
                <FaUserCircle className="me-2 text-secondary" size={18} />
                {currentTask.Employee ? `${currentTask.Employee.first_name} ${currentTask.Employee.last_name}` : 'Unknown'}
              </div>
            </Col>
            <Col xs={6}>
              <small className="text-muted d-block mb-1">Due Date</small>
              <div className="fw-semibold text-dark d-flex align-items-center">
                <FaRegCalendarAlt className="me-2 text-secondary" />
                {currentTask.due_date}
              </div>
            </Col>
          </Row>

          {/* Employee Notes Section */}
          <div className="mt-4 border-top pt-3">
            <h6 className="fw-semibold text-secondary mb-2">Work Notes / Updates</h6>
            {user.role === 'Employee' ? (
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Add your work notes or steps taken to complete this task..."
                value={currentTask.employee_notes || ''}
                onChange={(e) => setCurrentTask({ ...currentTask, employee_notes: e.target.value })}
                className="bg-light shadow-none"
              />
            ) : (
              <div className="p-3 bg-light rounded-3 text-dark" style={{ whiteSpace: 'pre-wrap', minHeight: '60px' }}>
                {currentTask.employee_notes ? currentTask.employee_notes : <span className="text-muted fst-italic">No work notes added yet.</span>}
              </div>
            )}
          </div>
        </Modal.Body>
        <Modal.Footer className="border-0">
          <Button variant="light" onClick={closeViewModal} className="rounded-pill px-4">
            Close
          </Button>
          {user.role === 'Employee' && (
            <Button variant="primary" onClick={handleUpdateNotes} disabled={loading} className="rounded-pill px-4 shadow-sm">
              {loading ? <Spinner size="sm" /> : 'Save Notes'}
            </Button>
          )}
        </Modal.Footer>
      </Modal>

      <style type="text/css">
        {`
          .hover-effect {
            transition: transform 0.2s ease, box-shadow 0.2s ease;
            cursor: pointer;
          }
          .hover-effect:hover {
            transform: translateY(-3px);
            box-shadow: 0 .5rem 1rem rgba(0,0,0,.15)!important;
          }
          .remove-arrow::after {
            display: none !important;
          }
          .border-dashed {
            border-style: dashed !important;
            border-width: 2px !important;
          }
        `}
      </style>
    </Container>
  );
};

export default Tasks;
