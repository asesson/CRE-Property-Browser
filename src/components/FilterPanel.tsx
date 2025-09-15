'use client';

import { PropertyFilters, PropertyType, BuildingClass } from '@/types/property';
import { Filter, X } from 'lucide-react';
import { useState } from 'react';

interface FilterPanelProps {
  filters: PropertyFilters;
  onFiltersChange: (filters: PropertyFilters) => void;
}

export default function FilterPanel({ filters, onFiltersChange }: FilterPanelProps) {
  const [isOpen, setIsOpen] = useState(false);

  const propertyTypes: PropertyType[] = ['Office', 'Retail', 'Industrial', 'Flex Space', 'Medical'];
  const buildingClasses: BuildingClass[] = ['Class A', 'Class B', 'Class C'];

  const handleFilterChange = (key: keyof PropertyFilters, value: any) => {
    onFiltersChange({
      ...filters,
      [key]: value
    });
  };

  const clearFilters = () => {
    onFiltersChange({});
  };

  const getActiveFilterCount = () => {
    return Object.keys(filters).filter(key => {
      const value = filters[key as keyof PropertyFilters];
      return value !== undefined && value !== null && 
             (Array.isArray(value) ? value.length > 0 : true);
    }).length;
  };

  return (
    <div className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-4">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center space-x-2 text-gray-700 hover:text-blue-600"
          >
            <Filter className="h-5 w-5" />
            <span className="font-medium">Filters</span>
            {getActiveFilterCount() > 0 && (
              <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                {getActiveFilterCount()}
              </span>
            )}
          </button>

          {isOpen && (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Property Type
                </label>
                <div className="space-y-1">
                  {propertyTypes.map(type => (
                    <label key={type} className="flex items-center">
                      <input
                        type="checkbox"
                        className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                        checked={filters.propertyType?.includes(type) || false}
                        onChange={(e) => {
                          const current = filters.propertyType || [];
                          const updated = e.target.checked
                            ? [...current, type]
                            : current.filter(t => t !== type);
                          handleFilterChange('propertyType', updated.length > 0 ? updated : undefined);
                        }}
                      />
                      <span className="ml-2 text-sm text-gray-700">{type}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Building Class
                </label>
                <div className="space-y-1">
                  {buildingClasses.map(cls => (
                    <label key={cls} className="flex items-center">
                      <input
                        type="checkbox"
                        className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                        checked={filters.buildingClass?.includes(cls) || false}
                        onChange={(e) => {
                          const current = filters.buildingClass || [];
                          const updated = e.target.checked
                            ? [...current, cls]
                            : current.filter(c => c !== cls);
                          handleFilterChange('buildingClass', updated.length > 0 ? updated : undefined);
                        }}
                      />
                      <span className="ml-2 text-sm text-gray-700">{cls}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Square Footage
                </label>
                <div className="space-y-2">
                  <input
                    type="number"
                    placeholder="Min SF"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                    value={filters.minSquareFeet || ''}
                    onChange={(e) => handleFilterChange('minSquareFeet', e.target.value ? parseInt(e.target.value) : undefined)}
                  />
                  <input
                    type="number"
                    placeholder="Max SF"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                    value={filters.maxSquareFeet || ''}
                    onChange={(e) => handleFilterChange('maxSquareFeet', e.target.value ? parseInt(e.target.value) : undefined)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Lease Rate ($/SF/Month)
                </label>
                <div className="space-y-2">
                  <input
                    type="number"
                    placeholder="Min Rate"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                    value={filters.minLeaseRate || ''}
                    onChange={(e) => handleFilterChange('minLeaseRate', e.target.value ? parseFloat(e.target.value) : undefined)}
                  />
                  <input
                    type="number"
                    placeholder="Max Rate"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                    value={filters.maxLeaseRate || ''}
                    onChange={(e) => handleFilterChange('maxLeaseRate', e.target.value ? parseFloat(e.target.value) : undefined)}
                  />
                </div>
              </div>

              <div className="md:col-span-2 lg:col-span-4 flex justify-end space-x-2 pt-4 border-t">
                <button
                  onClick={clearFilters}
                  className="flex items-center space-x-1 px-3 py-2 text-gray-600 hover:text-gray-800"
                >
                  <X className="h-4 w-4" />
                  <span>Clear All</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}