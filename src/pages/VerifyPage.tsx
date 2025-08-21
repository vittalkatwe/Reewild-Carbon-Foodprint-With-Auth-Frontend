import React from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { Leaf } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { OTPForm } from '../components/OTPForm';

export const VerifyPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { verify, resendOtp, loading, error, setError } = useAuth(); // Use resendOtp

  const email = searchParams.get('email') || '';

  const handleVerify = async (otp) => {
    const success = await verify(email, otp);
    if (success) {
      alert('Account verified successfully!');
      navigate('/login');
    }
  };

  const handleResend = async () => {
    setError(null);
    await resendOtp(email); // Call the new resendOtp function
  };


  if (!email) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Invalid Access</h1>
          <p className="text-gray-600 mb-6">Email parameter is missing.</p>
          <Link
            to="/register"
            className="text-emerald-600 hover:text-emerald-700 font-medium transition-colors"
          >
            Go to Registration
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Leaf className="w-10 h-10 text-emerald-600" />
            <span className="text-2xl font-bold text-gray-900">Reewild Foodprint Estimator</span>
          </div>
        </div>

        <OTPForm
          email={email}
          onSubmit={handleVerify}
          loading={loading}
          error={error}
          onResend={handleResend}
        />

        <div className="mt-6 text-center">
          <Link
            to="/login"
            className="text-emerald-600 hover:text-emerald-700 font-medium transition-colors"
          >
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};