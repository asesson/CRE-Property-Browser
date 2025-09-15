'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import FilterPanel from '@/components/FilterPanel';
import PropertyCard from '@/components/PropertyCard';
import SearchBar from '@/components/SearchBar';
import ExportButton from '@/components/ExportButton';
import { Property, PropertyFilters } from '@/types/property';

// Mock data for demonstration
const mockProperties: Property[] = [
  {
    id: '1',
    name: 'Corporate Center Plaza',
    address: '123 Business Blvd',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94105',
    propertyType: 'Office',
    buildingClass: 'Class A',
    totalSquareFeet: 50000,
    availableSquareFeet: 12000,
    leaseRate: 65.00,
    camCharges: 8.50,
    parkingSpaces: 200,
    parkingRatio: 4.0,
    yearBuilt: 2018,
    floors: 12,
    description: 'Premier office space in the heart of downtown',
    primaryImage: 'sample_building_1.jpg', // Sample image
    images: ['sample_building_1.jpg', 'sample_interior_1.jpg']
  },
  {
    id: '2',
    name: 'Tech Hub Building',
    address: '456 Innovation Way',
    city: 'Austin',
    state: 'TX',
    zipCode: '78701',
    propertyType: 'Office',
    buildingClass: 'Class A',
    totalSquareFeet: 75000,
    availableSquareFeet: 25000,
    leaseRate: 45.00,
    parkingSpaces: 300,
    parkingRatio: 4.0,
    yearBuilt: 2020,
    floors: 8,
    description: 'Modern office space with tech amenities',
    primaryImage: 'sample_building_2.jpg', // Sample image
    images: ['sample_building_2.jpg', 'sample_interior_2.jpg']
  }
];

export default function Home() {
  const [properties, setProperties] = useState<Property[]>(mockProperties);
  const [filters, setFilters] = useState<PropertyFilters>({});
  const [favorites, setFavorites] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    // Load uploaded properties from localStorage
    const uploadedProperties = localStorage.getItem('uploadedProperties');
    if (uploadedProperties) {
      try {
        const parsed = JSON.parse(uploadedProperties);
        setProperties(parsed);
      } catch (error) {
        console.error('Error loading uploaded properties:', error);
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

  const filteredProperties = properties.filter(property => {
    // Apply filters
    if (filters.propertyType && !filters.propertyType.includes(property.propertyType)) return false;
    if (filters.buildingClass && !filters.buildingClass.includes(property.buildingClass)) return false;
    if (filters.minSquareFeet && property.availableSquareFeet < filters.minSquareFeet) return false;
    if (filters.maxSquareFeet && property.availableSquareFeet > filters.maxSquareFeet) return false;
    if (filters.minLeaseRate && (property.leaseRate / 12) < filters.minLeaseRate) return false;
    if (filters.maxLeaseRate && (property.leaseRate / 12) > filters.maxLeaseRate) return false;
    
    // Apply search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        property.name.toLowerCase().includes(query) ||
        property.city.toLowerCase().includes(query) ||
        property.state.toLowerCase().includes(query) ||
        property.address.toLowerCase().includes(query) ||
        property.propertyType.toLowerCase().includes(query) ||
        (property.description || '').toLowerCase().includes(query)
      );
    }
    
    return true;
  });

  const toggleFavorite = (propertyId: string) => {
    const newFavorites = favorites.includes(propertyId)
      ? favorites.filter(id => id !== propertyId)
      : [...favorites, propertyId];
    
    setFavorites(newFavorites);
    localStorage.setItem('favorites', JSON.stringify(newFavorites));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <FilterPanel filters={filters} onFiltersChange={setFilters} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <SearchBar 
          onSearch={setSearchQuery} 
          placeholder="Search by name, city, address, or property type..." 
        />
        
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Commercial Properties
            </h1>
            <p className="text-gray-600">
              {filteredProperties.length} properties available
            </p>
          </div>
          {favorites.length > 0 && (
            <ExportButton 
              properties={properties} 
              favorites={favorites} 
              fileName="selected-properties" 
            />
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProperties.map(property => (
            <PropertyCard
              key={property.id}
              property={property}
              isFavorite={favorites.includes(property.id)}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>

        {filteredProperties.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">
              No properties match your current filters.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
