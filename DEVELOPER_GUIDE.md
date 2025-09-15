# Commercial Property Browser - Developer Guide

## Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Setup & Installation](#setup--installation)
4. [File Structure](#file-structure)
5. [Core Features](#core-features)
6. [API Documentation](#api-documentation)
7. [Component Documentation](#component-documentation)
8. [Data Flow](#data-flow)
9. [Troubleshooting](#troubleshooting)
10. [Common Tasks](#common-tasks)

## Project Overview

A Next.js-based commercial property browser that allows users to:
- Upload and browse property data via Excel files
- Extract images from PDF property reports with OCR
- Match images to properties automatically with manual review
- Search, filter, and favorite properties
- Collaborate with team members

### Tech Stack
- **Framework**: Next.js 15.5.3 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **PDF Processing**: pdf2pic, pdf-parse
- **OCR**: tesseract.js
- **Image Processing**: sharp
- **Search**: fuse.js
- **Icons**: lucide-react

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   API Routes    │    │   Services      │
│                 │    │                 │    │                 │
│ - Pages         │◄──►│ - /api/upload   │◄──►│ - PDFProcessor  │
│ - Components    │    │ - /api/upload-  │    │ - PropertyMatch │
│ - Contexts      │    │   images        │    │ - TypeDefs      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   State Mgmt    │    │   File System   │    │   External APIs │
│                 │    │                 │    │                 │
│ - localStorage  │    │ - /public       │    │ - OCR Service   │
│ - React State   │    │ - /uploads      │    │ - PDF Parser    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Setup & Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Git

### Installation Steps

```bash
# 1. Clone repository
git clone <repository-url>
cd commercial-property-browser

# 2. Install dependencies
npm install

# 3. Create environment file (optional)
cp .env.example .env.local

# 4. Start development server
npm run dev
```

### Available Scripts
- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint checks

## File Structure

```
src/
├── app/                          # Next.js App Router pages
│   ├── api/                      # API endpoints
│   │   ├── upload/              # Excel upload endpoint
│   │   └── upload-images/       # PDF image upload endpoint
│   ├── favorites/               # Favorites page
│   ├── property/[id]/           # Dynamic property detail page
│   ├── team/                    # Team collaboration page
│   ├── upload/                  # Excel upload page
│   ├── upload-images/           # PDF upload page
│   ├── layout.tsx               # Root layout
│   └── page.tsx                 # Home page
├── components/                   # Reusable UI components
│   ├── ExportButton.tsx         # CSV export functionality
│   ├── FilterPanel.tsx          # Property filtering
│   ├── Header.tsx               # Navigation header
│   ├── ImageReviewPanel.tsx     # PDF image review interface
│   ├── PropertyCard.tsx         # Property display card
│   └── SearchBar.tsx            # Search input component
├── contexts/                     # React Context providers
│   └── CollaborationContext.tsx # Team collaboration state
├── services/                     # Business logic services
│   ├── pdfProcessor.ts          # PDF extraction service
│   └── propertyMatcher.ts       # Property matching algorithms
└── types/                        # TypeScript type definitions
    └── property.ts              # Property-related types
```

## Core Features

### 1. Property Data Management
- **Excel Upload**: Parse property data from Excel files
- **Data Storage**: localStorage for demo (production should use database)
- **Search & Filter**: Multi-field search with fuzzy matching
- **Favorites**: User-specific property bookmarking

### 2. PDF Image Processing
- **Image Extraction**: Extract property images from PDF reports
- **OCR Processing**: Convert image text to searchable data
- **Property Matching**: AI-powered matching with manual review
- **Spatial Analysis**: Associate addresses with nearby images

### 3. User Interface
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Interactive Components**: Drag-and-drop, search, filtering
- **Review Interface**: Manual override for uncertain matches
- **Export Capabilities**: CSV export of selected properties

## API Documentation

### POST `/api/upload`
**Purpose**: Upload and process Excel property data

**Request**:
```typescript
FormData {
  file: File // Excel file (.xlsx, .xls)
}
```

**Response**:
```typescript
{
  message: string;           // Success message
  properties: Property[];    // Parsed property data
  totalRows: number;        // Total Excel rows processed
  validRows: number;        // Valid properties extracted
}
```

**Error Codes**:
- `400`: No file uploaded or invalid format
- `500`: Processing error

### POST `/api/upload-images`
**Purpose**: Upload PDF and extract property images

**Request**:
```typescript
FormData {
  pdf: File // PDF file (max 50MB)
}
```

**Response**:
```typescript
{
  success: boolean;
  message: string;
  images: ProcessedImage[];         // Extracted images with metadata
  addresses: ExtractedAddress[];    // Found addresses
  totalPages: number;              // PDF page count
  matchedCount: number;            // Auto-matched images
  unmatchedCount: number;          // Unmatched images
  reviewRequiredCount: number;     // Images needing review
  processingTime: number;          // Processing duration (ms)
}
```

**Security Features**:
- File size validation (50MB limit)
- MIME type checking (PDF only)
- Filename sanitization
- Path traversal prevention

## Component Documentation

### PropertyCard Component
**Purpose**: Display individual property information

**Props**:
```typescript
interface PropertyCardProps {
  property: Property;                    // Property data
  isFavorite?: boolean;                 // Favorite status
  onToggleFavorite?: (id: string) => void; // Favorite toggle handler
}
```

**Features**:
- Property image display
- Key metrics visualization
- Favorite toggle functionality
- Navigation to detail page

### ImageReviewPanel Component
**Purpose**: Manual review interface for PDF image matching

**Props**:
```typescript
interface ImageReviewPanelProps {
  images: ProcessedImage[];              // Images to review
  properties: Property[];               // Available properties
  onImageMatch: (imageId: string, propertyId: string | null) => void;
  onBatchApproval: () => void;         // Approve all matches
}
```

**Features**:
- Image thumbnail display
- Confidence scoring visualization
- Property search and assignment
- Alternative match suggestions
- Batch operations

### FilterPanel Component
**Purpose**: Property filtering interface

**State Management**:
```typescript
interface PropertyFilters {
  propertyType?: PropertyType[];
  buildingClass?: BuildingClass[];
  minSquareFeet?: number;
  maxSquareFeet?: number;
  minLeaseRate?: number;
  maxLeaseRate?: number;
  // ... additional filters
}
```

## Data Flow

### 1. Property Data Flow
```
Excel Upload → API Processing → Property Parsing → localStorage → UI Display
```

### 2. PDF Processing Flow
```
PDF Upload → Security Check → Image Extraction → OCR Processing → 
Address Detection → Property Matching → Review Interface → Final Assignment
```

### 3. Search & Filter Flow
```
User Input → Filter State Update → Property Filtering → UI Re-render
```

## Troubleshooting

### Common Issues

#### 1. PDF Processing Fails
**Symptoms**: 500 error on PDF upload
**Causes**:
- Large file size (>50MB)
- Corrupted PDF
- OCR processing timeout

**Solutions**:
```typescript
// Check file size before upload
if (file.size > MAX_FILE_SIZE) {
  throw new Error('File too large');
}

// Add timeout to OCR processing
const worker = await createWorker();
await worker.loadLanguage('eng', { timeout: 30000 });
```

#### 2. Image Matching Accuracy Issues
**Symptoms**: Poor property matching results
**Causes**:
- Low OCR quality
- Address format variations
- Missing property data

**Solutions**:
```typescript
// Improve OCR quality
const convert = fromBuffer(fileBuffer, {
  density: 600,        // Increase DPI
  quality: 100         // Max quality
});

// Add more address patterns
const addressPatterns = [
  /existing-pattern/gi,
  /new-pattern-for-your-format/gi
];
```

#### 3. TypeScript Errors
**Common Issues**:
- Missing type definitions
- `any` type usage
- Import path errors

**Solutions**:
```typescript
// Define proper interfaces
interface CustomType {
  property: string;
}

// Use proper imports
import type { Property } from '@/types/property';

// Avoid any types
const data: Property[] = [];  // Instead of any[]
```

### Performance Issues

#### 1. Large PDF Processing
**Problem**: Memory issues with large PDFs
**Solution**:
```typescript
// Process pages sequentially instead of parallel
for (const pageNum of Array.from({length: numPages}, (_, i) => i + 1)) {
  await processPage(pageNum);
  // Cleanup after each page
  if (global.gc) global.gc();
}
```

#### 2. Image Loading Performance
**Problem**: Slow image loading
**Solution**:
```typescript
// Use Next.js Image component
import Image from 'next/image';

<Image
  src={imageSrc}
  width={200}
  height={150}
  alt="Property"
  loading="lazy"
  placeholder="blur"
/>
```

## Common Tasks

### Adding New Property Fields

1. **Update Type Definition**:
```typescript
// src/types/property.ts
export interface Property {
  // existing fields...
  newField: string;
}
```

2. **Update Excel Parser**:
```typescript
// src/app/api/upload/route.ts
const newField = String(
  row['New Field Column'] ||
  row['Alternative Column Name'] ||
  ''
);
```

3. **Update UI Components**:
```typescript
// src/components/PropertyCard.tsx
<div className="property-field">
  <span>New Field: {property.newField}</span>
</div>
```

### Adding New Search Filters

1. **Update Filter Interface**:
```typescript
// src/types/property.ts
export interface PropertyFilters {
  // existing filters...
  newFilter?: string[];
}
```

2. **Update Filter Logic**:
```typescript
// src/app/page.tsx
const filteredProperties = properties.filter(property => {
  // existing filters...
  if (filters.newFilter && !filters.newFilter.includes(property.newField)) {
    return false;
  }
  return true;
});
```

3. **Update Filter UI**:
```typescript
// src/components/FilterPanel.tsx
<select 
  value={filters.newFilter}
  onChange={(e) => onFiltersChange({...filters, newFilter: e.target.value})}
>
  {/* filter options */}
</select>
```

### Adding New Image Processing Features

1. **Extend PDFProcessor**:
```typescript
// src/services/pdfProcessor.ts
export class PDFProcessor {
  async newProcessingMethod(image: Buffer): Promise<NewResult> {
    // implementation
  }
}
```

2. **Update Processing Pipeline**:
```typescript
// Add to main processing flow
const newResults = await this.newProcessingMethod(imageBuffer);
```

3. **Update UI to Display Results**:
```typescript
// src/components/ImageReviewPanel.tsx
{newResults && (
  <div className="new-results">
    {/* display new processing results */}
  </div>
)}
```

### Debugging Tips

1. **Enable Detailed Logging**:
```typescript
// Add to API routes
console.log('Processing step:', stepName, data);
```

2. **Check Network Requests**:
```javascript
// In browser console
// Check request payload and response
```

3. **Validate File Processing**:
```typescript
// Add validation at each step
if (!result) {
  throw new Error(`Processing failed at step: ${stepName}`);
}
```

4. **Monitor Memory Usage**:
```typescript
// Add memory monitoring
console.log('Memory usage:', process.memoryUsage());
```

This guide provides a comprehensive overview for developers to understand, modify, and debug the application. Keep this updated as new features are added or architecture changes are made.