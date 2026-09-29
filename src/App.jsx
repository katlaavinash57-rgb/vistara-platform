import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useState } from 'react'
import LoginPage from './components/Auth/LoginPage'
import RegisterPage from './components/Auth/RegisterPage'
import HomePage from './components/Feed/HomePage'

function App() {
  const [user, setUser] = useState(null)

  const handleLogin = (userData) => {
    setUser(userData)
  }

  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem('token')
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={
          user ? <Navigate to="/home" /> : <LoginPage onLogin={handleLogin} />
        } />
        <Route path="/register" element={
          user ? <Navigate to="/home" /> : <RegisterPage onLogin={handleLogin} />
        } />
        <Route path="/home" element={
          user ? <HomePage user={user} onLogout={handleLogout} /> : <Navigate to="/" />
        } />
      </Routes>
    </BrowserRouter>
  )
}

export default App
