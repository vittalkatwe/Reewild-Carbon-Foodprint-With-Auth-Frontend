import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Leaf } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { AuthForm } from '../components/AuthForm';

export const LoginPage: React.FC = () => {
  const { user, login, loading, error, setError } = useAuth();
  const [pendingVerification, setPendingVerification] = useState<string | null>(null);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleLogin = async (email: string, password: string) => {
    setError(null);
    const success = await login(email, password);
    if (!success && error?.includes('not verified')) {
      setPendingVerification(email);
    }
  };

  if (pendingVerification) {
    return <Navigate to={`/verify?email=${encodeURIComponent(pendingVerification)}`} replace />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Leaf className="w-10 h-10 text-emerald-600" />
            <span className="text-2xl font-bold text-gray-900">Reewild Foodprint Estimator</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Welcome Back</h1>
          <p className="text-gray-600">Sign in to track your carbon footprint</p>
        </div>

        <AuthForm
          type="login"
          onSubmit={handleLogin}
          loading={loading}
          error={error}
        />

        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="text-emerald-600 hover:text-emerald-700 font-medium transition-colors"
            >
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};