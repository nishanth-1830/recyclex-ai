import { Routes, Route, Link } from 'react-router-dom'
import Landing from './pages/Landing'
import Logo from './components/Logo'

// Temporary page. We replace these in Phase 3.
function ComingSoon({ title }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-green-50 px-6 text-center">
      <Logo />
      <h1 className="text-3xl font-bold text-green-900">{title}</h1>
      <p className="text-gray-600">This page will be built in Phase 3.</p>
      <Link to="/" className="font-medium text-green-700 hover:underline">
        ← Back to Home
      </Link>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<ComingSoon title="Login" />} />
      <Route path="/register" element={<ComingSoon title="Register" />} />
    </Routes>
  )
}