'use client';

import { Property } from '@/types/property';
import { Download } from 'lucide-react';

interface ExportButtonProps {
  properties: Property[];
  favorites: string[];
  fileName?: string;
}

export default function ExportButton({ properties, favorites, fileName = 'properties' }: ExportButtonProps) {
  const exportToCSV = () => {
    const favoriteProperties = properties.filter(p => favorites.includes(p.id));
    
    if (favoriteProperties.length === 0) {
      alert('No favorite properties to export');
      return;
    }

    // CSV headers
    const headers = [
      'Property Name',
      'Address', 
      'City',
      'State',
      'Property Type',
      'Building Class',
      'Total SF',
      'Available SF',
      'Lease Rate ($/SF/Year)',
      'CAM Charges',
      'Parking Spaces',
      'Parking Ratio',
      'Year Built',
      'Floors',
      'Description'
    ];

    // Convert properties to CSV rows
    const rows = favoriteProperties.map(property => [
      `"${property.name}"`,
      `"${property.address}"`,
      `"${property.city}"`,
      `"${property.state}"`,
      `"${property.propertyType}"`,
      `"${property.buildingClass}"`,
      property.totalSquareFeet,
      property.availableSquareFeet,
      property.leaseRate,
      property.camCharges || '',
      property.parkingSpaces,
      property.parkingRatio,
      property.yearBuilt,
      property.floors,
      `"${(property.description || '').replace(/"/g, '""')}"`
    ]);

    // Combine headers and rows
    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');

    // Create and download file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${fileName}-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToPDF = () => {
    const favoriteProperties = properties.filter(p => favorites.includes(p.id));
    
    if (favoriteProperties.length === 0) {
      alert('No favorite properties to export');
      return;
    }

    // Create HTML content for PDF
    const htmlContent = `
      <html>
        <head>
          <title>Property Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; color: #333; }
            .header { border-bottom: 2px solid #2563eb; padding-bottom: 10px; margin-bottom: 20px; }
            .property { page-break-inside: avoid; margin-bottom: 30px; border: 1px solid #e5e7eb; padding: 20px; border-radius: 8px; }
            .property-header { background-color: #f8fafc; padding: 15px; margin: -20px -20px 20px -20px; border-radius: 8px 8px 0 0; }
            .property-title { font-size: 20px; font-weight: bold; color: #1e40af; margin-bottom: 5px; }
            .property-address { color: #6b7280; font-size: 16px; }
            .details-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0; }
            .detail-group h4 { margin: 0 0 10px 0; color: #374151; font-size: 14px; font-weight: bold; }
            .detail-item { margin: 5px 0; display: flex; justify-content: space-between; }
            .detail-label { color: #6b7280; }
            .detail-value { font-weight: 600; }
            .lease-rate { font-size: 18px; color: #2563eb; font-weight: bold; text-align: center; background-color: #eff6ff; padding: 10px; border-radius: 4px; }
            .description { margin-top: 15px; padding: 15px; background-color: #f9fafb; border-radius: 4px; }
            @media print { .property { page-break-inside: avoid; } }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Commercial Property Report</h1>
            <p>Generated on ${new Date().toLocaleDateString()} • ${favoriteProperties.length} Properties</p>
          </div>
          
          ${favoriteProperties.map(property => `
            <div class="property">
              <div class="property-header">
                <div class="property-title">${property.name}</div>
                <div class="property-address">${property.address}, ${property.city}, ${property.state} ${property.zipCode}</div>
              </div>
              
              <div class="lease-rate">
                $${property.leaseRate.toFixed(2)} per SF per year
              </div>
              
              <div class="details-grid">
                <div class="detail-group">
                  <h4>Property Details</h4>
                  <div class="detail-item">
                    <span class="detail-label">Type:</span>
                    <span class="detail-value">${property.propertyType}</span>
                  </div>
                  <div class="detail-item">
                    <span class="detail-label">Class:</span>
                    <span class="detail-value">${property.buildingClass}</span>
                  </div>
                  <div class="detail-item">
                    <span class="detail-label">Year Built:</span>
                    <span class="detail-value">${property.yearBuilt}</span>
                  </div>
                  <div class="detail-item">
                    <span class="detail-label">Floors:</span>
                    <span class="detail-value">${property.floors}</span>
                  </div>
                </div>
                
                <div class="detail-group">
                  <h4>Space Information</h4>
                  <div class="detail-item">
                    <span class="detail-label">Total SF:</span>
                    <span class="detail-value">${property.totalSquareFeet.toLocaleString()}</span>
                  </div>
                  <div class="detail-item">
                    <span class="detail-label">Available SF:</span>
                    <span class="detail-value">${property.availableSquareFeet.toLocaleString()}</span>
                  </div>
                  <div class="detail-item">
                    <span class="detail-label">Parking Spaces:</span>
                    <span class="detail-value">${property.parkingSpaces}</span>
                  </div>
                  <div class="detail-item">
                    <span class="detail-label">Parking Ratio:</span>
                    <span class="detail-value">${property.parkingRatio}:1000</span>
                  </div>
                </div>
              </div>
              
              ${property.description ? `
                <div class="description">
                  <h4>Description</h4>
                  <p>${property.description}</p>
                </div>
              ` : ''}
            </div>
          `).join('')}
        </body>
      </html>
    `;

    // Open in new window for printing
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      
      // Wait for content to load then print
      printWindow.onload = () => {
        setTimeout(() => {
          printWindow.print();
        }, 250);
      };
    }
  };

  return (
    <div className="flex space-x-2">
      <button
        onClick={exportToCSV}
        className="inline-flex items-center px-3 py-2 bg-green-600 text-white text-sm rounded-md hover:bg-green-700 transition-colors"
      >
        <Download className="h-4 w-4 mr-1" />
        Export CSV
      </button>
      <button
        onClick={exportToPDF}
        className="inline-flex items-center px-3 py-2 bg-red-600 text-white text-sm rounded-md hover:bg-red-700 transition-colors"
      >
        <Download className="h-4 w-4 mr-1" />
        Export PDF
      </button>
    </div>
  );
}