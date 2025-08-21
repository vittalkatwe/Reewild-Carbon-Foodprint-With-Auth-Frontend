import React, { useState } from 'react';
import { Calculator, Leaf, TrendingUp, Droplet } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

// --- INTERFACE DEFINITION ---
// This interface MUST perfectly match the JSON object from your API.
interface Ingredient {
  name: string;
  carbon_kg: number;
}

interface CarbonFootprintResponse {
  dish: string;
  estimated_carbon_kg: number;
  ingredients: Ingredient[];
  waterPrint: number;
}


export const CarbonCalculator: React.FC = () => {
  // --- STATE MANAGEMENT ---
  const [dish, setDish] = useState('');
  const [servings, setServings] = useState(1);
  const [submittedServings, setSubmittedServings] = useState(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CarbonFootprintResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  // --- 1. CRITICAL AUTHENTICATION CHECK ---
  let authContext;
  try {
    authContext = useAuth();
  } catch (e) {
    console.error("FATAL ERROR: useAuth() hook failed.", e);
    // This is a special return that renders an error message instead of crashing.
    return (
      <div className="p-4 bg-red-800 text-white font-mono">
        <h1>Auth Context Error</h1>
        <p>The `useAuth` hook failed. This component MUST be rendered inside an `AuthProvider`.</p>
        <p>Check your App.tsx or layout files.</p>
      </div>
    );
  }

  // Extract user from the context *after* we know the context is valid.
  const { user } = authContext;

  // --- API SUBMISSION LOGIC ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user?.token) {
      setError("Authentication token is missing. Please log in again.");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    setSubmittedServings(servings);

    try {
      const response = await fetch('http://localhost:8080/estimate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`,
        },
        body: JSON.stringify({ dish, servings }),
      });

      const responseData = await response.json();

      if (!response.ok) {
        // Handle HTTP errors like 400, 500
        throw new Error(responseData.message || 'Server returned an error.');
      }
      
      setResult(responseData);

    } catch (err: any) {
      console.error("API request failed:", err);
      setError(err.message || 'A network error occurred. Is the server running?');
    } finally {
      setLoading(false);
    }
  };

  // --- 2. RENDER LOGIC WITH SAFETY CHECKS ---
  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="flex items-center gap-3 mb-6">
          <Calculator className="w-8 h-8 text-emerald-600" />
          <h2 className="text-2xl font-bold text-gray-900">Carbon Footprint Estimator</h2>
        </div>

        {/* --- FORM --- */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="dish" className="block text-sm font-medium text-gray-700 mb-2">
              Dish Name
            </label>
            <input
              type="text"
              id="dish"
              value={dish}
              onChange={(e) => setDish(e.target.value)}
              placeholder="e.g., Chicken Curry"
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label htmlFor="servings" className="block text-sm font-medium text-gray-700 mb-2">
              Number of Servings
            </label>
            <input
              type="number"
              id="servings"
              value={servings}
              onChange={(e) => setServings(parseInt(e.target.value))}
              min="1"
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 px-4 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              "Calculate Impact"
            )}
          </button>
        </form>

        {/* --- ERROR DISPLAY --- */}
        {error && (
          <div className="mt-6 bg-red-100 border border-red-300 text-red-800 px-4 py-3 rounded-lg">
            <strong>Error:</strong> {error}
          </div>
        )}

        {/* --- RESULT DISPLAY --- */}
        {result && (
          <>
            {(!result.ingredients || result.ingredients.length === 0) && result.estimated_carbon_kg === 0 ? (
              <div className="mt-6 bg-yellow-100 border border-yellow-300 text-yellow-800 px-4 py-3 rounded-lg">
                <strong>Info:</strong> Such inputs are not allowed.
              </div>
            ) : (
              <div className="mt-8 bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-200 rounded-xl p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Calculation Result</h3>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                  {/* Display main metrics */}
                  <MetricBox label="Dish" value={result.dish ?? 'N/A'} icon={<Leaf />} />
                  <MetricBox label="Servings" value={submittedServings} icon={<Calculator />} />
                  <MetricBox label="Total CO₂ (kg)" value={result.estimated_carbon_kg ?? 0} icon={<TrendingUp />} />
                  <MetricBox label="Water (liters)" value={result.waterPrint ?? 0} icon={<Droplet />} />
                </div>

                <div>
                  <h4 className="text-lg font-semibold text-gray-800 mb-3">Ingredient Breakdown (CO₂ kg)</h4>
                  
                  {(() => {
                    // Find the highest carbon value to set the 100% mark for the progress bars.
                    // Fallback to 1 to avoid division by zero errors if ingredients are missing.
                    const maxCarbon = Math.max(
                      ...result.ingredients?.map(ing => ing.carbon_kg) ?? [0], 1
                    );

                    return (
                      <ul className="space-y-4">
                        {(result.ingredients ?? []).map((ingredient, index) => {
                          // Calculate the width of the bar as a percentage of the max value.
                          const percentage = maxCarbon > 0 ? (ingredient.carbon_kg / maxCarbon) * 100 : 0;

                          return (
                            <li key={index}>
                              <div className="flex justify-between items-center mb-1.5">
                                <span className="text-gray-700">{ingredient.name}</span>
                                <span className="font-bold text-gray-900">{ingredient.carbon_kg} kg</span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-2.5">
                                <div
                                  className="bg-emerald-600 h-2.5 rounded-full transition-all duration-500 ease-out"
                                  style={{ width: `${percentage}%` }}
                                ></div>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    );
                  })()}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};


// --- Helper component for cleaner display ---
const MetricBox = ({ label, value, icon }: { label: string, value: string | number, icon: React.ReactNode }) => (
  <div className="text-center bg-white p-4 rounded-lg shadow-sm">
    <div className="text-2xl font-bold text-emerald-600 flex items-center justify-center gap-2">
      {value}
      <span className="text-gray-500">{icon}</span>
    </div>
    <div className="text-sm text-gray-600">{label}</div>
  </div>
);