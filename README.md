# Commercial Property Browser

A modern web application for managing commercial property data with intelligent PDF processing and property matching capabilities.

## Features

### 🏢 Property Management
- **Excel Data Import**: Upload and process commercial property data from Excel spreadsheets
- **Advanced Search & Filtering**: Multi-field search with fuzzy matching
- **Property Details**: Comprehensive property information display
- **Favorites System**: Save and manage favorite properties
- **Export Functionality**: Export filtered properties to CSV

### 📄 PDF Image Processing
- **Intelligent Image Extraction**: Extract property images from PDF brochures
- **OCR Text Recognition**: Convert scanned text to searchable data using Tesseract.js
- **Spatial Analysis**: Associate addresses with nearby images on the same page
- **Property Matching**: AI-powered matching with manual review interface
- **Batch Processing**: Handle multiple properties per PDF page

### 👥 Collaboration
- **Team Workspaces**: Collaborate with team members on property research
- **Real-time Updates**: Share discoveries and insights
- **Activity Tracking**: Monitor team activity and progress

### 🔒 Security
- **File Upload Validation**: Size limits, type checking, and sanitization
- **Path Traversal Protection**: Secure file handling
- **Input Validation**: Comprehensive data validation throughout the system

## Quick Start

### Prerequisites
- Node.js 18 or higher
- npm or yarn

### Installation
```bash
# Clone the repository
git clone <repository-url>
cd commercial-property-browser

# Install dependencies
npm install

# Start development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to access the application.

## Documentation

### For Developers
- **[Developer Guide](./DEVELOPER_GUIDE.md)** - Complete development setup, architecture, and troubleshooting
- **[API Documentation](./API_DOCUMENTATION.md)** - Detailed API endpoints and integration examples
- **[PDF Processing System](./PDF_PROCESSING_SYSTEM.md)** - Technical overview of PDF image extraction

### Key Components

#### Excel Upload (`/upload`)
Upload Excel files containing property data. Supports various column formats and provides data validation.

**Expected Excel Format:**
- Property Name, Address, City, State
- Property Type, Building Class
- Square footage, lease rates, parking information
- Contact details

#### PDF Image Processing (`/upload-images`)
Upload PDF property brochures to extract images and match them to existing properties.

**Process:**
1. Convert PDF pages to high-resolution images
2. Segment pages into individual property sections
3. Perform OCR on each section
4. Extract addresses using pattern matching
5. Match images to properties with confidence scoring
6. Provide manual review interface for uncertain matches

#### Property Browser (`/`)
Browse, search, and filter properties with advanced filtering options.

**Features:**
- Multi-field search (name, address, city, type)
- Property type and building class filters
- Square footage and lease rate ranges
- Favorites management
- Property detail views

## Architecture

```
Frontend (Next.js)
├── Pages (App Router)
├── Components (React)
├── Services (Business Logic)
└── Types (TypeScript)

Backend (API Routes)
├── /api/upload (Excel processing)
├── /api/upload-images (PDF processing)
└── Services (PDF, Property Matching)

Data Flow
├── File Upload → API Processing → Data Storage → UI Display
├── PDF Processing → Image Extraction → OCR → Property Matching
└── User Interaction → State Management → UI Updates
```

## Technology Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **PDF Processing**: pdf2pic, pdf-parse
- **OCR**: tesseract.js
- **Image Processing**: sharp
- **Search**: fuse.js (fuzzy search)
- **Icons**: lucide-react

## File Structure

```
src/
├── app/                     # Next.js pages and API routes
│   ├── api/                # API endpoints
│   ├── components/         # Reusable UI components
│   ├── services/           # Business logic services
│   └── types/              # TypeScript definitions
├── public/                 # Static assets
└── docs/                   # Documentation
```

## Usage Examples

### Upload Property Data
```javascript
// Upload Excel file
const formData = new FormData();
formData.append('file', excelFile);

const response = await fetch('/api/upload', {
  method: 'POST',
  body: formData,
});

const result = await response.json();
// Returns: { properties: Property[], totalRows: number, validRows: number }
```

### Process PDF Images
```javascript
// Upload PDF for image extraction
const formData = new FormData();
formData.append('pdf', pdfFile);

const response = await fetch('/api/upload-images', {
  method: 'POST',
  body: formData,
});

const result = await response.json();
// Returns: { images: ProcessedImage[], addresses: ExtractedAddress[], matchedCount: number }
```

## Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

### Environment Variables
Create a `.env.local` file for local development:
```env
# Add any environment-specific variables here
NODE_ENV=development
```

### Adding New Features

1. **New Property Fields**
   - Update `src/types/property.ts`
   - Modify Excel parser in `src/app/api/upload/route.ts`
   - Update UI components to display new fields

2. **New Filters**
   - Extend `PropertyFilters` interface
   - Update filter logic in main page component
   - Add UI controls in `FilterPanel`

3. **PDF Processing Improvements**
   - Modify `src/services/pdfProcessor.ts`
   - Update image extraction algorithms
   - Enhance address pattern recognition

## Security Considerations

### File Upload Security
- File size limits (10MB Excel, 50MB PDF)
- MIME type validation
- Filename sanitization
- Path traversal prevention

### Input Validation
- All user inputs validated
- XSS prevention through React escaping
- SQL injection prevention (when database added)

### Data Protection
- No sensitive data logged
- Secure file storage
- Input sanitization

## Performance

### PDF Processing
- **Small files (< 5MB)**: 2-5 seconds
- **Medium files (5-20MB)**: 10-30 seconds
- **Large files (20-50MB)**: 60-300 seconds

### Optimization
- Image thumbnails for faster loading
- Lazy loading for large datasets
- Memory management for PDF processing
- Progressive enhancement for mobile

## Troubleshooting

### Common Issues

**PDF Processing Fails**
- Check file size (50MB limit)
- Verify PDF is not corrupted
- Monitor memory usage during processing

**Poor Image Matching**
- Improve OCR quality by increasing PDF resolution
- Add more address patterns for your data format
- Adjust confidence thresholds in matching algorithm

**TypeScript Errors**
- Check import paths
- Verify type definitions
- Avoid `any` types

### Debug Mode
Set `NODE_ENV=development` to enable:
- Detailed error messages
- Console logging
- Development tools

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes with proper documentation
4. Add tests if applicable
5. Submit a pull request

### Code Style
- Use TypeScript for type safety
- Follow existing naming conventions
- Add JSDoc comments for complex functions
- Write self-documenting code
- Keep functions small and focused

## Deployment

### Production Build
```bash
npm run build
npm start
```

### Environment Setup
- Configure environment variables
- Set up file storage
- Configure security headers
- Enable HTTPS

### Monitoring
- Monitor memory usage during PDF processing
- Track API response times
- Monitor file upload success rates
- Set up error logging

## License

This project is proprietary. All rights reserved.

## Support

For technical support or questions:
1. Check the [Developer Guide](./DEVELOPER_GUIDE.md)
2. Review [API Documentation](./API_DOCUMENTATION.md)
3. Search existing issues
4. Create a detailed bug report with reproduction steps

---

**Version**: 1.0.0
**Last Updated**: 2024
**Node Version**: 18+
