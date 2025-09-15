'use client';

import { useState } from 'react';
import Header from '@/components/Header';
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle } from 'lucide-react';
import { Property } from '@/types/property';

export default function UploadPage() {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<{
    success: boolean;
    message: string;
    properties?: Property[];
  } | null>(null);

  const handleFileUpload = async (file: File) => {
    console.log('Starting file upload:', file.name, file.type, file.size);
    setIsUploading(true);
    setUploadResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      console.log('Sending request to /api/upload');
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      console.log('Response status:', response.status);
      const result = await response.json();
      console.log('Response data:', result);
      
      if (response.ok) {
        setUploadResult({
          success: true,
          message: `Successfully processed ${result.properties?.length || 0} properties from ${result.totalRows} rows`,
          properties: result.properties
        });
        
        // Store in localStorage for now
        localStorage.setItem('uploadedProperties', JSON.stringify(result.properties));
        console.log('Saved properties to localStorage');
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
    
    const excelFile = files.find(file => 
      file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
      file.type === 'application/vnd.ms-excel' ||
      file.name.toLowerCase().endsWith('.xlsx') ||
      file.name.toLowerCase().endsWith('.xls')
    );

    if (excelFile) {
      console.log('Excel file found:', excelFile.name);
      handleFileUpload(excelFile);
    } else {
      setUploadResult({
        success: false,
        message: 'Please upload an Excel file (.xlsx or .xls)'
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

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Upload Property Data
          </h1>
          <p className="text-gray-600">
            Upload an Excel file containing commercial property information.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Expected Excel Format</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left">Column</th>
                  <th className="px-3 py-2 text-left">Description</th>
                  <th className="px-3 py-2 text-left">Example</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <tr><td className="px-3 py-2 font-mono">Property Name</td><td className="px-3 py-2">Property/building name</td><td className="px-3 py-2">Corporate Center Plaza</td></tr>
                <tr><td className="px-3 py-2 font-mono">Address</td><td className="px-3 py-2">Street address</td><td className="px-3 py-2">123 Business Blvd</td></tr>
                <tr><td className="px-3 py-2 font-mono">City</td><td className="px-3 py-2">City</td><td className="px-3 py-2">San Francisco</td></tr>
                <tr><td className="px-3 py-2 font-mono">State</td><td className="px-3 py-2">State</td><td className="px-3 py-2">CA</td></tr>
                <tr><td className="px-3 py-2 font-mono">Property Type</td><td className="px-3 py-2">Office, Retail, Industrial, etc.</td><td className="px-3 py-2">Office</td></tr>
                <tr><td className="px-3 py-2 font-mono">Building Class</td><td className="px-3 py-2">Class A, B, or C</td><td className="px-3 py-2">Class A</td></tr>
                <tr><td className="px-3 py-2 font-mono">Total SF</td><td className="px-3 py-2">Total square feet</td><td className="px-3 py-2">50000</td></tr>
                <tr><td className="px-3 py-2 font-mono">Available SF</td><td className="px-3 py-2">Available space</td><td className="px-3 py-2">12000</td></tr>
                <tr><td className="px-3 py-2 font-mono">Lease Rate</td><td className="px-3 py-2">Rate per SF per year</td><td className="px-3 py-2">65.00</td></tr>
              </tbody>
            </table>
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
              <h3 className="text-lg font-medium text-gray-900 mb-2">Processing...</h3>
              <p className="text-gray-600">Please wait while we process your Excel file</p>
            </div>
          ) : (
            <>
              <FileSpreadsheet className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Upload Excel File
              </h3>
              <p className="text-gray-600 mb-4">
                Drag and drop your Excel file here, or click to browse
              </p>
              
              <label className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer">
                <Upload className="h-4 w-4 mr-2" />
                Choose File
                <input
                  type="file"
                  className="hidden"
                  accept=".xlsx,.xls"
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
            
            {uploadResult.success && uploadResult.properties && (
              <div className="mt-4">
                <a
                  href="/"
                  className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                >
                  View Properties
                </a>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}