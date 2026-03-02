const User = require('../models/User')
const jwt = require('jsonwebtoken')
const crypto = require('crypto')
const { sendOTP } = require('../utils/sendOTP')

// ─────────────────────────────────────────────────────────────────────────────
//  HELPERS
// ─────────────────────────────────────────────────────────────────────────────

/** Generate a signed JWT for a given user ID */
const generateToken = (id) =>
    jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' })

/** Send the JWT as an httpOnly cookie + also return it in JSON */
const sendTokenResponse = (user, statusCode, res) => {
    const token = generateToken(user._id)

    const cookieOptions = {
        expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
    }

    res
        .status(statusCode)
        .cookie('token', token, cookieOptions)
        .json({
            success: true,
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                createdAt: user.createdAt,
            },
        })
}

/** Generate a cryptographically random 6-digit OTP */
const generateOTP = () =>
    crypto.randomInt(100000, 999999).toString()


// ─────────────────────────────────────────────────────────────────────────────
//  1. REGISTER
//  POST /api/auth/register
// ─────────────────────────────────────────────────────────────────────────────
const register = async (req, res) => {
    try {
        const { fullName, email, password } = req.body

        // ── Input validation ──
        if (!fullName || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide full name, email and password',
            })
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters',
            })
        }

        // ── Check duplicate email ──
        const existingUser = await User.findOne({ email: email.toLowerCase().trim() })
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'An account with this email already exists',
            })
        }

        // ── Create user (password hashed by pre-save hook) ──
        const user = await User.create({
            fullName: fullName.trim(),
            email: email.toLowerCase().trim(),
            password,
        })

        sendTokenResponse(user, 201, res)
    } catch (error) {
        console.error('Register Error:', error)

        // Mongoose validation error
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map((e) => e.message)
            return res.status(400).json({ success: false, message: messages[0] })
        }

        res.status(500).json({ success: false, message: 'Server error during registration' })
    }
}

// ─────────────────────────────────────────────────────────────────────────────
//  2. LOGIN
//  POST /api/auth/login
// ─────────────────────────────────────────────────────────────────────────────
const login = async (req, res) => {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email and password',
            })
        }

        // ── Find user and explicitly select password field ──
        const user = await User.findOne({
            email: email.toLowerCase().trim(),
        }).select('+password')

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password',
            })
        }

        if (!user.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Your account has been deactivated. Please contact support.',
            })
        }

        // ── Compare password ──
        const isMatch = await user.matchPassword(password)
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password',
            })
        }

        // ── Update last login ──
        user.lastLogin = new Date()
        await user.save({ validateBeforeSave: false })

        sendTokenResponse(user, 200, res)
    } catch (error) {
        console.error('Login Error:', error)
        res.status(500).json({ success: false, message: 'Server error during login' })
    }
}

// ─────────────────────────────────────────────────────────────────────────────
//  3. FORGOT PASSWORD — Send OTP
//  POST /api/auth/forgot-password
// ─────────────────────────────────────────────────────────────────────────────
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body

        if (!email) {
            return res.status(400).json({ success: false, message: 'Email is required' })
        }

        const user = await User.findOne({ email: email.toLowerCase().trim() })

        // Security: always return 200 to avoid email enumeration
        if (!user) {
            return res.status(200).json({
                success: true,
                message: 'If that email exists, an OTP has been sent.',
            })
        }

        // ── Generate OTP + expiry (5 minutes) ──
        const otp = generateOTP()
        const otpExpiry = new Date(Date.now() + 5 * 60 * 1000)

        user.otp = otp
        user.otpExpiry = otpExpiry
        user.otpVerified = false
        await user.save({ validateBeforeSave: false })

        // ── Send OTP email via utility ──
        await sendOTP(user.email, otp, user.fullName)

        res.status(200).json({
            success: true,
            message: 'OTP sent to your registered email address',
        })
    } catch (error) {
        console.error('Forgot Password Error:', error)
        res.status(500).json({ success: false, message: 'Failed to send OTP. Please try again.' })
    }
}

// ─────────────────────────────────────────────────────────────────────────────
//  4. VERIFY OTP
//  POST /api/auth/verify-otp
// ─────────────────────────────────────────────────────────────────────────────
const verifyOTP = async (req, res) => {
    try {
        const { email, otp } = req.body

        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: 'Email and OTP are required',
            })
        }

        const user = await User.findOne({ email: email.toLowerCase().trim() })

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' })
        }

        if (!user.otp || !user.otpExpiry) {
            return res.status(400).json({
                success: false,
                message: 'No OTP requested. Please request a new OTP.',
            })
        }

        if (new Date() > user.otpExpiry) {
            // Clear expired OTP
            user.otp = null
            user.otpExpiry = null
            await user.save({ validateBeforeSave: false })
            return res.status(400).json({
                success: false,
                message: 'OTP has expired. Please request a new one.',
            })
        }

        if (user.otp !== otp.trim()) {
            return res.status(400).json({ success: false, message: 'Invalid OTP' })
        }

        // ── Mark OTP as verified (does not clear yet — reset password step will) ──
        user.otpVerified = true
        await user.save({ validateBeforeSave: false })

        res.status(200).json({
            success: true,
            message: 'OTP verified successfully. You may now reset your password.',
        })
    } catch (error) {
        console.error('Verify OTP Error:', error)
        res.status(500).json({ success: false, message: 'Server error during OTP verification' })
    }
}

// ─────────────────────────────────────────────────────────────────────────────
//  5. RESET PASSWORD
//  POST /api/auth/reset-password
// ─────────────────────────────────────────────────────────────────────────────
const resetPassword = async (req, res) => {
    try {
        const { email, password, confirmPassword } = req.body

        if (!email || !password || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'Email, new password and confirm password are required',
            })
        }

        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'Passwords do not match',
            })
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters',
            })
        }

        const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password')

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' })
        }

        if (!user.otpVerified) {
            return res.status(403).json({
                success: false,
                message: 'OTP not verified. Please verify your OTP first.',
            })
        }

        // ── Update password (pre-save hook will hash it) ──
        user.password = password
        user.otp = null
        user.otpExpiry = null
        user.otpVerified = false
        await user.save()

        res.status(200).json({
            success: true,
            message: 'Password reset successfully. You can now log in.',
        })
    } catch (error) {
        console.error('Reset Password Error:', error)
        res.status(500).json({ success: false, message: 'Server error during password reset' })
    }
}

// ─────────────────────────────────────────────────────────────────────────────
//  6. LOGOUT
//  POST /api/auth/logout
// ─────────────────────────────────────────────────────────────────────────────
const logout = async (req, res) => {
    res
        .status(200)
        .cookie('token', '', { httpOnly: true, expires: new Date(0) })
        .json({ success: true, message: 'Logged out successfully' })
}

// ─────────────────────────────────────────────────────────────────────────────
//  7. GET PROFILE (protected)
//  GET /api/auth/profile
// ─────────────────────────────────────────────────────────────────────────────
const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)

        res.status(200).json({
            success: true,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                lastLogin: user.lastLogin,
                createdAt: user.createdAt,
            },
        })
    } catch (error) {
        console.error('Get Profile Error:', error)
        res.status(500).json({ success: false, message: 'Server error' })
    }
}

module.exports = {
    register,
    login,
    forgotPassword,
    verifyOTP,
    resetPassword,
    logout,
    getProfile,
}
