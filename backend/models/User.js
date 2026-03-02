const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const userSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required: [true, 'Full name is required'],
            trim: true,
            minlength: [2, 'Name must be at least 2 characters'],
        },

        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
        },

        password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: [6, 'Password must be at least 6 characters'],
            select: false, // never returned in queries by default
        },

        // OTP fields for forgot-password flow
        otp: {
            type: String,
            default: null,
        },

        otpExpiry: {
            type: Date,
            default: null,
        },

        otpVerified: {
            type: Boolean,
            default: false,
        },

        // Optional: track login count / last login
        lastLogin: {
            type: Date,
            default: null,
        },

        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true, // adds createdAt, updatedAt
    }
)

// ── Pre-save hook: hash password before saving ──────────────────────────────
userSchema.pre('save', async function (next) {
    // Only hash if password was actually modified
    if (!this.isModified('password')) return next()

    const salt = await bcrypt.genSalt(10)
    this.password = await bcrypt.hash(this.password, salt)
    next()
})

// ── Instance method: compare plain password to hashed ──────────────────────
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password)
}

// ── Instance method: check if OTP is still valid ───────────────────────────
userSchema.methods.isOtpValid = function (enteredOtp) {
    if (!this.otp || !this.otpExpiry) return false
    if (new Date() > this.otpExpiry) return false   // expired
    return this.otp === enteredOtp
}

const User = mongoose.model('User', userSchema)
module.exports = User
