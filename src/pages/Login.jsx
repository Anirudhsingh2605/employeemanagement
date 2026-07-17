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

  return (
    <Container className="d-flex align-items-center justify-content-center" style={{ minHeight: '100vh', backgroundColor: '#f4f7f6' }}>
      <Row className="w-100">
        <Col md={{ span: 8, offset: 2 }} lg={{ span: 6, offset: 3 }}>
          <Card className="shadow-lg border-0 rounded-lg">
            <Card.Body className="p-5">
              <div className="text-center mb-4">
                <h3 className="fw-bold text-primary">EMS Login</h3>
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
                  <Button variant="primary" type="submit" size="lg" disabled={loading}>
                    {loading ? 'Logging in...' : 'Login'}
                  </Button>
                </div>
                <div className="text-center mt-3">
                  <span className="text-muted">Are you an administrator? </span>
                  <Button 
                    variant="link" 
                    className="p-0 text-decoration-none" 
                    onClick={() => navigate('/admin-login')}
                  >
                    Admin Login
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

export default Login;
