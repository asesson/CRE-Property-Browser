import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { PDFProcessor } from '@/services/pdfProcessor';
import { PropertyMatcher } from '@/services/propertyMatcher';
import { Property } from '@/types/property';

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB limit for PDF files
const ALLOWED_MIME_TYPES = ['application/pdf'];

interface ProcessingResponse {
  success: boolean;
  message: string;
  images?: ProcessedImage[];
  addresses?: any[];
  totalPages?: number;
  matchedCount?: number;
  unmatchedCount?: number;
  reviewRequiredCount?: number;
  processingTime?: number;
  error?: string;
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.formData();
    const file = data.get('pdf') as File;

    // Security validation
    if (!file) {
      return NextResponse.json({ error: 'No PDF file uploaded' }, { status: 400 });
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ 
        error: `File size too large. Maximum allowed: ${MAX_FILE_SIZE / (1024 * 1024)}MB` 
      }, { status: 400 });
    }

    // Validate file type
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json({ 
        error: 'Invalid file type. Only PDF files are allowed.' 
      }, { status: 400 });
    }

    // Validate filename to prevent path traversal
    const sanitizedFilename = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    if (sanitizedFilename !== file.name) {
      console.warn('Filename was sanitized:', file.name, '->', sanitizedFilename);
    }

    console.log('Processing PDF:', sanitizedFilename, file.size, 'bytes');

    // Create unique identifier for this upload batch
    const batchId = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const uploadDir = path.resolve(process.cwd(), 'public', 'property-images');
    
    // Ensure directory exists with restricted permissions
    await fs.mkdir(uploadDir, { recursive: true, mode: 0o755 });

    // Convert file to buffer for processing
    const fileBuffer = Buffer.from(await file.arrayBuffer());
    
    // Initialize PDF processor
    const pdfProcessor = new PDFProcessor(uploadDir, batchId);
    
    // Process the PDF
    const pdfResult = await pdfProcessor.processPDF(fileBuffer);
    console.log(`PDF processed: ${pdfResult.images.length} images, ${pdfResult.addresses.length} addresses found`);

    // Load existing properties for matching
    const properties = await loadExistingProperties();
    
    // Initialize property matcher
    const propertyMatcher = new PropertyMatcher(properties);
    
    // Match images and addresses to properties
    const matchingResult = await propertyMatcher.matchImagesAndAddresses(
      pdfResult.images,
      pdfResult.addresses
    );

    console.log(`Matching complete: ${matchingResult.matchedCount} matched, ${matchingResult.reviewRequiredCount} need review`);

    return NextResponse.json({
      success: true,
      message: `Successfully processed ${pdfResult.totalPages} PDF pages`,
      images: matchingResult.images,
      addresses: matchingResult.addresses,
      totalPages: pdfResult.totalPages,
      matchedCount: matchingResult.matchedCount,
      unmatchedCount: matchingResult.unmatchedCount,
      reviewRequiredCount: matchingResult.reviewRequiredCount,
      processingTime: pdfResult.processingTime
    });

  } catch (error) {
    console.error('PDF processing error:', error);
    
    // Return appropriate error message based on error type
    const errorMessage = error instanceof Error 
      ? error.message 
      : 'Failed to process PDF file. Please try again.';
    
    return NextResponse.json(
      { 
        success: false,
        error: errorMessage,
        details: process.env.NODE_ENV === 'development' ? String(error) : undefined
      },
      { status: 500 }
    );
  }
}


// Load existing properties (in production, this would come from a database)
async function loadExistingProperties(): Promise<Property[]> {
  try {
    // In a real application, this would query your database
    // For now, we'll return the sample properties that match the Excel data structure
    const sampleProperties: Property[] = [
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
    
    return sampleProperties;
  } catch (error) {
    console.error('Error loading properties:', error);
    return [];
  }
}

