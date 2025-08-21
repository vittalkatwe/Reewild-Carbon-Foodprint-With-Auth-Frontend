import React, { useState } from 'react';
import { Navbar } from '../components/Navbar'; // We'll create this responsive component next
import { CarbonCalculator } from '../components/CarbonCalculator';
import { ImageUpload } from '../components/ImageUpload';

export const DashboardPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'calculate' | 'upload'>('calculate');

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {activeTab === 'calculate' ? <CarbonCalculator /> : <ImageUpload />}
        </div>
      </main>
    </div>
  );
};