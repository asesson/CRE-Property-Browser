'use client';

import { useState } from 'react';
import Header from '@/components/Header';
import ImageReviewPanel from '@/components/ImageReviewPanel';
import { Upload, FileText, AlertCircle, CheckCircle, Image, MapPin, Clock } from 'lucide-react';
import { ProcessedImage, ExtractedAddress } from '@/services/propertyMatcher';
import { Property } from '@/types/property';

interface UploadResult {
  success: boolean;
  message: string;
  images?: ProcessedImage[];
  addresses?: ExtractedAddress[];
  totalPages?: number;
  matchedCount?: number;
  unmatchedCount?: number;
  reviewRequiredCount?: number;
  processingTime?: number;
  error?: string;
}

export default function UploadImagesPage() {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null);
  const [processedImages, setProcessedImages] = useState<ProcessedImage[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [showReview, setShowReview] = useState(false);

  const handleFileUpload = async (file: File) => {
    console.log('Starting PDF upload:', file.name, file.type, file.size);
    setIsUploading(true);
    setUploadResult(null);
    setProcessedImages([]);

    const formData = new FormData();
    formData.append('pdf', file);

    try {
      console.log('Sending request to /api/upload-images');
      const response = await fetch('/api/upload-images', {
        method: 'POST',
        body: formData,
      });

      console.log('Response status:', response.status);
      const result = await response.json();
      console.log('Response data:', result);
      
      if (response.ok && result.success) {
        setUploadResult({
          success: true,
          message: result.message,
          images: result.images,
          addresses: result.addresses,
          totalPages: result.totalPages,
          matchedCount: result.matchedCount,
          unmatchedCount: result.unmatchedCount,
          reviewRequiredCount: result.reviewRequiredCount,
          processingTime: result.processingTime
        });
        
        setProcessedImages(result.images || []);
        // Load properties for review interface
        await loadProperties();
        setShowReview(true);
        console.log('Images processed successfully');
      } else {
        setUploadResult({
          success: false,
          message: result.error || 'Upload failed'
        });
      }
    } catch (error) {
      console.error('Upload error:', error);
      setUploadResult({
        success: false,
        message: `Network error: ${error instanceof Error ? error.message : 'Unknown error'}`
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    console.log('Files dropped:', files.map(f => ({ name: f.name, type: f.type, size: f.size })));
    
    const pdfFile = files.find(file => 
      file.type === 'application/pdf' ||
      file.name.toLowerCase().endsWith('.pdf')
    );

    if (pdfFile) {
      console.log('PDF file found:', pdfFile.name);
      handleFileUpload(pdfFile);
    } else {
      setUploadResult({
        success: false,
        message: 'Please upload a PDF file'
      });
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    console.log('File selected:', file ? { name: file.name, type: file.type, size: file.size } : 'none');
    if (file) {
      handleFileUpload(file);
    }
  };

  const loadProperties = async () => {
    try {
      // In a real app, this would fetch from your database
      // For now, we'll use the same mock data from the API
      const mockProperties: Property[] = [
        {
          id: '1',
          name: 'Carlsbad Professional Center',
          address: '2030 Corte Del Nogal',
          city: 'Carlsbad',
          state: 'CA',
          zipCode: '92011-1409',
          propertyType: 'Office',
          buildingClass: 'Class B',
          totalSquareFeet: 11593,
          availableSquareFeet: 11593,
          leaseRate: 21,
          parkingSpaces: 46,
          parkingRatio: 3.96,
          yearBuilt: 2003,
          floors: 1
        },
        {
          id: '2',
          name: 'Corporate Center Plaza',
          address: '123 Business Blvd',
          city: 'San Francisco',
          state: 'CA',
          zipCode: '94105',
          propertyType: 'Office',
          buildingClass: 'Class A',
          totalSquareFeet: 50000,
          availableSquareFeet: 12000,
          leaseRate: 65,
          parkingSpaces: 200,
          parkingRatio: 4.0,
          yearBuilt: 2018,
          floors: 12
        },
        {
          id: '3',
          name: 'Tech Hub Building',
          address: '456 Innovation Way',
          city: 'Austin',
          state: 'TX',
          zipCode: '78701',
          propertyType: 'Office',
          buildingClass: 'Class A',
          totalSquareFeet: 75000,
          availableSquareFeet: 25000,
          leaseRate: 45,
          parkingSpaces: 300,
          parkingRatio: 4.0,
          yearBuilt: 2020,
          floors: 8
        }
      ];
      setProperties(mockProperties);
    } catch (error) {
      console.error('Error loading properties:', error);
    }
  };

  const handleImageMatch = (imageId: string, propertyId: string | null) => {
    setProcessedImages(prev => 
      prev.map(img => {
        if (img.id === imageId) {
          if (propertyId === null) {
            return { ...img, propertyMatch: undefined, reviewRequired: true };
          } else {
            const property = properties.find(p => p.id === propertyId);
            if (property) {
              return {
                ...img,
                propertyMatch: {
                  propertyId: property.id,
                  propertyName: property.name,
                  propertyAddress: `${property.address}, ${property.city}, ${property.state}`,
                  confidence: 1.0,
                  matchType: 'manual' as const,
                  matchedText: 'Manual assignment'
                },
                reviewRequired: false
              };
            }
          }
        }
        return img;
      })
    );
  };

  const handleBatchApproval = () => {
    // Save all matched images to the property records
    console.log('Batch approval - saving all matches');
    // In a real app, this would update your database
    alert('All matches have been approved and saved!');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Upload Property Images
          </h1>
          <p className="text-gray-600">
            Upload a PDF containing property images with addresses. Images will be automatically matched to properties.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">How it works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="flex items-start space-x-3">
              <FileText className="h-5 w-5 text-blue-600 mt-1" />
              <div>
                <h3 className="font-medium">1. Upload PDF</h3>
                <p className="text-gray-600">Upload a PDF containing property images and addresses</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <Image className="h-5 w-5 text-blue-600 mt-1" />
              <div>
                <h3 className="font-medium">2. Extract Images</h3>
                <p className="text-gray-600">We extract images and text from each page</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <MapPin className="h-5 w-5 text-blue-600 mt-1" />
              <div>
                <h3 className="font-medium">3. Match Properties</h3>
                <p className="text-gray-600">AI matches images to properties with manual review</p>
              </div>
            </div>
          </div>
        </div>

        <div
          className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
            isDragOver
              ? 'border-blue-400 bg-blue-50'
              : 'border-gray-300 hover:border-gray-400'
          } ${isUploading ? 'opacity-75 pointer-events-none' : ''}`}
          onDrop={handleDrop}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
        >
          {isUploading ? (
            <div className="flex flex-col items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Processing PDF...</h3>
              <p className="text-gray-600">Extracting images and matching to properties</p>
            </div>
          ) : (
            <>
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Upload PDF with Property Images
              </h3>
              <p className="text-gray-600 mb-4">
                Drag and drop your PDF file here, or click to browse
              </p>
              
              <label className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer">
                <Upload className="h-4 w-4 mr-2" />
                Choose PDF File
                <input
                  type="file"
                  className="hidden"
                  accept=".pdf"
                  onChange={handleFileInput}
                  disabled={isUploading}
                />
              </label>
            </>
          )}
        </div>

        {uploadResult && (
          <div className={`mt-6 p-4 rounded-lg ${
            uploadResult.success 
              ? 'bg-green-50 border border-green-200' 
              : 'bg-red-50 border border-red-200'
          }`}>
            <div className="flex items-center">
              {uploadResult.success ? (
                <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
              ) : (
                <AlertCircle className="h-5 w-5 text-red-600 mr-2" />
              )}
              <span className={`font-medium ${
                uploadResult.success ? 'text-green-800' : 'text-red-800'
              }`}>
                {uploadResult.message}
              </span>
            </div>
            
            {uploadResult.success && (
              <div className="mt-3 space-y-1 text-sm text-green-700">
                <div className="flex items-center justify-between">
                  <span>Total images processed:</span>
                  <span className="font-medium">{uploadResult.images?.length || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Automatically matched:</span>
                  <span className="font-medium">{uploadResult.matchedCount || 0}</span>
                </div>
                {uploadResult.reviewRequiredCount && uploadResult.reviewRequiredCount > 0 && (
                  <div className="flex items-center justify-between text-yellow-700">
                    <span>Requiring review:</span>
                    <span className="font-medium">{uploadResult.reviewRequiredCount}</span>
                  </div>
                )}
                {uploadResult.processingTime && (
                  <div className="flex items-center justify-between text-gray-600">
                    <Clock className="h-3 w-3 mr-1" />
                    <span>Processing time:</span>
                    <span className="font-medium">{Math.round(uploadResult.processingTime / 1000)}s</span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {showReview && processedImages.length > 0 && (
          <div className="mt-8">
            <ImageReviewPanel
              images={processedImages}
              properties={properties}
              onImageMatch={handleImageMatch}
              onBatchApproval={handleBatchApproval}
            />
          </div>
        )}
      </main>
    </div>
  );
}