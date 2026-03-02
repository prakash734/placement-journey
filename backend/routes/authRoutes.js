const express = require('express')
const router = express.Router()

const {
    register,
    login,
    forgotPassword,
    verifyOTP,
    resetPassword,
    logout,
    getProfile,
} = require('../controllers/authController')

const { protect } = require('../middleware/authMiddleware')

// ── Public routes ──────────────────────────────────────────────────────────
router.post('/register', register)
router.post('/login', login)
router.post('/logout', logout)
router.post('/forgot-password', forgotPassword)
router.post('/verify-otp', verifyOTP)
router.post('/reset-password', resetPassword)

// ── Protected routes (require valid JWT) ──────────────────────────────────
router.get('/profile', protect, getProfile)

module.exports = router
