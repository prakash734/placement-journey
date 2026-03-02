// ─────────────────────────────────────────────────────────────────────────────
//  API Client — centralised fetch wrapper for Placement Journey backend
// ─────────────────────────────────────────────────────────────────────────────

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

/**
 * Core fetch wrapper — always sends/receives JSON, includes cookies.
 * Throws an Error with the server's message on non-2xx responses.
 */
async function request(endpoint, options = {}) {
    const res = await fetch(`${BASE_URL}${endpoint}`, {
        headers: { 'Content-Type': 'application/json', ...options.headers },
        credentials: 'include',   // send httpOnly cookies automatically
        ...options,
        body: options.body ? JSON.stringify(options.body) : undefined,
    })

    const data = await res.json()

    if (!res.ok) {
        throw new Error(data.message || 'Something went wrong. Please try again.')
    }

    return data
}

// ── Auth endpoints ────────────────────────────────────────────────────────────

export const authAPI = {
    /** POST /auth/register */
    register: (fullName, email, password) =>
        request('/auth/register', {
            method: 'POST',
            body: { fullName, email, password },
        }),

    /** POST /auth/login */
    login: (email, password) =>
        request('/auth/login', {
            method: 'POST',
            body: { email, password },
        }),

    /** POST /auth/logout */
    logout: () =>
        request('/auth/logout', { method: 'POST' }),

    /** POST /auth/forgot-password — triggers OTP email */
    forgotPassword: (email) =>
        request('/auth/forgot-password', {
            method: 'POST',
            body: { email },
        }),

    /** POST /auth/verify-otp */
    verifyOTP: (email, otp) =>
        request('/auth/verify-otp', {
            method: 'POST',
            body: { email, otp },
        }),

    /** POST /auth/reset-password */
    resetPassword: (email, password, confirmPassword) =>
        request('/auth/reset-password', {
            method: 'POST',
            body: { email, password, confirmPassword },
        }),

    /** GET /auth/profile — requires valid JWT cookie */
    getProfile: () =>
        request('/auth/profile', { method: 'GET' }),
}
