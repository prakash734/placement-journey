const jwt = require('jsonwebtoken')
const User = require('../models/User')

// ── Protect middleware: validates Bearer JWT ────────────────────────────────
const protect = async (req, res, next) => {
    let token

    // Support both Authorization header and httpOnly cookie
    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer ')
    ) {
        token = req.headers.authorization.split(' ')[1]
    } else if (req.cookies && req.cookies.token) {
        token = req.cookies.token
    }

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized — no token provided',
        })
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        // Attach user to request (excluding password)
        req.user = await User.findById(decoded.id).select('-password')

        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'User belonging to this token no longer exists',
            })
        }

        if (!req.user.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Your account has been deactivated',
            })
        }

        next()
    } catch (error) {
        const message =
            error.name === 'TokenExpiredError'
                ? 'Token has expired — please log in again'
                : 'Invalid token — please log in again'

        return res.status(401).json({ success: false, message })
    }
}

module.exports = { protect }
