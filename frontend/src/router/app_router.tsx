import { Routes, Route, Navigate, Link } from 'react-router-dom'
import Home from '../pages/home'
import LoginPage from '../pages/LoginPage'

function Shell({ children }: { children: React.ReactNode }) {
    return (
        <>
            <header style={{ borderBottom: '1px solid #eee' }}>
                <div
                    className="container"
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 12,
                    }}
                >
                    <Link to="/" className="link" style={{ fontWeight: 700 }}>
                        BST Platform
                    </Link>
                    <nav style={{ display: 'flex', gap: 12 }}>
                        <Link to="/login" className="link">
                            Войти
                        </Link>
                    </nav>
                </div>
            </header>
            <main className="container">{children}</main>
        </>
    )
}

export default function AppRouter() {
    return (
        <Routes>
            <Route path="/" element={<Shell><Home /></Shell>} />
            <Route path="/login" element={<Shell><LoginPage /></Shell>} />
            <Route path="*" element={<Navigate to="/" />} />
        </Routes>
    )
}