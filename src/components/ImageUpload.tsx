import React, { useState, useRef, useCallback } from 'react';
// Corrected and consolidated imports
import { Upload, Leaf, X, Eye, FileImage, TrendingUp, Droplet } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

// --- INTERFACES ---
// Describes the structure of a single ingredient from the API
interface Ingredient {
  name: string;
  carbon_kg: number;
}

// Describes the entire JSON response object from the API
interface CarbonFootprintResponse {
  dish: string;
  estimated_carbon_kg: number;
  ingredients: Ingredient[];
  waterPrint: number;
}


// --- HELPER FUNCTIONS ---
/**
 * Tries to parse a JSON error message from a failed API response.
 * Falls back to a specific message if parsing fails.
 */
const getApiErrorMessage = async (response: Response): Promise<string> => {
  try {
    const errorData = await response.json();
    return errorData.error || errorData.message || 'Failed to process image. Please try again.';
  } catch {
    return 'No dish found in the image. Please make sure to upload a relevant image.';
  }
};

/**
 * Converts a file size in bytes to a human-readable string (KB, MB, etc.).
 */
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};


// --- MAIN COMPONENT ---
export const ImageUpload: React.FC = () => {
  // --- STATE MANAGEMENT ---
  const { user } = useAuth();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [servings, setServings] = useState(1);
  const [submittedServings, setSubmittedServings] = useState(1); // To display in results
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CarbonFootprintResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // --- FILE HANDLING LOGIC ---
  const handleFileSelect = useCallback((file: File | null) => {
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
      setError(null);
      setResult(null); // Clear previous results when a new file is chosen
      const previewUrl = URL.createObjectURL(file);
      setPreview(previewUrl);
    } else {
      if (file) setError('Please select a valid image file (e.g., JPEG, PNG).');
    }
  }, []);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileSelect(e.target.files?.[0] ?? null);
  };
  
  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    handleFileSelect(e.dataTransfer.files?.[0] ?? null);
  }, [handleFileSelect]);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };
  
  const clearSelection = () => {
    setSelectedFile(null);
    setPreview(null);
    setError(null);
    setIsModalOpen(false); // Ensure modal is closed
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // --- API SUBMISSION LOGIC ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setError("Please select an image to upload.");
      return;
    }
    if (!user?.token) {
      setError("You must be logged in to estimate the carbon footprint.");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    setSubmittedServings(servings);

    const formData = new FormData();
    formData.append('image', selectedFile);
    formData.append('servings', servings.toString());

    try {
      const response = await fetch('http://localhost:8080/estimate/image', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${user.token}` },
        body: formData,
      });

      if (response.ok) {
        const data: CarbonFootprintResponse = await response.json();
        setResult(data);
      } else {
        const errorMessage = await getApiErrorMessage(response);
        setError(errorMessage);
      }
    } catch (err) {
      setError('A network error occurred. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="max-w-2xl mx-auto p-6">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="flex items-center gap-3 mb-6">
            <Leaf className="w-8 h-8 text-emerald-600" />
            <h2 className="text-2xl font-bold text-gray-800">Identify Dish by Image</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {!selectedFile ? (
              <div 
                className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-emerald-500 transition-colors"
                onClick={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
              >
                <input type="file" ref={fileInputRef} onChange={onFileChange} className="hidden" accept="image/*" />
                <div className="flex flex-col items-center justify-center text-gray-500">
                  <Upload className="w-12 h-12 mb-4" />
                  <p className="font-semibold">Click to upload or drag and drop</p>
                  <p className="text-sm">PNG, JPG, or WEBP</p>
                </div>
              </div>
            ) : (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileImage className="w-10 h-10 text-emerald-600" />
                  <div>
                    <p className="font-semibold text-gray-800 truncate max-w-xs">{selectedFile.name}</p>
                    <p className="text-sm text-gray-600">{formatFileSize(selectedFile.size)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setIsModalOpen(true)} className="p-2 text-gray-600 hover:text-emerald-700 rounded-full hover:bg-gray-200" aria-label="Preview">
                    <Eye className="w-5 h-5" />
                  </button>
                  <button type="button" onClick={clearSelection} className="p-2 text-gray-600 hover:text-red-700 rounded-full hover:bg-gray-200" aria-label="Remove file">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
            
            <div>
              <label htmlFor="servings-img" className="block text-sm font-medium text-gray-700 mb-2">Number of Servings</label>
              <input type="number" id="servings-img" value={servings} onChange={(e) => setServings(Math.max(1, parseInt(e.target.value, 10)))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-emerald-500 focus:border-emerald-500" min="1"/>
            </div>
            
            <button type="submit" disabled={loading || !selectedFile} className="w-full bg-emerald-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-emerald-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors">
              {loading ? ( <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> ) : ( "Estimate Footprint" )}
            </button>
          </form>

          {error && (
            <div className="mt-6 bg-red-100 border border-red-300 text-red-800 px-4 py-3 rounded-lg">
              <strong>Error:</strong> {error}
            </div>
          )}

          {result && (
            <div className="mt-8 bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-200 rounded-xl p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Analysis Result</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <MetricBox label="Detected Dish" value={result.dish ?? 'N/A'}/>
                <MetricBox label="Servings" value={submittedServings}/>
                <MetricBox label="Total CO₂ (kg)" value={result.estimated_carbon_kg ?? 0} />
                <MetricBox label="Water (liters)" value={result.waterPrint ?? 0} />
              </div>
              <div>
                <h4 className="text-lg font-semibold text-gray-800 mb-3">Ingredient Breakdown (CO₂ kg)</h4>
                {(() => {
                  const maxCarbon = Math.max(...result.ingredients?.map(ing => ing.carbon_kg) ?? [0], 1);
                  return (
                    <ul className="space-y-4">
                      {(result.ingredients ?? []).map((ingredient, index) => {
                        const percentage = maxCarbon > 0 ? (ingredient.carbon_kg / maxCarbon) * 100 : 0;
                        return (
                          <li key={index}>
                            <div className="flex justify-between items-center mb-1.5">
                              <span className="text-gray-700">{ingredient.name}</span>
                              <span className="font-bold text-gray-900">{ingredient.carbon_kg} kg</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2.5">
                              <div className="bg-emerald-600 h-2.5 rounded-full transition-all duration-500 ease-out" style={{ width: `${percentage}%` }}></div>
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
        </div>
      </div>

      {/* Preview Modal */}
      {isModalOpen && preview && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4" onClick={() => setIsModalOpen(false)}>
          <div className="bg-white rounded-lg p-4 shadow-xl max-w-3xl max-h-[80vh] relative" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setIsModalOpen(false)} className="absolute -top-3 -right-3 p-1.5 bg-white text-gray-700 rounded-full shadow-md hover:bg-gray-200" aria-label="Close preview">
              <X className="w-6 h-6" />
            </button>
            <img src={preview} alt="Selected file preview" className="w-full h-full object-contain max-h-[75vh]" />
          </div>
        </div>
      )}
    </>
  );
};

// --- HELPER COMPONENT FOR RESULT METRICS ---
const MetricBox = ({ label, value }: { label: string, value: string | number }) => (
  <div className="text-center bg-white p-4 rounded-lg shadow-sm">
    <div className="text-2xl font-bold text-emerald-600">{value}</div>
    <div className="text-sm text-gray-600">{label}</div>
  </div>
);