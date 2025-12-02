import { useState } from 'react';
import { Lock, Mail, User, AlertCircle, CheckCircle } from 'lucide-react';
import { hashPassword, generateJWT } from '../utils/auth';
import { validateEmail, validatePassword } from '../utils/validation';
import PasswordInput from './PasswordInput';

const AuthForm = ({ onLogin, users, setUsers }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setMessage({ type: '', text: '' });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      // Validation
      if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
        setMessage({ type: 'error', text: 'All fields are required' });
        setLoading(false);
        return;
      }

      if (!validateEmail(formData.email)) {
        setMessage({ type: 'error', text: 'Invalid email format' });
        setLoading(false);
        return;
      }

      if (!validatePassword(formData.password)) {
        setMessage({ 
          type: 'error', 
          text: 'Password must be 8+ characters with uppercase, lowercase, and number' 
        });
        setLoading(false);
        return;
      }

      if (formData.password !== formData.confirmPassword) {
        setMessage({ type: 'error', text: 'Passwords do not match' });
        setLoading(false);
        return;
      }

      // Check if user exists
      if (users.find(u => u.email === formData.email)) {
        setMessage({ type: 'error', text: 'Email already registered' });
        setLoading(false);
        return;
      }

      // Hash password
      const hashedPassword = await hashPassword(formData.password);

      // Store user
      const newUser = {
        id: Date.now().toString(),
        name: formData.name,
        email: formData.email,
        password: hashedPassword
      };
      setUsers([...users, newUser]);

      // Generate JWT
      const token = generateJWT({ 
        userId: newUser.id, 
        email: newUser.email,
        name: newUser.name
      });

      onLogin(newUser, token);
      setMessage({ type: 'success', text: 'Registration successful!' });
      setFormData({ name: '', email: '', password: '', confirmPassword: '' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Registration failed. Please try again.' });
    }
    
    setLoading(false);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      if (!formData.email || !formData.password) {
        setMessage({ type: 'error', text: 'Email and password are required' });
        setLoading(false);
        return;
      }

      // Find user
      const user = users.find(u => u.email === formData.email);
      if (!user) {
        setMessage({ type: 'error', text: 'Invalid credentials' });
        setLoading(false);
        return;
      }

      // Verify password
      const hashedPassword = await hashPassword(formData.password);
      if (hashedPassword !== user.password) {
        setMessage({ type: 'error', text: 'Invalid credentials' });
        setLoading(false);
        return;
      }

      // Generate JWT
      const token = generateJWT({ 
        userId: user.id, 
        email: user.email,
        name: user.name
      });

      onLogin(user, token);
      setMessage({ type: 'success', text: 'Login successful!' });
      setFormData({ name: '', email: '', password: '', confirmPassword: '' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Login failed. Please try again.' });
    }
    
    setLoading(false);
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-100 rounded-full mb-4">
            <Lock className="w-8 h-8 text-indigo-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-800">Secure Auth</h2>
          <p className="text-gray-600 mt-2">JWT Token & Password Hashing</p>
        </div>

        <div className="flex gap-2 mb-6">
          <button
            onClick={() => {
              setIsLogin(true);
              setMessage({ type: '', text: '' });
            }}
            className={`flex-1 py-2 rounded-lg font-semibold transition duration-200 ${
              isLogin 
                ? 'bg-indigo-600 text-white' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Login
          </button>
          <button
            onClick={() => {
              setIsLogin(false);
              setMessage({ type: '', text: '' });
            }}
            className={`flex-1 py-2 rounded-lg font-semibold transition duration-200 ${
              !isLogin 
                ? 'bg-indigo-600 text-white' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Register
          </button>
        </div>

        {message.text && (
          <div className={`flex items-center gap-2 p-4 rounded-lg mb-4 ${
            message.type === 'success' 
              ? 'bg-green-50 text-green-700 border border-green-200' 
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
            {message.type === 'success' ? (
              <CheckCircle className="w-5 h-5" />
            ) : (
              <AlertCircle className="w-5 h-5" />
            )}
            <span className="text-sm">{message.text}</span>
          </div>
        )}

        <div className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
                  placeholder="John Doe"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <PasswordInput
            name="password"
            value={formData.password}
            onChange={handleInputChange}
            label="Password"
            placeholder="••••••••"
            showHint={!isLogin}
          />

          {!isLogin && (
            <PasswordInput
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              label="Confirm Password"
              placeholder="••••••••"
            />
          )}

          <button
            onClick={isLogin ? handleLogin : handleRegister}
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition duration-200 disabled:bg-indigo-400 disabled:cursor-not-allowed"
          >
            {loading ? 'Processing...' : (isLogin ? 'Login' : 'Register')}
          </button>
        </div>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setMessage({ type: '', text: '' });
              }}
              className="text-indigo-600 font-semibold hover:underline"
            >
              {isLogin ? 'Register' : 'Login'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthForm;