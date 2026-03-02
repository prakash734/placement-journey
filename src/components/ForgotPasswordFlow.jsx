import { useState, useRef, useEffect } from 'react'

function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString()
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

// Step 1: Email input
function EmailStep({ onNext }) {
    const [email, setEmail] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    async function handle(e) {
        e.preventDefault()
        if (!email) { setError('Email is required'); return }
        if (!validateEmail(email)) { setError('Enter a valid email address'); return }
        setError('')
        setLoading(true)
        const otp = generateOTP()
        await new Promise(r => setTimeout(r, 1500))
        setLoading(false)
        // In real app, OTP would be sent to email
        onNext({ email, otp })
    }

    return (
        <div className="form-transition">
            <div className="auth-form-header">
                <div className="auth-form-header__icon">🔑</div>
                <h2>Forgot Password?</h2>
                <p>Enter your email to receive a 6-digit OTP</p>
            </div>

            <form onSubmit={handle} noValidate>
                <div className="form-group">
                    <label className="form-label" htmlFor="forgot-email">Email Address</label>
                    <div className="input-wrapper">
                        <span className="input-icon">✉️</span>
                        <input
                            id="forgot-email"
                            type="email"
                            className={`form-input${error ? ' error' : ''}`}
                            placeholder="you@example.com"
                            value={email}
                            onChange={e => { setEmail(e.target.value); setError('') }}
                            autoComplete="email"
                        />
                    </div>
                    {error && <div className="field-error">⚠ {error}</div>}
                </div>

                <button type="submit" className="btn-primary" disabled={loading} id="send-otp-btn">
                    {loading ? <><span className="spinner" /> Sending OTP…</> : 'Send OTP 📨'}
                </button>
            </form>
        </div>
    )
}

// Step 2: OTP verification
function OTPStep({ email, generatedOTP, onNext, onBack }) {
    const [digits, setDigits] = useState(['', '', '', '', '', ''])
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [resendTimer, setResendTimer] = useState(30)
    const [currentOTP, setCurrentOTP] = useState(generatedOTP)
    const inputRefs = useRef([])

    useEffect(() => {
        inputRefs.current[0]?.focus()
    }, [])

    useEffect(() => {
        if (resendTimer <= 0) return
        const t = setTimeout(() => setResendTimer(s => s - 1), 1000)
        return () => clearTimeout(t)
    }, [resendTimer])

    function handleDigit(idx, val) {
        const v = val.replace(/\D/g, '').slice(-1)
        const next = [...digits]
        next[idx] = v
        setDigits(next)
        setError('')
        if (v && idx < 5) inputRefs.current[idx + 1]?.focus()
    }

    function handleKeyDown(idx, e) {
        if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
            inputRefs.current[idx - 1]?.focus()
        }
    }

    function handlePaste(e) {
        const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
        if (text.length) {
            const next = text.padEnd(6, '').split('').slice(0, 6)
            setDigits(next)
            inputRefs.current[Math.min(text.length, 5)]?.focus()
        }
        e.preventDefault()
    }

    async function handleVerify(e) {
        e.preventDefault()
        const entered = digits.join('')
        if (entered.length < 6) { setError('Enter all 6 digits'); return }
        if (entered !== currentOTP) { setError('Invalid OTP. Please try again.'); return }
        setError('')
        setLoading(true)
        await new Promise(r => setTimeout(r, 1000))
        setLoading(false)
        onNext()
    }

    async function handleResend() {
        const otp = generateOTP()
        setCurrentOTP(otp)
        setDigits(['', '', '', '', '', ''])
        setResendTimer(30)
        setError('')
        inputRefs.current[0]?.focus()
        // Show hint (in production this goes to email)
        alert(`[Demo] Your new OTP is: ${otp}`)
    }

    return (
        <div className="form-transition">
            <div className="auth-form-header">
                <div className="auth-form-header__icon">📲</div>
                <h2>Enter OTP</h2>
                <p>
                    We&apos;ve sent a code to<br />
                    <strong style={{ color: 'var(--purple-mid)' }}>{email}</strong>
                </p>
            </div>

            {/* Demo hint */}
            <div className="alert success" style={{ marginBottom: '1.25rem', fontSize: '0.78rem' }}>
                🔐 <strong>Demo OTP:</strong> {currentOTP}
            </div>

            {error && <div className="alert error">⚠️ {error}</div>}

            <form onSubmit={handleVerify} noValidate>
                <div className="otp-row">
                    {digits.map((d, i) => (
                        <input
                            key={i}
                            ref={el => (inputRefs.current[i] = el)}
                            id={`otp-digit-${i}`}
                            type="text"
                            inputMode="numeric"
                            maxLength={1}
                            className={`otp-input${d ? ' filled' : ''}`}
                            value={d}
                            onChange={e => handleDigit(i, e.target.value)}
                            onKeyDown={e => handleKeyDown(i, e)}
                            onPaste={i === 0 ? handlePaste : undefined}
                        />
                    ))}
                </div>

                <div style={{ textAlign: 'center', marginBottom: '1.25rem', fontSize: '0.8rem', color: 'var(--gray-500)' }}>
                    {resendTimer > 0
                        ? <>Resend OTP in <strong style={{ color: 'var(--purple-mid)' }}>{resendTimer}s</strong></>
                        : <button type="button" className="forgot-link" onClick={handleResend}>Resend OTP</button>}
                </div>

                <button type="submit" className="btn-primary" disabled={loading} id="verify-otp-btn">
                    {loading ? <><span className="spinner" /> Verifying…</> : 'Verify OTP ✓'}
                </button>
            </form>

            <button className="btn-back" onClick={onBack} style={{ margin: '1rem auto 0', display: 'flex' }}>
                ← Back
            </button>
        </div>
    )
}

