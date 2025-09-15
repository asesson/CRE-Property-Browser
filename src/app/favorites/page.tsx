'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import PropertyCard from '@/components/PropertyCard';
import ExportButton from '@/components/ExportButton';
import { Property } from '@/types/property';
import { Heart } from 'lucide-react';

export default function FavoritesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [favoriteProperties, setFavoriteProperties] = useState<Property[]>([]);

  useEffect(() => {
    // Load properties from localStorage
    const uploadedProperties = localStorage.getItem('uploadedProperties');
    if (uploadedProperties) {
      try {
        setProperties(JSON.parse(uploadedProperties));
      } catch (error) {
        console.error('Error loading properties:', error);
      }
    }

    // Load favorites from localStorage
    const savedFavorites = localStorage.getItem('favorites');
    if (savedFavorites) {
      try {
        setFavorites(JSON.parse(savedFavorites));
      } catch (error) {
        console.error('Error loading favorites:', error);
      }
    }
  }, []);

  useEffect(() => {
    // Filter properties to show only favorites
    const favProps = properties.filter(property => favorites.includes(property.id));
    setFavoriteProperties(favProps);
  }, [properties, favorites]);

  const toggleFavorite = (propertyId: string) => {
    const newFavorites = favorites.filter(id => id !== propertyId);
    setFavorites(newFavorites);
    localStorage.setItem('favorites', JSON.stringify(newFavorites));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <Heart className="h-6 w-6 text-red-600 fill-current" />
                <h1 className="text-2xl font-bold text-gray-900">
                  Favorite Properties
                </h1>
              </div>
              <p className="text-gray-600">
                {favoriteProperties.length} {favoriteProperties.length === 1 ? 'property' : 'properties'} saved
              </p>
            </div>
            {favoriteProperties.length > 0 && (
              <ExportButton 
                properties={properties} 
                favorites={favorites} 
                fileName="favorite-properties" 
              />
            )}
          </div>
        </div>

        {favoriteProperties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favoriteProperties.map(property => (
              <PropertyCard
                key={property.id}
                property={property}
                isFavorite={true}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Heart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No favorites yet
            </h3>
            <p className="text-gray-500 mb-4">
              Start browsing properties and click the heart icon to save your favorites.
            </p>
            <a
              href="/"
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Browse Properties
            </a>
          </div>
        )}
      </main>
    </div>
  );
}