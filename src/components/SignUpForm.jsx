import { useState } from 'react'

function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function getPasswordStrength(pw) {
    if (!pw) return { score: 0, label: '', color: '' }
    let score = 0
    if (pw.length >= 8) score++
    if (/[A-Z]/.test(pw)) score++
    if (/[0-9]/.test(pw)) score++
    if (/[^A-Za-z0-9]/.test(pw)) score++
    const map = [
        { label: '', color: '', pct: 0 },
        { label: 'Weak', color: '#ef4444', pct: 25 },
        { label: 'Fair', color: '#f97316', pct: 50 },
        { label: 'Good', color: '#eab308', pct: 75 },
        { label: 'Strong', color: '#10b981', pct: 100 },
    ]
    return map[score]
}

function EyeIcon({ open }) {
    return open ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
            <line x1="1" y1="1" x2="23" y2="23" />
        </svg>
    ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
        </svg>
    )
}

export default function SignUpForm({ onSwitch }) {
    const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
    const [errors, setErrors] = useState({})
    const [showPw, setShowPw] = useState(false)
    const [showConfirm, setShowConfirm] = useState(false)
    const [loading, setLoading] = useState(false)
    const [alert, setAlert] = useState(null)

    const strength = getPasswordStrength(form.password)

    function validate() {
        const e = {}
        if (!form.name.trim()) e.name = 'Full name is required'
        else if (form.name.trim().length < 2) e.name = 'Name too short'
        if (!form.email) e.email = 'Email is required'
        else if (!validateEmail(form.email)) e.email = 'Enter a valid email'
        if (!form.password) e.password = 'Password is required'
        else if (form.password.length < 6) e.password = 'Minimum 6 characters'
        if (!form.confirm) e.confirm = 'Please confirm your password'
        else if (form.confirm !== form.password) e.confirm = 'Passwords do not match'
        return e
    }

    async function handleSubmit(e) {
        e.preventDefault()
        setAlert(null)
        const errs = validate()
        if (Object.keys(errs).length) { setErrors(errs); return }
        setErrors({})
        setLoading(true)
        await new Promise(r => setTimeout(r, 1800))
        setLoading(false)
        setAlert({ type: 'success', msg: `🎉 Account created! Welcome, ${form.name.split(' ')[0]}! Your journey starts now.` })
    }

    function handleChange(field, val) {
        setForm(f => ({ ...f, [field]: val }))
        if (errors[field]) setErrors(e => ({ ...e, [field]: '' }))
    }

    return (
        <div className="form-transition">
            <div className="auth-form-header">
                <div className="auth-form-header__icon">🎮</div>
                <h2>Create Account</h2>
                <p>Join 40,000+ students on their journey</p>
            </div>

            {alert && (
                <div className={`alert ${alert.type}`}>
                    {alert.type === 'error' ? '⚠️' : '✅'} {alert.msg}
                </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
                {/* Full Name */}
                <div className="form-group">
                    <label className="form-label" htmlFor="signup-name">Full Name</label>
                    <div className="input-wrapper">
                        <span className="input-icon">👤</span>
                        <input
                            id="signup-name"
                            type="text"
                            className={`form-input${errors.name ? ' error' : ''}`}
                            placeholder="John Doe"
                            value={form.name}
                            onChange={e => handleChange('name', e.target.value)}
                            autoComplete="name"
                        />
                    </div>
                    {errors.name && <div className="field-error">⚠ {errors.name}</div>}
                </div>

                {/* Email */}
                <div className="form-group">
                    <label className="form-label" htmlFor="signup-email">Email Address</label>
                    <div className="input-wrapper">
                        <span className="input-icon">✉️</span>
                        <input
                            id="signup-email"
                            type="email"
                            className={`form-input${errors.email ? ' error' : ''}`}
                            placeholder="you@example.com"
                            value={form.email}
                            onChange={e => handleChange('email', e.target.value)}
                            autoComplete="email"
                        />
                    </div>
                    {errors.email && <div className="field-error">⚠ {errors.email}</div>}
                </div>

                {/* Password */}
                <div className="form-group">
                    <label className="form-label" htmlFor="signup-password">Password</label>
                    <div className="input-wrapper">
                        <span className="input-icon">🔒</span>
                        <input
                            id="signup-password"
                            type={showPw ? 'text' : 'password'}
                            className={`form-input has-right${errors.password ? ' error' : ''}`}
                            placeholder="Min 6 characters"
                            value={form.password}
                            onChange={e => handleChange('password', e.target.value)}
                            autoComplete="new-password"
                        />
                        <button type="button" className="input-right-btn" onClick={() => setShowPw(s => !s)} aria-label="Toggle password">
                            <EyeIcon open={showPw} />
                        </button>
                    </div>
                    {form.password && (
                        <div className="strength-meter">
                            <div className="strength-bar-track">
                                <div
                                    className="strength-bar-fill"
                                    style={{ width: `${strength.pct}%`, background: strength.color }}
                                />
                            </div>
                            <span className="strength-label" style={{ color: strength.color }}>{strength.label}</span>
                        </div>
                    )}
                    {errors.password && <div className="field-error">⚠ {errors.password}</div>}
                </div>

                {/* Confirm Password */}
                <div className="form-group">
                    <label className="form-label" htmlFor="signup-confirm">Confirm Password</label>
                    <div className="input-wrapper">
                        <span className="input-icon">🔑</span>
                        <input
                            id="signup-confirm"
                            type={showConfirm ? 'text' : 'password'}
                            className={`form-input has-right${errors.confirm ? ' error' : ''}`}
                            placeholder="Repeat your password"
                            value={form.confirm}
                            onChange={e => handleChange('confirm', e.target.value)}
                            autoComplete="new-password"
                        />
                        <button type="button" className="input-right-btn" onClick={() => setShowConfirm(s => !s)} aria-label="Toggle confirm password">
                            <EyeIcon open={showConfirm} />
                        </button>
                    </div>
                    {errors.confirm && <div className="field-error">⚠ {errors.confirm}</div>}
                </div>

                <button type="submit" className="btn-primary" disabled={loading} id="signup-submit-btn">
                    {loading ? <><span className="spinner" /> Creating Account…</> : 'Create Account 🚀'}
                </button>
            </form>

            <div className="auth-switch" style={{ marginTop: '1.25rem' }}>
                Already have an account?{' '}
                <button type="button" onClick={onSwitch} id="goto-login-btn">Sign In</button>
            </div>
        </div>
    )
}
