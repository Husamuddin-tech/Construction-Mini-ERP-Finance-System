import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FiMail,
  FiLock,
  FiAlertCircle,
  FiEye,
  FiEyeOff
} from 'react-icons/fi';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await login(email, password);
      if (result.success) {
        navigate('/dashboard');
      } else {
        setError(result.error || 'Login failed');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4
      bg-gradient-to-br from-[#020617] via-[#0f172a] to-[#020617]">

      <div className="w-full max-w-md">

        {/* 🔹 Logo */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            🏗️ BuildFinance
          </h1>
          <p className="text-gray-400 text-sm">
            Construction ERP & Finance System
          </p>
        </div>

        {/* 🔹 Card */}
        <div className="bg-white/5 backdrop-blur-xl border border-gray-800
          rounded-2xl shadow-2xl p-8">

          <h2 className="text-xl font-semibold text-white text-center mb-6">
            Sign in to your account
          </h2>

          {/* ❌ Error */}
          {error && (
            <div className="mb-4 p-3 bg-red-600/10 border border-red-500/20 rounded-lg flex gap-2 text-red-400 text-sm">
              <FiAlertCircle />
              {error}
            </div>
          )}

          {/* 🔹 Form */}
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}
            <div>
              <label className="text-xs text-gray-400 mb-1 block">
                Email
              </label>
              <div className="relative">
                <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 rounded-lg
                    bg-[#020617] border border-gray-700
                    text-sm text-gray-200
                    focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="admin@buildfinance.com"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="text-xs text-gray-400 mb-1 block">
                Password
              </label>
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />

                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2 rounded-lg
                    bg-[#020617] border border-gray-700
                    text-sm text-gray-200
                    focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="••••••••"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>

            {/* Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700
                transition text-sm font-medium text-white"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>

          </form>

          {/* 🔹 Demo Credentials */}
          <div className="mt-6 p-4 rounded-lg bg-gray-800/50 border border-gray-700">
            <p className="text-xs text-gray-400 mb-2">Demo Accounts</p>

            <div className="text-xs text-gray-300 space-y-1">
              <p>Admin → admin@buildfinance.com / admin123</p>
              <p>Finance → finance@buildfinance.com / finance123</p>
              <p>PM → pm@buildfinance.com / pm123</p>
            </div>
          </div>

          {/* 🔹 Register */}
          <p className="mt-6 text-center text-xs text-gray-400">
            Don't have an account?{' '}
            <Link to="/register" className="text-blue-500 hover:underline">
              Register
            </Link>
          </p>

        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-gray-500">
          © 2026 BuildFinance
        </p>

      </div>
    </div>
  );
};

export default Login;