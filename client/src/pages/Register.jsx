import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FiUser,
  FiMail,
  FiLock,
  FiAlertCircle,
  FiCheck,
  FiEye,
  FiEyeOff
} from 'react-icons/fi';

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match');
    }

    if (formData.password.length < 6) {
      return setError('Password must be at least 6 characters');
    }

    setLoading(true);

    try {
      const result = await register({
        first_name: formData.firstName,
        last_name: formData.lastName,
        email: formData.email,
        password: formData.password
      });

      if (result.success) {
        navigate('/dashboard');
      } else {
        setError(result.error || 'Registration failed');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  // 🔥 Password Strength
  const getStrength = () => {
    const p = formData.password;
    if (!p) return { level: 0, label: '' };

    let score = 0;
    if (p.length >= 6) score++;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;

    const labels = ['Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];

    return { level: score, label: labels[score - 1] };
  };

  const strength = getStrength();

  return (
    <div className="min-h-screen flex items-center justify-center px-4
      bg-gradient-to-br from-[#020617] via-[#0f172a] to-[#020617]">

      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white">🏗️ BuildFinance</h1>
          <p className="text-gray-400 text-sm">Create your account</p>
        </div>

        {/* Card */}
        <div className="bg-white/5 backdrop-blur-xl border border-gray-800
          rounded-2xl shadow-xl p-8">

          {/* Error */}
          {error && (
            <div className="mb-4 p-3 bg-red-600/10 border border-red-500/20 rounded text-red-400 text-sm flex gap-2">
              <FiAlertCircle />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Name */}
            <div className="grid grid-cols-2 gap-3">
              <input
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="First name"
                className="input-dark"
                required
              />
              <input
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Last name"
                className="input-dark"
                required
              />
            </div>

            {/* Email */}
            <div className="relative">
              <FiMail className="input-icon" />
              <input
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Email"
                className="input-dark pl-10"
                required
              />
            </div>

            {/* Password */}
            <div className="relative">
              <FiLock className="input-icon" />
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Password"
                className="input-dark pl-10 pr-10"
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>

            {/* Strength */}
            {formData.password && (
              <div className="text-xs text-gray-400">
                Strength: {strength.label}
              </div>
            )}

            {/* Confirm */}
            <div className="relative">
              <FiLock className="input-icon" />
              <input
                type={showConfirm ? 'text' : 'password'}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm password"
                className="input-dark pl-10 pr-10"
                required
              />

              {formData.confirmPassword &&
                formData.password === formData.confirmPassword && (
                  <FiCheck className="absolute right-3 top-1/2 -translate-y-1/2 text-green-400" />
                )}
            </div>

            {/* Submit */}
            <button
              disabled={loading}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm"
            >
              {loading ? 'Creating...' : 'Create Account'}
            </button>

          </form>

          {/* Login */}
          <p className="mt-6 text-center text-xs text-gray-400">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-500 hover:underline">
              Sign in
            </Link>
          </p>

        </div>

      </div>
    </div>
  );
};

export default Register;