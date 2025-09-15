'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import { Property } from '@/types/property';
import { 
  ArrowLeft, 
  Heart, 
  MapPin, 
  Building, 
  Car, 
  Calendar,
  Square,
  DollarSign,
  Users,
  Wifi,
  Coffee,
  Dumbbell,
  Shield,
  Phone,
  Mail,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';

export default function PropertyDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [property, setProperty] = useState<Property | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  useEffect(() => {
    // Load properties and find the specific one
    const uploadedProperties = localStorage.getItem('uploadedProperties');
    if (uploadedProperties) {
      try {
        const properties: Property[] = JSON.parse(uploadedProperties);
        const found = properties.find(p => p.id === params.id);
        setProperty(found || null);
      } catch (error) {
        console.error('Error loading property:', error);
      }
    }

    // Load favorites
    const savedFavorites = localStorage.getItem('favorites');
    if (savedFavorites) {
      try {
        setFavorites(JSON.parse(savedFavorites));
      } catch (error) {
        console.error('Error loading favorites:', error);
      }
    }

    setLoading(false);
  }, [params.id]);

  const toggleFavorite = () => {
    if (!property) return;
    
    const newFavorites = favorites.includes(property.id)
      ? favorites.filter(id => id !== property.id)
      : [...favorites, property.id];
    
    setFavorites(newFavorites);
    localStorage.setItem('favorites', JSON.stringify(newFavorites));
  };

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

  const openLightbox = (index: number) => {
    setCurrentImageIndex(index);
    setIsLightboxOpen(true);
  };

  const closeLightbox = () => {
    setIsLightboxOpen(false);
  };

  const nextImage = () => {
    if (property?.images) {
      setCurrentImageIndex((prev) => 
        prev === property.images!.length - 1 ? 0 : prev + 1
      );
    }
  };

  const prevImage = () => {
    if (property?.images) {
      setCurrentImageIndex((prev) => 
        prev === 0 ? property.images!.length - 1 : prev - 1
      );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
            <div className="h-64 bg-gray-200 rounded mb-6"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-5/6"></div>
              </div>
              <div>
                <div className="h-32 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Property Not Found
            </h1>
            <p className="text-gray-600 mb-6">
              The property you're looking for doesn't exist or has been removed.
            </p>
            <button
              onClick={() => router.push('/')}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Properties
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isFavorite = favorites.includes(property.id);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </button>

          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {property.name}
              </h1>
              <div className="flex items-center text-gray-600">
                <MapPin className="h-5 w-5 mr-2" />
                <span className="text-lg">
                  {property.address}, {property.city}, {property.state} {property.zipCode}
                </span>
              </div>
            </div>

            <button
              onClick={toggleFavorite}
              className={`p-3 rounded-full transition-colors ${
                isFavorite
                  ? 'text-red-600 bg-red-50 hover:bg-red-100'
                  : 'text-gray-400 hover:text-red-600 hover:bg-red-50'
              }`}
            >
              <Heart className={`h-6 w-6 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {/* Image Gallery */}
        {property.images && property.images.length > 0 && (
          <div className="mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4 text-gray-700">Property Images</h2>
              
              {/* Main Image */}
              <div className="mb-4">
                <div 
                  className="h-96 bg-gray-200 rounded-lg overflow-hidden cursor-pointer"
                  onClick={() => openLightbox(0)}
                >
                  <img
                    src={`/property-images/${property.primaryImage || property.images[0]}`}
                    alt={`${property.name} - Main View`}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </div>

              {/* Thumbnail Strip */}
              {property.images.length > 1 && (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
                  {property.images.slice(0, 6).map((image, index) => (
                    <div
                      key={index}
                      className="h-20 bg-gray-200 rounded overflow-hidden cursor-pointer border-2 border-transparent hover:border-blue-500 transition-colors"
                      onClick={() => openLightbox(index)}
                    >
                      <img
                        src={`/property-images/${image}`}
                        alt={`${property.name} - View ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                  {property.images.length > 6 && (
                    <div 
                      className="h-20 bg-gray-100 rounded flex items-center justify-center cursor-pointer hover:bg-gray-200 transition-colors"
                      onClick={() => openLightbox(6)}
                    >
                      <span className="text-sm text-gray-600">+{property.images.length - 6} more</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Property Overview */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4 text-gray-700">Property Overview</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="flex items-center space-x-2">
                  <Building className="h-5 w-5 text-blue-600" />
                  <div>
                    <div className="text-sm text-gray-600">Type</div>
                    <div className="font-semibold text-gray-700">{property.propertyType}</div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Square className="h-5 w-5 text-blue-600" />
                  <div>
                    <div className="text-sm text-gray-600">Class</div>
                    <div className="font-semibold text-gray-700">{property.buildingClass}</div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Car className="h-5 w-5 text-blue-600" />
                  <div>
                    <div className="text-sm text-gray-600">Parking</div>
                    <div className="font-semibold text-gray-700">{property.parkingRatio}:1000</div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5 text-blue-600" />
                  <div>
                    <div className="text-sm text-gray-600">Built</div>
                    <div className="font-semibold text-gray-700">{property.yearBuilt}</div>
                  </div>
                </div>
              </div>
              
              {property.description && (
                <div>
                  <h3 className="font-semibold mb-2">Description</h3>
                  <p className="text-gray-700">{property.description}</p>
                </div>
              )}
            </div>

            {/* Space Details */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4 text-gray-700">Space Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-3 text-gray-700">Square Footage</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Building:</span>
                      <span className="font-semibold text-gray-700">{formatSquareFeet(property.totalSquareFeet)} SF</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Available:</span>
                      <span className="font-semibold text-green-600">{formatSquareFeet(property.availableSquareFeet)} SF</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Floors:</span>
                      <span className="font-semibold text-gray-700">{property.floors}</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-3 text-gray-700">Parking</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Spaces:</span>
                      <span className="font-semibold text-gray-700">{property.parkingSpaces}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Ratio:</span>
                      <span className="font-semibold text-gray-700">{property.parkingRatio} per 1,000 SF</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Sample Amenities */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4 text-gray-700">Building Amenities</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="flex items-center space-x-2 text-gray-700">
                  <Wifi className="h-5 w-5 text-blue-600" />
                  <span>High-Speed Internet</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-700">
                  <Coffee className="h-5 w-5 text-blue-600" />
                  <span>On-site Cafe</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-700">
                  <Dumbbell className="h-5 w-5 text-blue-600" />
                  <span>Fitness Center</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-700">
                  <Shield className="h-5 w-5 text-blue-600" />
                  <span>24/7 Security</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-700">
                  <Users className="h-5 w-5 text-blue-600" />
                  <span>Conference Rooms</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-700">
                  <Car className="h-5 w-5 text-blue-600" />
                  <span>Covered Parking</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Lease Information */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4 text-gray-700">Lease Information</h2>
              <div className="space-y-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-sm text-gray-600 mb-1">Lease Rate</div>
                  <div className="text-2xl font-bold text-blue-600">
                    {formatCurrency(property.leaseRate / 12)}
                  </div>
                  <div className="text-sm text-gray-600">per SF per month</div>
                </div>
                
                {property.camCharges && (
                  <div className="flex justify-between py-2 border-b border-gray-200">
                    <span className="text-gray-600">CAM Charges:</span>
                    <span className="font-semibold text-gray-700">{formatCurrency(property.camCharges)}/SF</span>
                  </div>
                )}
                
                <div className="flex justify-between py-2">
                  <span className="text-gray-600">Available Space:</span>
                  <span className="font-semibold text-green-600">
                    {formatSquareFeet(property.availableSquareFeet)} SF
                  </span>
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4 text-gray-700">Contact Information</h2>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Users className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-700">{property.contactName || 'Leasing Agent'}</span>
                </div>
                {property.contactPhone && (
                  <div className="flex items-center space-x-3">
                    <Phone className="h-5 w-5 text-gray-400" />
                    <a 
                      href={`tel:${property.contactPhone}`}
                      className="text-blue-600 hover:underline cursor-pointer"
                    >
                      {property.contactPhone}
                    </a>
                  </div>
                )}
                <div className="flex items-center space-x-3">
                  <Mail className="h-5 w-5 text-gray-400" />
                  <span className="text-blue-600 hover:underline cursor-pointer">
                    info@example.com
                  </span>
                </div>
              </div>
              
              <button className="w-full mt-6 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors">
                Request Tour
              </button>
              <button className="w-full mt-2 border border-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-50 transition-colors">
                Get More Information
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Lightbox Modal */}
      {isLightboxOpen && property?.images && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center">
          <div className="relative max-w-5xl max-h-5xl w-full h-full flex items-center justify-center p-4">
            {/* Close Button */}
            <button
              onClick={closeLightbox}
              className="absolute top-4 right-4 z-10 p-2 bg-white bg-opacity-20 rounded-full hover:bg-opacity-30 transition-colors"
            >
              <X className="h-6 w-6 text-white" />
            </button>

            {/* Navigation Buttons */}
            {property.images.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 p-2 bg-white bg-opacity-20 rounded-full hover:bg-opacity-30 transition-colors"
                >
                  <ChevronLeft className="h-8 w-8 text-white" />
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 p-2 bg-white bg-opacity-20 rounded-full hover:bg-opacity-30 transition-colors"
                >
                  <ChevronRight className="h-8 w-8 text-white" />
                </button>
              </>
            )}

            {/* Main Image */}
            <img
              src={`/property-images/${property.images[currentImageIndex]}`}
              alt={`${property.name} - View ${currentImageIndex + 1}`}
              className="max-w-full max-h-full object-contain"
            />

            {/* Image Counter */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 px-4 py-2 bg-white bg-opacity-20 rounded-full">
              <span className="text-white text-sm">
                {currentImageIndex + 1} of {property.images.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}