// Step 3: New password
function NewPasswordStep({ onSuccess }) {
    const [form, setForm] = useState({ password: '', confirm: '' })
    const [errors, setErrors] = useState({})
    const [showPw, setShowPw] = useState(false)
    const [showConfirm, setShowConfirm] = useState(false)
    const [loading, setLoading] = useState(false)

    function validate() {
        const e = {}
        if (!form.password) e.password = 'Password is required'
        else if (form.password.length < 6) e.password = 'Minimum 6 characters'
        if (!form.confirm) e.confirm = 'Please confirm password'
        else if (form.confirm !== form.password) e.confirm = 'Passwords do not match'
        return e
    }

    async function handle(e) {
        e.preventDefault()
        const errs = validate()
        if (Object.keys(errs).length) { setErrors(errs); return }
        setErrors({})
        setLoading(true)
        await new Promise(r => setTimeout(r, 1500))
        setLoading(false)
        onSuccess()
    }

    function handleChange(field, val) {
        setForm(f => ({ ...f, [field]: val }))
        if (errors[field]) setErrors(e => ({ ...e, [field]: '' }))
    }

    return (
        <div className="form-transition">
            <div className="auth-form-header">
                <div className="auth-form-header__icon">🛡️</div>
                <h2>New Password</h2>
                <p>Set a strong new password</p>
            </div>

            <form onSubmit={handle} noValidate>
                <div className="form-group">
                    <label className="form-label" htmlFor="new-password">New Password</label>
                    <div className="input-wrapper">
                        <span className="input-icon">🔒</span>
                        <input
                            id="new-password"
                            type={showPw ? 'text' : 'password'}
                            className={`form-input has-right${errors.password ? ' error' : ''}`}
                            placeholder="Min 6 characters"
                            value={form.password}
                            onChange={e => handleChange('password', e.target.value)}
                        />
                        <button type="button" className="input-right-btn" onClick={() => setShowPw(s => !s)} aria-label="Toggle password">
                            <EyeIcon open={showPw} />
                        </button>
                    </div>
                    {errors.password && <div className="field-error">⚠ {errors.password}</div>}
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="confirm-new-password">Confirm Password</label>
                    <div className="input-wrapper">
                        <span className="input-icon">🔑</span>
                        <input
                            id="confirm-new-password"
                            type={showConfirm ? 'text' : 'password'}
                            className={`form-input has-right${errors.confirm ? ' error' : ''}`}
                            placeholder="Repeat password"
                            value={form.confirm}
                            onChange={e => handleChange('confirm', e.target.value)}
                        />
                        <button type="button" className="input-right-btn" onClick={() => setShowConfirm(s => !s)} aria-label="Toggle confirm password">
                            <EyeIcon open={showConfirm} />
                        </button>
                    </div>
                    {errors.confirm && <div className="field-error">⚠ {errors.confirm}</div>}
                </div>

                <button type="submit" className="btn-primary" disabled={loading} id="reset-password-btn">
                    {loading ? <><span className="spinner" /> Resetting…</> : 'Reset Password 🔐'}
                </button>
            </form>
        </div>
    )
}

// Step 4: Success
function SuccessStep({ onLogin }) {
    return (
        <div className="form-transition">
            <div className="success-state">
                <div className="success-state__icon">✅</div>
                <h3>Password Reset!</h3>
                <p style={{ marginBottom: '1.5rem' }}>
                    Your password has been updated successfully.<br />
                    You can now sign in with your new password.
                </p>
                <button className="btn-primary" onClick={onLogin} id="goto-login-after-reset-btn">
                    Back to Login →
                </button>
            </div>
        </div>
    )
}

// Steps enum
const STEPS = { EMAIL: 0, OTP: 1, NEW_PW: 2, SUCCESS: 3 }

export default function ForgotPasswordFlow({ onBack }) {
    const [step, setStep] = useState(STEPS.EMAIL)
    const [otpData, setOtpData] = useState(null)

    const stepDots = [STEPS.EMAIL, STEPS.OTP, STEPS.NEW_PW, STEPS.SUCCESS]

    return (
        <div className="form-transition">
            <button className="btn-back" onClick={step === STEPS.EMAIL ? onBack : () => setStep(s => s - 1)}>
                ← {step === STEPS.EMAIL ? 'Back to Login' : 'Back'}
            </button>

            {step !== STEPS.SUCCESS && (
                <div className="step-indicator">
                    {stepDots.slice(0, 3).map((s, i) => (
                        <div
                            key={i}
                            className={`step-dot${step === i ? ' active' : step > i ? ' done' : ''}`}
                        />
                    ))}
                </div>
            )}

            {step === STEPS.EMAIL && (
                <EmailStep onNext={data => { setOtpData(data); setStep(STEPS.OTP) }} />
            )}
            {step === STEPS.OTP && (
                <OTPStep
                    email={otpData.email}
                    generatedOTP={otpData.otp}
                    onNext={() => setStep(STEPS.NEW_PW)}
                    onBack={() => setStep(STEPS.EMAIL)}
                />
            )}
            {step === STEPS.NEW_PW && (
                <NewPasswordStep onSuccess={() => setStep(STEPS.SUCCESS)} />
            )}
            {step === STEPS.SUCCESS && (
                <SuccessStep onLogin={onBack} />
            )}
        </div>
    )
}
