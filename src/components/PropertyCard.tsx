'use client';

import { Property } from '@/types/property';
import { Heart, MapPin, Building, Car, Calendar } from 'lucide-react';
import Link from 'next/link';

interface PropertyCardProps {
  property: Property;
  isFavorite?: boolean;
  onToggleFavorite?: (propertyId: string) => void;
}

export default function PropertyCard({
  property,
  isFavorite = false,
  onToggleFavorite
}: PropertyCardProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const formatSquareFeet = (sqft: number) => {
    return new Intl.NumberFormat('en-US').format(sqft);
  };

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow">
      {/* Property Image */}
      {property.primaryImage && (
        <div className="h-48 bg-gray-200 overflow-hidden">
          <img
            src={`/property-images/${property.primaryImage}`}
            alt={property.name}
            className="w-full h-full object-cover"
          />
        </div>
      )}
      
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              {property.name}
            </h3>
            <div className="flex items-center text-gray-600 text-sm">
              <MapPin className="h-4 w-4 mr-1" />
              <span>{property.city}, {property.state}</span>
            </div>
          </div>
          <button
            onClick={() => onToggleFavorite?.(property.id)}
            className={`p-2 rounded-full transition-colors ${
              isFavorite
                ? 'text-red-600 bg-red-50 hover:bg-red-100'
                : 'text-gray-400 hover:text-red-600 hover:bg-red-50'
            }`}
          >
            <Heart className={`h-5 w-5 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="flex items-center text-sm text-gray-600">
            <Building className="h-4 w-4 mr-2" />
            <span>{property.propertyType}</span>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <span className="font-medium">{property.buildingClass}</span>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <Car className="h-4 w-4 mr-2" />
            <span>{property.parkingRatio}:1000 ratio</span>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <Calendar className="h-4 w-4 mr-2" />
            <span>Built {property.yearBuilt}</span>
          </div>
        </div>

        <div className="border-t pt-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-600">Total SF:</span>
            <span className="font-semibold text-gray-900">{formatSquareFeet(property.totalSquareFeet)}</span>
          </div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-600">Available SF:</span>
            <span className="font-semibold text-green-600">
              {formatSquareFeet(property.availableSquareFeet)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Lease Rate:</span>
            <span className="text-lg font-bold text-blue-600">
              {formatCurrency(property.leaseRate / 12)}/SF/Month
            </span>
          </div>
        </div>

        <div className="mt-4">
          <Link
            href={`/property/${property.id}`}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors text-center block"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}