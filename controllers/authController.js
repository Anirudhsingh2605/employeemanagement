const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User, Role, Employee } = require('../models');
require('dotenv').config();

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Find user with their role and employee details
    const user = await User.findOne({
      where: { email },
      include: [
        { model: Role },
        { model: Employee }
      ]
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate JWT
    const token = jwt.sign(
      { 
        id: user.id, 
        email: user.email, 
        role: user.Role.name,
        employee_id: user.Employee ? user.Employee.id : null 
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.Role.name,
        employeeDetails: user.Employee
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

const register = async (req, res) => {
  const transaction = await User.sequelize.transaction();
  try {
    const { first_name, last_name, email, password } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Default role for self-registration: Employee
    const employeeRole = await Role.findOne({ where: { name: 'Employee' } });
    if (!employeeRole) {
      return res.status(500).json({ message: 'Roles not initialized' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      email,
      password_hash,
      role_id: employeeRole.id
    }, { transaction });

    await Employee.create({
      user_id: user.id,
      first_name,
      last_name
    }, { transaction });

    await transaction.commit();
    res.status(201).json({ message: 'Registration successful. You can now login.' });
  } catch (error) {
    await transaction.rollback();
    console.error(error);
    res.status(500).json({ message: 'Error registering user' });
  }
};

// Forgot Password / Reset Implementation
const crypto = require('crypto');
const nodemailer = require('nodemailer');

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({ message: 'User with this email does not exist' });
    }

    // Generate 6 digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes from now

    await user.update({ reset_otp: otp, reset_otp_expiry: otpExpiry });

    // Try to send email, fallback to console log
    try {
      let transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.ethereal.email',
        port: process.env.SMTP_PORT || 587,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      if (process.env.SMTP_USER && process.env.SMTP_PASS) {
        let info = await transporter.sendMail({
          from: '"EMS Portal" <noreply@ems.com>',
          to: email,
          subject: 'Password Reset OTP',
          text: `Your OTP for password reset is: ${otp}. It is valid for 10 minutes.`,
        });
        console.log(`Email sent to ${email} with OTP.`);
        const previewUrl = nodemailer.getTestMessageUrl(info);
        console.log(`Preview URL: ${previewUrl}`);
        
        // Return preview URL in response ONLY for ethereal testing (remove in production)
        if (process.env.SMTP_HOST === 'smtp.ethereal.email') {
          return res.status(200).json({ message: 'OTP sent successfully!', previewUrl });
        }
      } else {
        console.log(`SMTP not configured. OTP for ${email} is: ${otp}`);
      }
    } catch (err) {
      console.error('Email sending failed, logging OTP to console instead:', err);
      console.log(`OTP for ${email} is: ${otp}`);
    }

    res.status(200).json({ message: 'OTP sent successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error processing forgot password request' });
  }
};

const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ where: { email } });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.reset_otp !== otp) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    if (new Date() > user.reset_otp_expiry) {
      return res.status(400).json({ message: 'OTP has expired' });
    }

    res.status(200).json({ message: 'OTP verified successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error verifying OTP' });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const user = await User.findOne({ where: { email } });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Double check OTP in case they hit reset directly
    if (user.reset_otp !== otp || new Date() > user.reset_otp_expiry) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    const password_hash = await bcrypt.hash(newPassword, 10);
    await user.update({ 
      password_hash,
      reset_otp: null,
      reset_otp_expiry: null
    });

    res.status(200).json({ message: 'Password reset successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error resetting password' });
  }
};

module.exports = { login, register, forgotPassword, verifyOtp, resetPassword };
