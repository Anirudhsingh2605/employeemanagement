import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, InputGroup } from 'react-bootstrap';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { loginStart, loginSuccess, loginFailure } from '../redux/authSlice';
import api from '../services/api';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    dispatch(loginStart());
    try {
      const response = await api.post('/auth/login', { email, password });
      
      const { user } = response.data;
      
      // Verify role is Admin or Super Admin
      if (user.role !== 'Super Admin' && user.role !== 'Admin') {
        setError('Access Denied. Only Administrators can use this portal.');
        setLoading(false);
        return;
      }
      
      dispatch(loginSuccess(response.data));
      navigate('/admin/dashboard');
    } catch (err) {
      dispatch(loginFailure(err.response?.data?.message || 'Login failed'));
      setError(err.response?.data?.message || 'Login failed. Invalid credentials.');
      setLoading(false);
    }
  };

  return (
    <Container className="d-flex align-items-center justify-content-center" style={{ minHeight: '100vh', backgroundColor: '#eef2f5' }}>
      <Row className="w-100">
        <Col md={{ span: 8, offset: 2 }} lg={{ span: 6, offset: 3 }}>
          <Card className="shadow-lg border-0 rounded-lg">
            <Card.Body className="p-5">
              <div className="text-center mb-4">
                <h2 className="fw-bold text-danger">Admin Portal</h2>
                <p className="text-muted">Sign in with administrator credentials</p>
              </div>
              
              {error && <Alert variant="danger">{error}</Alert>}
              
              <Form onSubmit={handleLogin}>
                <Form.Group as={Row} className="mb-4 align-items-center">
                  <Form.Label column sm={4} className="text-sm-end text-start fw-semibold">
                    Admin Email
                  </Form.Label>
                  <Col sm={8}>
                    <Form.Control 
                      type="email" 
                      placeholder="Enter admin email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </Col>
                </Form.Group>

                <Form.Group as={Row} className="mb-4 align-items-center">
                  <Form.Label column sm={4} className="text-sm-end text-start fw-semibold">
                    Password
                  </Form.Label>
                  <Col sm={8}>
                    <InputGroup>
                      <Form.Control 
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Password" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        style={{ borderRight: 'none' }}
                      />
                      <InputGroup.Text 
                        style={{ background: 'transparent', cursor: 'pointer' }}
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                      </InputGroup.Text>
                    </InputGroup>
                  </Col>
                </Form.Group>

                <div className="d-flex justify-content-end mb-4">
                  <Button 
                    variant="link" 
                    className="p-0 text-decoration-none text-sm"
                    onClick={() => navigate('/forgot-password')}
                  >
                    Forgot Password?
                  </Button>
                </div>

                <div className="d-grid gap-2 mb-3">
                  <Button variant="danger" type="submit" size="lg" disabled={loading}>
                    {loading ? 'Authenticating...' : 'Secure Login'}
                  </Button>
                </div>
                
                <div className="text-center mt-4">
                  <Button 
                    variant="link" 
                    className="p-0 text-decoration-none text-secondary" 
                    onClick={() => navigate('/login')}
                  >
                    &larr; Back to Employee Login
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default AdminLogin;
