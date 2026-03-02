import { useEffect, useRef, useState } from 'react'
import './GoogleAuthModal.css'

const DEMO_ACCOUNTS = [
    {
        id: 1,
        name: 'Srikumar R',
        email: 'srikumar.r@gmail.com',
        avatar: 'SR',
        color: '#4285F4',
    },
    {
        id: 2,
        name: 'Sriku Dev',
        email: 'sriku.dev@gmail.com',
        avatar: 'SD',
        color: '#0F9D58',
    },
]

function GoogleLogo() {
    return (
        <svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
        </svg>
    )
}

function ShieldIcon() {
    return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
    )
}

export default function GoogleAuthModal({ onClose, onSuccess }) {
    const [phase, setPhase] = useState('pick') // pick | signing | success
    const [selected, setSelected] = useState(null)
    const overlayRef = useRef(null)

    // Close on overlay click
    function handleOverlayClick(e) {
        if (e.target === overlayRef.current) onClose()
    }

    // Close on Escape
    useEffect(() => {
        function onKey(e) { if (e.key === 'Escape') onClose() }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [onClose])

    async function handlePick(account) {
        setSelected(account)
        setPhase('signing')
        await new Promise(r => setTimeout(r, 1800))
        setPhase('success')
        await new Promise(r => setTimeout(r, 1400))
        onSuccess(account)
    }

    return (
        <div className="google-overlay" ref={overlayRef} onClick={handleOverlayClick} role="dialog" aria-modal="true" aria-label="Sign in with Google">
            <div className="google-modal">

                {/* Google branding header */}
                <div className="google-modal__header">
                    <GoogleLogo />
                    <h2 className="google-modal__title">Sign in with Google</h2>
                    <p className="google-modal__subtitle">
                        {phase === 'pick'
                            ? 'Choose an account to continue to Placement Journey'
                            : phase === 'signing'
                                ? 'Signing you in…'
                                : 'Signed in successfully!'}
                    </p>
                </div>

                <div className="google-modal__body">
                    {phase === 'pick' && (
                        <>
                            {DEMO_ACCOUNTS.map(acc => (
                                <button
                                    key={acc.id}
                                    className="google-account-row"
                                    onClick={() => handlePick(acc)}
                                    id={`google-account-${acc.id}`}
                                >
                                    <div
                                        className="google-account-avatar"
                                        style={{ background: acc.color }}
                                    >
                                        {acc.avatar}
                                    </div>
                                    <div className="google-account-info">
                                        <span className="google-account-name">{acc.name}</span>
                                        <span className="google-account-email">{acc.email}</span>
                                    </div>
                                    <svg className="google-account-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="9 18 15 12 9 6" />
                                    </svg>
                                </button>
                            ))}

                            <div className="google-divider" />

                            <button className="google-add-account" id="google-add-account-btn">
                                <div className="google-add-icon">＋</div>
                                <div className="google-account-info">
                                    <span className="google-account-name">Use another account</span>
                                </div>
                            </button>
                        </>
                    )}

                    {phase === 'signing' && selected && (
                        <div className="google-signing">
                            <div className="google-signing__avatar" style={{ background: selected.color }}>
                                {selected.avatar}
                            </div>
                            <div className="google-signing__name">{selected.name}</div>
                            <div className="google-signing__email">{selected.email}</div>
                            <div className="google-signing__loader">
                                <div className="google-spinner" />
                            </div>
                            <div className="google-signing__status">Signing in to Placement Journey…</div>
                        </div>
                    )}

                    {phase === 'success' && selected && (
                        <div className="google-signing">
                            <div className="google-signing__avatar google-signing__avatar--success" style={{ background: selected.color }}>
                                {selected.avatar}
                            </div>
                            <div className="google-signing__name">{selected.name}</div>
                            <div className="google-signing__email">{selected.email}</div>
                            <div className="google-success-checkmark">
                                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#0F9D58" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="20 6 9 17 4 12" />
                                </svg>
                            </div>
                            <div className="google-signing__status" style={{ color: '#0F9D58' }}>Signed in successfully!</div>
                        </div>
                    )}
                </div>

                <div className="google-modal__footer">
                    <div className="google-footer-info">
                        <ShieldIcon />
                        <span>To continue, Google will share your name, email, and profile photo with <strong>Placement Journey</strong></span>
                    </div>
                    <div className="google-footer-links">
                        <a href="#" onClick={e => e.preventDefault()}>Privacy Policy</a>
                        <span>·</span>
                        <a href="#" onClick={e => e.preventDefault()}>Terms of Service</a>
                    </div>
                </div>

                <button className="google-close-btn" onClick={onClose} aria-label="Close">✕</button>
            </div>
        </div>
    )
}
