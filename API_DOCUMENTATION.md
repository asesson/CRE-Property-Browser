# API Documentation

## Overview

The Commercial Property Browser API provides endpoints for uploading property data and processing PDF documents containing property images. All endpoints use standard HTTP methods and return JSON responses.

## Base URL
```
http://localhost:3000/api
```

## Authentication
Currently, the API does not require authentication. In a production environment, implement proper authentication and authorization.

## Endpoints

### 1. Upload Property Data

#### `POST /api/upload`

Upload and process Excel files containing commercial property information.

**Request**

- **Method**: POST
- **Content-Type**: multipart/form-data
- **Body**: FormData with file field

```typescript
// Request body
FormData {
  file: File // Excel file (.xlsx or .xls)
}
```

**Example Request**
```javascript
const formData = new FormData();
formData.append('file', excelFile);

const response = await fetch('/api/upload', {
  method: 'POST',
  body: formData,
});
```

**Response**

```typescript
// Success Response (200)
{
  message: string;           // "Successfully processed X properties from Y rows"
  properties: Property[];    // Array of parsed property objects
  totalRows: number;        // Total number of rows in Excel file
  validRows: number;        // Number of valid properties extracted
}

// Error Response (400/500)
{
  error: string;            // Error description
}
```

**Property Object Structure**
```typescript
interface Property {
  id: string;                    // Auto-generated ID
  name: string;                  // Property name
  address: string;               // Street address
  city: string;                  // City
  state: string;                 // State/Province
  zipCode: string;               // ZIP/Postal code
  propertyType: PropertyType;    // 'Office' | 'Retail' | 'Industrial' | 'Flex Space' | 'Medical'
  buildingClass: BuildingClass;  // 'Class A' | 'Class B' | 'Class C'
  totalSquareFeet: number;       // Total building square footage
  availableSquareFeet: number;   // Available space
  leaseRate: number;             // Rate per SF per year
  camCharges?: number;           // Common Area Maintenance charges
  parkingSpaces: number;         // Number of parking spaces
  parkingRatio: number;          // Parking spaces per 1000 SF
  yearBuilt: number;             // Year of construction
  floors: number;                // Number of floors
  description?: string;          // Property description
  images?: string[];             // Array of image URLs
  contactName?: string;          // Contact person name
  contactPhone?: string;         // Contact phone number
}
```

**Expected Excel Columns**

The API accepts various column name formats. Here are the primary and alternative column names:

| Data Field | Primary Column | Alternative Columns |
|------------|----------------|-------------------|
| Property Name | `Property Name` | `Building Name`, `Name`, `Property` |
| Address | `Property Address` | `Address`, `Street Address`, `Location` |
| City | `City` | |
| State | `State` | |
| ZIP Code | `Zip` | `Zip Code`, `ZIP` |
| Property Type | `Property Type` | `PropertyType`, `Type`, `Building Type` |
| Building Class | `Building Class` | `Class` |
| Total SF | `Rentable Building Area` | `Total Square Feet`, `Total SF`, `Building SF` |
| Available SF | `Total Available Space (SF)` | `Available Square Feet`, `Available SF` |
| Lease Rate | `Average Weighted Rent` | `Lease Rate`, `Rate`, `$/SF/Year` |
| Parking Spaces | `Number Of Parking Spaces` | `Parking Spaces`, `Parking` |
| Parking Ratio | `Parking Ratio` | `Parking/1000 SF` |
| Year Built | `Year Built` | `Built`, `Construction Year` |
| Floors | `Number Of Stories` | `Floors`, `Stories` |
| Contact Name | `Leasing Company Contact` | `Contact Name`, `Contact` |
| Contact Phone | `Leasing Company Phone` | `Contact Phone`, `Phone` |

**Error Codes**
- `400 Bad Request`: No file uploaded or invalid file format
- `500 Internal Server Error`: Processing error (corrupted file, parsing issues)

---

### 2. Upload PDF Images

#### `POST /api/upload-images`

Upload PDF documents containing property images for extraction and matching.

**Request**

- **Method**: POST
- **Content-Type**: multipart/form-data
- **Body**: FormData with pdf field
- **File Size Limit**: 50MB maximum

```typescript
// Request body
FormData {
  pdf: File // PDF file only
}
```

**Example Request**
```javascript
const formData = new FormData();
formData.append('pdf', pdfFile);

const response = await fetch('/api/upload-images', {
  method: 'POST',
  body: formData,
});
```

**Response**

```typescript
// Success Response (200)
{
  success: boolean;                    // true
  message: string;                     // "Successfully processed X PDF pages"
  images: ProcessedImage[];            // Extracted images with matching info
  addresses: ExtractedAddress[];       // Found addresses
  totalPages: number;                  // Number of PDF pages processed
  matchedCount: number;                // Automatically matched images
  unmatchedCount: number;              // Images without matches
  reviewRequiredCount: number;         // Images requiring manual review
  processingTime: number;              // Processing time in milliseconds
}

// Error Response (400/500)
{
  success: boolean;                    // false
  error: string;                       // Error description
  details?: string;                    // Additional error details (dev mode only)
}
```

**ProcessedImage Object**
```typescript
interface ProcessedImage {
  id: string;                          // Unique image identifier
  filename: string;                    // Generated filename
  thumbnail: string;                   // Thumbnail filename
  pageNumber: number;                  // Source PDF page
  imageIndex: number;                  // Position on page (0-based)
  boundingBox?: {                      // Image location on page
    x: number;
    y: number;
    width: number;
    height: number;
  };
  ocrText?: string;                    // Extracted text from OCR
  confidence: number;                  // Extraction confidence (0-1)
  propertyMatch?: PropertyMatch;       // Matched property information
  reviewRequired: boolean;             // Whether manual review is needed
  alternativeMatches?: PropertyMatch[]; // Alternative property matches
}
```

