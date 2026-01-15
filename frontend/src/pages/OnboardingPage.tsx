import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

interface PropertyFormData {
  // Step 1: Address
  street: string;
  city: string;
  postal_code: string;
  country: string;

  // Step 2: Property Type
  property_type: 'apartment' | 'house' | 'commercial' | '';
  bedrooms?: number;
  bathrooms?: number;

  // Step 3: Size & Year
  usable_area_sqm: string;
  construction_year: string;

  // Step 4: Financial (optional)
  purchase_price?: string;
  purchase_date?: string;
  is_rented: boolean;
  monthly_rent?: string;
}

export const OnboardingPage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState<PropertyFormData>({
    street: '',
    city: '',
    postal_code: '',
    country: 'USA',
    property_type: '',
    usable_area_sqm: '',
    construction_year: '',
    is_rented: false,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;

    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    });
  };

  const handleNext = () => {
    setError('');

    // Validation for each step
    if (currentStep === 1) {
      if (!formData.street || !formData.city || !formData.postal_code || !formData.country) {
        setError('Please fill in all address fields');
        return;
      }
    } else if (currentStep === 2) {
      if (!formData.property_type) {
        setError('Please select a property type');
        return;
      }
      if ((formData.property_type === 'apartment' || formData.property_type === 'house') &&
          (!formData.bedrooms || !formData.bathrooms)) {
        setError('Please enter number of bedrooms and bathrooms');
        return;
      }
    } else if (currentStep === 3) {
      if (!formData.usable_area_sqm || parseFloat(formData.usable_area_sqm) <= 0) {
        setError('Please enter a valid usable area');
        return;
      }
      const year = parseInt(formData.construction_year);
      if (!year || year < 1800 || year > new Date().getFullYear() + 2) {
        setError('Please enter a valid construction year');
        return;
      }
    }

    setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    setError('');
    setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    setError('');

    try {
      // Prepare data for API
      const payload = {
        address: {
          street: formData.street,
          city: formData.city,
          postal_code: formData.postal_code,
          country: formData.country,
        },
        property_type: formData.property_type,
        bedrooms: formData.bedrooms,
        bathrooms: formData.bathrooms,
        usable_area_sqm: parseFloat(formData.usable_area_sqm),
        construction_year: parseInt(formData.construction_year),
        purchase_price: formData.purchase_price ? parseFloat(formData.purchase_price) : undefined,
        purchase_date: formData.purchase_date,
        is_rented: formData.is_rented,
        monthly_rent: formData.monthly_rent ? parseFloat(formData.monthly_rent) : undefined,
      };

      // Get the access token
      const { session } = useAuthStore.getState();

      if (!session?.access_token) {
        throw new Error('Not authenticated');
      }

      const response = await fetch('http://localhost:3001/api/v1/properties', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to create property');
      }

      // Success! Redirect to dashboard
      navigate('/dashboard');
    } catch (err: any) {
      console.error('Error creating property:', err);
      setError(err.message || 'Failed to create property. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-900">Property Address</h2>
            <p className="text-gray-600">Let's start with your property's location</p>

            <div>
              <label htmlFor="street" className="block text-sm font-medium text-gray-700">
                Street Address *
              </label>
              <input
                type="text"
                id="street"
                name="street"
                value={formData.street}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="123 Main Street"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="city" className="block text-sm font-medium text-gray-700">
                  City *
                </label>
                <input
                  type="text"
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="San Francisco"
                />
              </div>

              <div>
                <label htmlFor="postal_code" className="block text-sm font-medium text-gray-700">
                  Postal Code *
                </label>
                <input
                  type="text"
                  id="postal_code"
                  name="postal_code"
                  value={formData.postal_code}
                  onChange={handleChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="94102"
                />
              </div>
            </div>

            <div>
              <label htmlFor="country" className="block text-sm font-medium text-gray-700">
                Country *
              </label>
              <select
                id="country"
                name="country"
                value={formData.country}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="USA">United States</option>
                <option value="Canada">Canada</option>
                <option value="UK">United Kingdom</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-900">Property Type</h2>
            <p className="text-gray-600">What type of property is this?</p>

            <div className="grid grid-cols-3 gap-4">
              {(['apartment', 'house', 'commercial'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFormData({ ...formData, property_type: type })}
                  className={`p-4 border-2 rounded-lg text-center transition-all ${
                    formData.property_type === type
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="text-3xl mb-2">
                    {type === 'apartment' && '🏢'}
                    {type === 'house' && '🏠'}
                    {type === 'commercial' && '🏪'}
                  </div>
                  <div className="font-medium capitalize">{type}</div>
                </button>
              ))}
            </div>

            {(formData.property_type === 'apartment' || formData.property_type === 'house') && (
              <div className="grid grid-cols-2 gap-4 mt-6">
                <div>
                  <label htmlFor="bedrooms" className="block text-sm font-medium text-gray-700">
                    Bedrooms *
                  </label>
                  <input
                    type="number"
                    id="bedrooms"
                    name="bedrooms"
                    min="0"
                    value={formData.bedrooms || ''}
                    onChange={handleChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label htmlFor="bathrooms" className="block text-sm font-medium text-gray-700">
                    Bathrooms *
                  </label>
                  <input
                    type="number"
                    id="bathrooms"
                    name="bathrooms"
                    min="0"
                    step="0.5"
                    value={formData.bathrooms || ''}
                    onChange={handleChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            )}
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-900">Size & Construction</h2>
            <p className="text-gray-600">Tell us about the property's size and age</p>

            <div>
              <label htmlFor="usable_area_sqm" className="block text-sm font-medium text-gray-700">
                Usable Area (m²) *
              </label>
              <input
                type="number"
                id="usable_area_sqm"
                name="usable_area_sqm"
                min="1"
                step="0.1"
                value={formData.usable_area_sqm}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="75.5"
              />
              <p className="mt-1 text-sm text-gray-500">
                Enter the usable living space in square meters
              </p>
            </div>

            <div>
              <label htmlFor="construction_year" className="block text-sm font-medium text-gray-700">
                Construction Year *
              </label>
              <input
                type="number"
                id="construction_year"
                name="construction_year"
                min="1800"
                max={new Date().getFullYear() + 2}
                value={formData.construction_year}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder={String(new Date().getFullYear())}
              />
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-900">Financial Details (Optional)</h2>
            <p className="text-gray-600">
              Add financial details for more accurate insights, or skip to calculate estimates
            </p>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="purchase_price" className="block text-sm font-medium text-gray-700">
                  Purchase Price ($)
                </label>
                <input
                  type="number"
                  id="purchase_price"
                  name="purchase_price"
                  min="0"
                  step="1000"
                  value={formData.purchase_price || ''}
                  onChange={handleChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="450000"
                />
              </div>

              <div>
                <label htmlFor="purchase_date" className="block text-sm font-medium text-gray-700">
                  Purchase Date
                </label>
                <input
                  type="date"
                  id="purchase_date"
                  name="purchase_date"
                  value={formData.purchase_date || ''}
                  onChange={handleChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="is_rented"
                name="is_rented"
                checked={formData.is_rented}
                onChange={handleChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="is_rented" className="ml-2 block text-sm text-gray-900">
                Property is currently rented
              </label>
            </div>

            {formData.is_rented && (
              <div>
                <label htmlFor="monthly_rent" className="block text-sm font-medium text-gray-700">
                  Monthly Rent ($)
                </label>
                <input
                  type="number"
                  id="monthly_rent"
                  name="monthly_rent"
                  min="0"
                  step="100"
                  value={formData.monthly_rent || ''}
                  onChange={handleChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="2500"
                />
              </div>
            )}

            <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mt-4">
              <p className="text-sm text-blue-700">
                💡 <strong>Tip:</strong> You can skip these fields and we'll estimate values based on
                your property's location and characteristics.
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            {[1, 2, 3, 4].map((step) => (
              <div
                key={step}
                className={`flex items-center ${step < 4 ? 'flex-1' : ''}`}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                    step <= currentStep
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {step}
                </div>
                {step < 4 && (
                  <div
                    className={`flex-1 h-1 mx-2 ${
                      step < currentStep ? 'bg-blue-600' : 'bg-gray-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between text-xs text-gray-600">
            <span>Address</span>
            <span>Property Type</span>
            <span>Size & Year</span>
            <span>Financial</span>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white shadow rounded-lg p-8">
          {error && (
            <div className="mb-6 rounded-md bg-red-50 p-4">
              <div className="text-sm text-red-800">{error}</div>
            </div>
          )}

          {renderStep()}

          {/* Navigation Buttons */}
          <div className="mt-8 flex justify-between">
            <button
              type="button"
              onClick={handleBack}
              disabled={currentStep === 1}
              className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Back
            </button>

            {currentStep < 4 ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isLoading}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Creating...' : 'Complete'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
