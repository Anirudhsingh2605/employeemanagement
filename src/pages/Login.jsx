import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button, Alert, InputGroup } from 'react-bootstrap';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { loginStart, loginSuccess, loginFailure } from '../redux/authSlice';
import api from '../services/api';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(loginStart());
    try {
      const response = await api.post('/auth/login', { email, password });
      // Navigate based on role
      const { role } = response.data.user;
      
      if (role === 'Super Admin' || role === 'Admin') {
        dispatch(loginFailure('Administrators must use the Admin Login portal.'));
        return;
      }
      
      dispatch(loginSuccess(response.data));
      
      if (role === 'HR') {
        navigate('/hr/dashboard');
      } else {
        navigate('/employee/dashboard');
      }
    } catch (err) {
      dispatch(loginFailure(err.response?.data?.message || 'Login failed'));
    }
  };

  const [selectedRole, setSelectedRole] = useState(null);

  const handleRoleSelect = (role, defaultEmail) => {
    setSelectedRole(role);
    setEmail(defaultEmail);
    setPassword('password123'); // Preset password for demo
  };

  return (
    <Container className="d-flex align-items-center justify-content-center" style={{ minHeight: '100vh', backgroundColor: '#f4f7f6' }}>
      <Row className="w-100">
        <Col md={{ span: 8, offset: 2 }} lg={{ span: 6, offset: 3 }}>
          <Card className="shadow-lg border-0 rounded-lg">
            <Card.Body className="p-5">
              
              {!selectedRole ? (
                // Role Selection View
                <div>
                  <div className="text-center mb-5">
                    <h2 className="fw-bold text-primary mb-2">EMS Portal</h2>
                    <p className="text-muted">Select your role to sign in</p>
                  </div>
                  
                  <Row className="g-4 mb-4">
                    <Col xs={6}>
                      <Card 
                        className="h-100 text-center border-primary border-2 shadow-sm" 
                        style={{cursor: 'pointer', transition: 'transform 0.2s'}} 
                        onClick={() => handleRoleSelect('Employee', 'employee@ems.com')}
                        onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                        onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                      >
                        <Card.Body className="d-flex flex-column align-items-center justify-content-center py-4">
                           <h5 className="text-primary m-0 fw-bold">Employee</h5>
                        </Card.Body>
                      </Card>
                    </Col>
                    <Col xs={6}>
                      <Card 
                        className="h-100 text-center border-info border-2 shadow-sm" 
                        style={{cursor: 'pointer', transition: 'transform 0.2s'}} 
                        onClick={() => handleRoleSelect('HR Admin', 'hradmin@ems.com')}
                        onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                        onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                      >
                        <Card.Body className="d-flex flex-column align-items-center justify-content-center py-4">
                           <h5 className="text-info m-0 fw-bold">HR Admin</h5>
                        </Card.Body>
                      </Card>
                    </Col>
                    <Col xs={6}>
                      <Card 
                        className="h-100 text-center border-success border-2 shadow-sm" 
                        style={{cursor: 'pointer', transition: 'transform 0.2s'}} 
                        onClick={() => handleRoleSelect('Finance', 'finance@ems.com')}
                        onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                        onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                      >
                        <Card.Body className="d-flex flex-column align-items-center justify-content-center py-4">
                           <h5 className="text-success m-0 fw-bold">Finance</h5>
                        </Card.Body>
                      </Card>
                    </Col>
                    <Col xs={6}>
                      <Card 
                        className="h-100 text-center border-warning border-2 shadow-sm" 
                        style={{cursor: 'pointer', transition: 'transform 0.2s'}} 
                        onClick={() => handleRoleSelect('Recruiter', 'recruiter@ems.com')}
                        onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                        onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                      >
                        <Card.Body className="d-flex flex-column align-items-center justify-content-center py-4">
                           <h5 className="text-warning m-0 fw-bold">Recruiter</h5>
                        </Card.Body>
                      </Card>
                    </Col>
                  </Row>

                  <div className="text-center mt-4 pt-3 border-top">
                    <span className="text-muted">Are you an administrator? </span>
                    <Button 
                      variant="link" 
                      className="p-0 text-decoration-none fw-bold" 
                      onClick={() => navigate('/admin-login')}
                    >
                      Admin Login
                    </Button>
                  </div>
                </div>
              ) : (
                // Login Form View
                <div>
                  <div className="text-center mb-4">
                    <h3 className="fw-bold text-primary">{selectedRole} Login</h3>
                    <p className="text-muted">Sign in to your account</p>
                  </div>
                  {error && <Alert variant="danger">{error}</Alert>}
                  <Form onSubmit={handleSubmit}>
                    <Form.Group as={Row} className="mb-4 align-items-center">
                      <Form.Label column sm={4} className="text-sm-end text-start fw-semibold">
                        Email address
                      </Form.Label>
                      <Col sm={8}>
                        <Form.Control 
                          type="email" 
                          placeholder="Enter email" 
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

                    <div className="d-flex justify-content-between mb-4 align-items-center">
                      <Button 
                        variant="link" 
                        className="p-0 text-decoration-none text-sm text-secondary"
                        onClick={() => setSelectedRole(null)}
                      >
                        &larr; Back to Options
                      </Button>
                      <Button 
                        variant="link" 
                        className="p-0 text-decoration-none text-sm"
                        onClick={() => navigate('/forgot-password')}
                      >
                        Forgot Password?
                      </Button>
                    </div>

                    <div className="d-grid gap-2 mb-3">
                      <Button variant="primary" type="submit" size="lg" disabled={loading}>
                        {loading ? 'Logging in...' : 'Login'}
                      </Button>
                    </div>
                  </Form>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Login;
