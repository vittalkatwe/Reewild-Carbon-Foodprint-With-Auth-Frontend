import React, { createContext, useContext, useState, useEffect } from 'react';

interface User {
  email: string;
  token: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string) => Promise<boolean>;
  verify: (email: string, otp: string) => Promise<boolean>;
  logout: () => void;
  loading: boolean;
  error: string | null;
  setError: (error: string | null) => void;
}

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const email = localStorage.getItem('email');
    if (token && email) {
      setUser({ email, token });
    }
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:8080/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          email,
          password,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const userData = { email, token: data.token };
        setUser(userData);
        localStorage.setItem('token', data.token);
        localStorage.setItem('email', email);
        return true;
      } else {
        const errorText = await response.text();
        setError(errorText || 'Login failed');
        return false;
      }
    } catch (err) {
      setError('Network error. Please try again.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const register = async (email, password) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:8080/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          email,
          password,
        }),
      });

      if (response.ok) {
        return true;
      } else {
        const errorText = await response.text();
        setError(errorText || 'Registration failed');
        return false;
      }
    } catch (err) {
      setError('Network error. Please try again.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const verify = async (email, otp) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:8080/auth/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          email,
          otp,
        }),
      });

      if (response.ok) {
        return true;
      } else {
        const errorText = await response.text();
        setError(errorText || 'Verification failed');
        return false;
      }
    } catch (err) {
      setError('Network error. Please try again.');
      return false;
    } finally {
      setLoading(false);
    }
  };
  
  // New function to handle resend OTP
  const resendOtp = async (email) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:8080/auth/resend-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          email,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        setError(errorText || 'Failed to resend OTP');
      }
      // You can also add a success message if you want
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };


  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('email');
  };

  return (
    <AuthContext.Provider value={{
      user,
      login,
      register,
      verify,
      resendOtp, // Expose the new function
      logout,
      loading,
      error,
      setError
    }}>
      {children}
    </AuthContext.Provider>
  );
};  
