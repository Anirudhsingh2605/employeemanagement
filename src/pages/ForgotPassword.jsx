import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const ForgotPassword = () => {
  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: New Password
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  
  const navigate = useNavigate();

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setSuccess(res.data.message || 'OTP sent successfully.');
      if (res.data.previewUrl) {
        setPreviewUrl(res.data.previewUrl);
      }
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await api.post('/auth/verify-otp', { email, otp });
      setSuccess(res.data.message || 'OTP verified successfully.');
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await api.post('/auth/reset-password', { email, otp, newPassword });
      setSuccess(res.data.message || 'Password reset successfully.');
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="d-flex align-items-center justify-content-center" style={{ minHeight: '100vh', backgroundColor: '#f4f7f6' }}>
      <Row className="w-100">
        <Col md={{ span: 8, offset: 2 }} lg={{ span: 6, offset: 3 }}>
          <Card className="shadow-lg border-0 rounded-lg">
            <Card.Body className="p-5">
              <div className="text-center mb-4">
                <h3 className="fw-bold text-primary">Reset Password</h3>
                <p className="text-muted">
                  {step === 1 && "Enter your email to receive an OTP"}
                  {step === 2 && "Enter the 6-digit OTP sent to your email"}
                  {step === 3 && "Create a new strong password"}
                </p>
              </div>
              
              {error && <Alert variant="danger">{error}</Alert>}
              {success && (
                <Alert variant="success">
                  {success}
                  {previewUrl && (
                    <div className="mt-2 fw-bold">
                      <a href={previewUrl} target="_blank" rel="noreferrer" className="text-success text-decoration-underline">
                        Click here to view the email (Test Mode)
                      </a>
                    </div>
                  )}
                </Alert>
              )}
              
              {/* STEP 1: REQUEST OTP */}
              {step === 1 && (
                <Form onSubmit={handleRequestOtp}>
                  <Form.Group className="mb-4">
                    <Form.Label className="fw-semibold">Email address</Form.Label>
                    <Form.Control 
                      type="email" 
                      placeholder="Enter registered email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </Form.Group>
                  <div className="d-grid gap-2 mb-3">
                    <Button variant="primary" type="submit" size="lg" disabled={loading}>
                      {loading ? 'Sending...' : 'Send OTP'}
                    </Button>
                  </div>
                </Form>
              )}

              {/* STEP 2: VERIFY OTP */}
              {step === 2 && (
                <Form onSubmit={handleVerifyOtp}>
                  <Form.Group className="mb-4">
                    <Form.Label className="fw-semibold">6-Digit OTP</Form.Label>
                    <Form.Control 
                      type="text" 
                      placeholder="Enter OTP" 
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      required
                      maxLength={6}
                    />
                  </Form.Group>
                  <div className="d-grid gap-2 mb-3">
                    <Button variant="primary" type="submit" size="lg" disabled={loading}>
                      {loading ? 'Verifying...' : 'Verify OTP'}
                    </Button>
                  </div>
                </Form>
              )}

              {/* STEP 3: RESET PASSWORD */}
              {step === 3 && (
                <Form onSubmit={handleResetPassword}>
                  <Form.Group className="mb-4">
                    <Form.Label className="fw-semibold">New Password</Form.Label>
                    <Form.Control 
                      type="password" 
                      placeholder="Enter new password" 
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      minLength={6}
                    />
                  </Form.Group>
                  <div className="d-grid gap-2 mb-3">
                    <Button variant="success" type="submit" size="lg" disabled={loading}>
                      {loading ? 'Resetting...' : 'Change Password'}
                    </Button>
                  </div>
                </Form>
              )}

              <div className="text-center mt-3">
                <Button 
                  variant="link" 
                  className="p-0 text-decoration-none text-muted" 
                  onClick={() => navigate('/login')}
                >
                  &larr; Back to Login
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default ForgotPassword;
