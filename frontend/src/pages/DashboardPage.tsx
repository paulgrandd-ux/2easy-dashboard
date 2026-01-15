import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { useNavigate, Link } from 'react-router-dom';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';

interface Property {
  id: string;
  address: {
    street: string;
    city: string;
    postal_code: string;
    country: string;
  };
  property_type: string;
  bedrooms?: number;
  bathrooms?: number;
  usable_area_sqm: number;
  construction_year: number;
  purchase_price?: number;
  is_rented: boolean;
  monthly_rent?: number;
  created_at: string;
}

export const DashboardPage = () => {
  const { session } = useAuthStore();
  const navigate = useNavigate();
  const [properties, setProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      if (!session?.access_token) {
        throw new Error('Not authenticated');
      }

      const response = await fetch('http://localhost:3001/api/v1/properties', {
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch properties');
      }

      setProperties(data.data || []);
    } catch (err: any) {
      console.error('Error fetching properties:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900">My Properties</h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage and view insights for all your properties
          </p>
        </div>

        {error && (
          <div className="rounded-md bg-red-50 p-4">
            <div className="text-sm text-red-800">{error}</div>
          </div>
        )}

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading properties...</p>
          </div>
        ) : properties.length === 0 ? (
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="px-4 py-12 sm:p-12 text-center">
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No properties</h3>
              <p className="mt-1 text-sm text-gray-500">
                Get started by adding your first property.
              </p>
              <div className="mt-6">
                <Link
                  to="/onboarding"
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                >
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                  Add Your First Property
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {properties.map((property) => (
              <div
                key={property.id}
                className="bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => navigate(`/property/${property.id}`)}
              >
                <div className="px-4 py-5 sm:p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">
                      {property.property_type === 'apartment' && '🏢'}
                      {property.property_type === 'house' && '🏠'}
                      {property.property_type === 'commercial' && '🏪'}
                    </span>
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        property.is_rented
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {property.is_rented ? 'Rented' : 'Vacant'}
                    </span>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 truncate">
                    {property.address.street}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {property.address.city}, {property.address.postal_code}
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-4 text-sm text-gray-600">
                    <div>
                      <span className="font-medium">{property.usable_area_sqm} m²</span>
                    </div>
                    {property.bedrooms && (
                      <div>
                        <span className="font-medium">
                          {property.bedrooms} bed, {property.bathrooms} bath
                        </span>
                      </div>
                    )}
                  </div>
                  {property.monthly_rent && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <p className="text-sm text-gray-600">Monthly Rent</p>
                      <p className="text-lg font-semibold text-gray-900">
                        ${property.monthly_rent.toLocaleString()}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