**PropertyMatch Object**
```typescript
interface PropertyMatch {
  propertyId: string;                  // Matched property ID
  propertyName: string;                // Property name
  propertyAddress: string;             // Full property address
  confidence: number;                  // Match confidence (0-1)
  matchType: 'address' | 'name' | 'fuzzy' | 'manual'; // Match method
  matchedText: string;                 // Text that triggered the match
}
```

**ExtractedAddress Object**
```typescript
interface ExtractedAddress {
  text: string;                        // Raw address text
  pageNumber: number;                  // Source PDF page
  coordinates?: {                      // Location on page
    x: number;
    y: number;
  };
  confidence: number;                  // Detection confidence (0-1)
  associatedImageId?: string;          // Linked image ID
  propertyMatch?: PropertyMatch;       // Matched property
  normalizedAddress: string;           // Standardized address format
}
```

**Error Codes**
- `400 Bad Request`: 
  - No file uploaded
  - File size exceeds 50MB limit
  - Invalid file type (non-PDF)
- `500 Internal Server Error`: 
  - PDF processing failure
  - OCR processing timeout
  - Memory issues with large files

**Security Features**
- File size validation (50MB limit)
- MIME type checking (PDF only)
- Filename sanitization (prevents path traversal)
- Secure file storage in designated directory

---

## Error Handling

### Standard Error Response Format
```typescript
{
  error: string;                       // Human-readable error message
  code?: string;                       // Error code for programmatic handling
  details?: any;                       // Additional error context (dev mode)
}
```

### Common Error Scenarios

#### File Upload Errors
```typescript
// No file provided
{
  error: "No file uploaded",
  code: "MISSING_FILE"
}

// Invalid file type
{
  error: "Invalid file type. Only PDF files are allowed.",
  code: "INVALID_FILE_TYPE"
}

// File too large
{
  error: "File size too large. Maximum allowed: 50MB",
  code: "FILE_TOO_LARGE"
}
```

#### Processing Errors
```typescript
// Excel parsing error
{
  error: "Failed to process Excel file. Please check the format.",
  code: "EXCEL_PARSE_ERROR"
}

// PDF processing error
{
  error: "PDF processing failed: Invalid PDF structure",
  code: "PDF_PROCESSING_ERROR"
}

// OCR timeout
{
  error: "OCR processing timed out. Please try with a smaller file.",
  code: "OCR_TIMEOUT"
}
```

## Rate Limiting

Currently, no rate limiting is implemented. For production deployment, consider:
- Request rate limits per IP
- File upload frequency limits
- Concurrent processing limits

## File Storage

**Upload Directory**: `/public/property-images/`
**File Naming**: `{batchId}_{pageNumber}_{imageIndex}.jpg`
**Thumbnails**: `{batchId}_{pageNumber}_{imageIndex}_thumb.jpg`

**Example Files**:
```
public/property-images/
├── 1694123456789_p1_i0.jpg          # Full-size image
├── 1694123456789_p1_i0_thumb.jpg    # Thumbnail
├── 1694123456789_p1_i1.jpg
└── 1694123456789_p1_i1_thumb.jpg
```

## Performance Considerations

### PDF Processing Performance
- **Small PDFs (< 5MB)**: ~2-5 seconds
- **Medium PDFs (5-20MB)**: ~10-30 seconds  
- **Large PDFs (20-50MB)**: ~60-300 seconds

### Optimization Tips
1. **Reduce PDF size** before upload when possible
2. **Use high-quality PDFs** for better OCR results
3. **Avoid concurrent uploads** of large files
4. **Monitor memory usage** during processing

### Memory Usage
- **PDF Conversion**: ~50-100MB per page
- **OCR Processing**: ~20-50MB per image
- **Peak Usage**: Can reach 500MB+ for large documents

## Testing the API

### Test Excel Upload
```bash
curl -X POST \
  http://localhost:3000/api/upload \
  -H "Content-Type: multipart/form-data" \
  -F "file=@sample_properties.xlsx"
```

### Test PDF Upload
```bash
curl -X POST \
  http://localhost:3000/api/upload-images \
  -H "Content-Type: multipart/form-data" \
  -F "pdf=@property_brochure.pdf"
```

### Sample Response Validation
```javascript
// Validate successful Excel upload
const response = await fetch('/api/upload', {
  method: 'POST',
  body: formData
});

const data = await response.json();

if (data.properties && data.properties.length > 0) {
  console.log(`Successfully processed ${data.properties.length} properties`);
} else {
  console.error('No properties were processed');
}
```

## Integration Examples

### React Component Integration
```typescript
// Excel upload component
const uploadExcel = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  
  try {
    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    
    // Handle success
    setProperties(result.properties);
    setMessage(`Processed ${result.validRows} properties`);
    
  } catch (error) {
    console.error('Upload failed:', error);
    setError(error.message);
  }
};
```

### PDF Processing Integration
```typescript
// PDF upload with progress tracking
const uploadPDF = async (file: File, onProgress?: (progress: number) => void) => {
  const formData = new FormData();
  formData.append('pdf', file);
  
  try {
    const response = await fetch('/api/upload-images', {
      method: 'POST',
      body: formData,
    });
    
    const result = await response.json();
    
    if (result.success) {
      // Handle successful processing
      setImages(result.images);
      setReviewRequired(result.reviewRequiredCount > 0);
    } else {
      throw new Error(result.error);
    }
    
  } catch (error) {
    console.error('PDF processing failed:', error);
    throw error;
  }
};
```

This documentation provides comprehensive information for developers to integrate with and maintain the API endpoints.