import React from 'react';
import { Leaf, LogOut, Calculator, Upload } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface NavbarProps {
  activeTab: 'calculate' | 'upload';
  onTabChange: (tab: 'calculate' | 'upload') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onTabChange }) => {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Left Side: Logo and Title */}
          {/* The title text is hidden on small screens (md and below) to save space */}
          <div className="flex items-center gap-2">
            <Leaf className="w-8 h-8 text-emerald-600" />
            <span className="hidden md:block text-xl font-bold text-gray-900">
              Reewild Foodprint Estimator
            </span>
          </div>

          {/* Right Side: Controls and User Info */}
          {/* We reduce the gap between items on smaller screens */}
          <div className="flex items-center gap-2 sm:gap-4 md:gap-6">
            
            {/* Tab Switcher */}
            <div className="flex gap-1 p-1 bg-gray-100 rounded-lg">
              <button
                onClick={() => onTabChange('calculate')}
                className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
                  activeTab === 'calculate'
                    ? 'bg-white text-emerald-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
                aria-label="Calculator"
              >
                <Calculator className="w-4 h-4" />
                {/* Text is hidden on the smallest screens */}
                <span className="hidden sm:inline">Calculate</span>
              </button>
              <button
                onClick={() => onTabChange('upload')}
                className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
                  activeTab === 'upload'
                    ? 'bg-white text-emerald-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
                aria-label="Upload Image"
              >
                <Upload className="w-4 h-4" />
                {/* Text is hidden on the smallest screens */}
                <span className="hidden sm:inline">Upload</span>
              </button>
            </div>

            {/* User Info and Logout */}
            <div className="flex items-center gap-2 sm:gap-4">
              {/* Welcome text is hidden on smaller screens to avoid overflow */}
              <span className="hidden lg:inline text-sm text-gray-600">
                Welcome, {user?.email}
              </span>
              <button
                onClick={logout}
                className="text-gray-600 hover:text-gray-900 transition-colors p-2 rounded-full hover:bg-gray-100"
                aria-label="Sign Out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};