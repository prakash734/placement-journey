import { useState } from 'react'
import LoginForm from '../components/LoginForm'
import SignUpForm from '../components/SignUpForm'
import ForgotPasswordFlow from '../components/ForgotPasswordFlow'
import ParticleCanvas from '../components/ParticleCanvas'

const VIEWS = {
    LOGIN: 'login',
    SIGNUP: 'signup',
    FORGOT: 'forgot',
}

export default function AuthPage() {
    const [view, setView] = useState(VIEWS.LOGIN)

    const isAuthCard = view === VIEWS.LOGIN || view === VIEWS.SIGNUP
    const activeTab = view === VIEWS.SIGNUP ? 'signup' : 'login'

    function handleTabChange(tab) {
        setView(tab === 'signup' ? VIEWS.SIGNUP : VIEWS.LOGIN)
    }

    return (
        <div className="auth-fullscreen">
            {/* Full-screen animated gradient background */}
            <div className="auth-bg">
                <ParticleCanvas />
                {/* Decorative blobs */}
                <div className="auth-blob auth-blob--1" />
                <div className="auth-blob auth-blob--2" />
                <div className="auth-blob auth-blob--3" />
            </div>

            {/* Top branding bar */}
            <div className="auth-topbar">
                <div className="auth-topbar__logo">
                    <div className="auth-topbar__logo-icon">🚀</div>
                    <span className="auth-topbar__app-name">Placement Journey</span>
                </div>
                <div className="auth-topbar__badge">
                    <span className="auth-topbar__badge-dot" />
                    40K+ Students · Live
                </div>
            </div>

            {/* Center tagline */}
            <div className="auth-hero">
                <h1 className="auth-hero__title">
                    Level Up <span>Your Career</span> 🚀
                </h1>
                <p className="auth-hero__sub">
                    Prepare · Practice · Perform · Become Placement Ready
                </p>
            </div>

            {/* Glassmorphism card */}
            <div className="glass-card" key={view}>
                {/* Tabs */}
                {isAuthCard && (
                    <div className="auth-tabs" role="tablist">
                        <button
                            role="tab"
                            aria-selected={activeTab === 'login'}
                            className={`auth-tab${activeTab === 'login' ? ' active' : ''}`}
                            onClick={() => handleTabChange('login')}
                            id="tab-login"
                        >
                            Sign In
                        </button>
                        <button
                            role="tab"
                            aria-selected={activeTab === 'signup'}
                            className={`auth-tab${activeTab === 'signup' ? ' active' : ''}`}
                            onClick={() => handleTabChange('signup')}
                            id="tab-signup"
                        >
                            Sign Up
                        </button>
                    </div>
                )}

                {view === VIEWS.LOGIN && (
                    <LoginForm
                        onSwitch={() => setView(VIEWS.SIGNUP)}
                        onForgot={() => setView(VIEWS.FORGOT)}
                    />
                )}
                {view === VIEWS.SIGNUP && (
                    <SignUpForm onSwitch={() => setView(VIEWS.LOGIN)} />
                )}
                {view === VIEWS.FORGOT && (
                    <ForgotPasswordFlow onBack={() => setView(VIEWS.LOGIN)} />
                )}
            </div>

            {/* Bottom footer */}
            <div className="auth-footer">
                © 2026 Placement Journey · All rights reserved
            </div>
        </div>
    )
}
