'use client';

import { useState } from 'react';
import { ProcessedImage, PropertyMatch } from '@/services/propertyMatcher';
import { Property } from '@/types/property';
import { Check, X, Eye, AlertCircle, Search } from 'lucide-react';

interface ImageReviewPanelProps {
  images: ProcessedImage[];
  properties: Property[];
  onImageMatch: (imageId: string, propertyId: string | null) => void;
  onBatchApproval: () => void;
}

export default function ImageReviewPanel({
  images,
  properties,
  onImageMatch,
  onBatchApproval
}: ImageReviewPanelProps) {
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllImages, setShowAllImages] = useState(false);

  const reviewRequiredImages = images.filter(img => img.reviewRequired);
  const imagesToShow = showAllImages ? images : reviewRequiredImages;
  const selectedImage = imagesToShow.find(img => img.id === selectedImageId);

  const filteredProperties = properties.filter(property =>
    searchQuery === '' || 
    property.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    property.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
    property.city.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600';
    if (confidence >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getConfidenceBadge = (confidence: number) => {
    if (confidence >= 0.8) return 'bg-green-100 text-green-800';
    if (confidence >= 0.6) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Image Review</h2>
          <p className="text-gray-600">
            {reviewRequiredImages.length} images need review • {images.length} total images processed
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={showAllImages}
              onChange={(e) => setShowAllImages(e.target.checked)}
              className="mr-2"
            />
            <span className="text-sm text-gray-700">Show all images</span>
          </label>
          
          {reviewRequiredImages.length === 0 && (
            <button
              onClick={onBatchApproval}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 flex items-center"
            >
              <Check className="h-4 w-4 mr-2" />
              Approve All
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Image List Panel */}
        <div className="space-y-4">
          <h3 className="font-medium text-gray-900">
            {showAllImages ? 'All Images' : 'Images Requiring Review'}
          </h3>
          
          <div className="max-h-96 overflow-y-auto space-y-3">
            {imagesToShow.map((image) => (
              <div
                key={image.id}
                className={`border rounded-lg p-3 cursor-pointer transition-colors ${
                  selectedImageId === image.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setSelectedImageId(image.id)}
              >
                <div className="flex items-start space-x-3">
                  <img
                    src={`/property-images/${image.thumbnail}`}
                    alt={`Extracted image ${image.imageIndex}`}
                    className="w-16 h-12 object-cover rounded"
                  />
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-900">
                        Page {image.pageNumber}, Image {image.imageIndex + 1}
                      </span>
                      {image.reviewRequired && (
                        <AlertCircle className="h-4 w-4 text-yellow-500" />
                      )}
                    </div>
                    
                    {image.propertyMatch ? (
                      <div className="mt-1">
                        <p className="text-sm text-gray-700">{image.propertyMatch.propertyName}</p>
                        <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getConfidenceBadge(image.propertyMatch.confidence)}`}>
                          {Math.round(image.propertyMatch.confidence * 100)}% confidence
                        </span>
                      </div>
                    ) : (
                      <p className="text-sm text-red-600 mt-1">No match found</p>
                    )}
                    
                    {image.ocrText && (
                      <p className="text-xs text-gray-500 mt-1 truncate">
                        OCR: {image.ocrText}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Detail Panel */}
        <div className="space-y-4">
          {selectedImage ? (
            <>
              <div className="border rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">Image Details</h4>
                
                <div className="aspect-w-4 aspect-h-3 mb-4">
                  <img
                    src={`/property-images/${selectedImage.filename}`}
                    alt={`Page ${selectedImage.pageNumber}, Image ${selectedImage.imageIndex}`}
                    className="w-full h-48 object-contain bg-gray-50 rounded"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Page:</span>
                    <span className="ml-2 font-medium">{selectedImage.pageNumber}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Position:</span>
                    <span className="ml-2 font-medium">Image {selectedImage.imageIndex + 1}</span>
                  </div>
                </div>
                
                {selectedImage.ocrText && (
                  <div className="mt-4">
                    <h5 className="text-sm font-medium text-gray-700 mb-2">Extracted Text:</h5>
                    <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                      {selectedImage.ocrText}
                    </p>
                  </div>
                )}
              </div>

              {/* Current Match */}
              {selectedImage.propertyMatch && (
                <div className="border rounded-lg p-4 bg-green-50">
                  <h4 className="font-medium text-gray-900 mb-2">Current Match</h4>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{selectedImage.propertyMatch.propertyName}</p>
                      <p className="text-sm text-gray-600">{selectedImage.propertyMatch.propertyAddress}</p>
                      <span className={`text-sm ${getConfidenceColor(selectedImage.propertyMatch.confidence)}`}>
                        {Math.round(selectedImage.propertyMatch.confidence * 100)}% confidence
                      </span>
                    </div>
                    <button
                      onClick={() => onImageMatch(selectedImage.id, null)}
                      className="text-red-600 hover:text-red-700"
                      title="Remove match"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Alternative Matches */}
              {selectedImage.alternativeMatches && selectedImage.alternativeMatches.length > 0 && (
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-3">Suggested Matches</h4>
                  <div className="space-y-2">
                    {selectedImage.alternativeMatches.map((match, index) => (
                      <div
                        key={`${match.propertyId}-${index}`}
                        className="flex items-center justify-between p-2 bg-gray-50 rounded cursor-pointer hover:bg-gray-100"
                        onClick={() => onImageMatch(selectedImage.id, match.propertyId)}
                      >
                        <div className="flex-1">
                          <p className="text-sm font-medium">{match.propertyName}</p>
                          <p className="text-xs text-gray-600">{match.propertyAddress}</p>
                        </div>
                        <div className="flex items-center">
                          <span className={`text-xs ${getConfidenceColor(match.confidence)} mr-2`}>
                            {Math.round(match.confidence * 100)}%
                          </span>
                          <Check className="h-4 w-4 text-green-600" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Property Search */}
              <div className="border rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">Search Properties</h4>
                
                <div className="relative mb-3">
                  <Search className="h-4 w-4 absolute left-3 top-3 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search properties..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div className="max-h-64 overflow-y-auto space-y-2">
                  {filteredProperties.map((property) => (
                    <div
                      key={property.id}
                      className="p-2 bg-gray-50 rounded cursor-pointer hover:bg-gray-100"
                      onClick={() => onImageMatch(selectedImage.id, property.id)}
                    >
                      <p className="text-sm font-medium">{property.name}</p>
                      <p className="text-xs text-gray-600">
                        {property.address}, {property.city}, {property.state}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <Eye className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Select an image to review its details and matches</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}