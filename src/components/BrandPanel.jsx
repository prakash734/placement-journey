import ParticleCanvas from './ParticleCanvas'

const FEATURES = [
    { icon: '🎯', text: '500+ Aptitude & Coding Challenges' },
    { icon: '🏆', text: 'Level-Based XP & Leaderboards' },
    { icon: '🤖', text: 'AI Mock Interviews & Feedback' },
    { icon: '📊', text: 'Real-Time Progress Dashboard' },
]

const STATS = [
    { value: '40K+', label: 'Students' },
    { value: '95%', label: 'Placed' },
    { value: '300+', label: 'Companies' },
]

export default function BrandPanel() {
    return (
        <div className="brand-panel">
            <ParticleCanvas />

            <div className="brand-panel__content">
                <div className="brand-panel__badge">
                    <span className="brand-panel__badge-dot" />
                    Live Platform · 0 Students
                </div>

                <div className="brand-panel__logo">
                    <div className="brand-panel__logo-icon">🚀</div>
                    <span className="brand-panel__app-name">Placement Journey</span>
                </div>

                <h1 className="brand-panel__tagline">
                    Level Up<br />
                    <span>Your Career</span> 🚀
                </h1>

                <p className="brand-panel__description">
                    Prepare. Practice. Perform.<br />
                    Become Placement Ready with structured learning, gamified challenges, and AI-driven insights.
                </p>

                <div className="brand-panel__features">
                    {FEATURES.map(f => (
                        <div className="brand-feature" key={f.text}>
                            <div className="brand-feature__icon">{f.icon}</div>
                            <span>{f.text}</span>
                        </div>
                    ))}
                </div>

                <div className="brand-panel__stats">
                    {STATS.map(s => (
                        <div className="brand-stat" key={s.label}>
                            <div className="brand-stat__value">{s.value}</div>
                            <div className="brand-stat__label">{s.label}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
