// Polyfill DOM APIs for Node.js environment BEFORE importing pdfjs-dist
if (typeof global.DOMMatrix === 'undefined') {
  (global as any).DOMMatrix = class DOMMatrix {
    a: number; b: number; c: number; d: number; e: number; f: number;
    constructor(init?: string | number[]) {
      // Simple identity matrix implementation for server-side use
      this.a = 1; this.b = 0; this.c = 0; this.d = 1; this.e = 0; this.f = 0;
      if (Array.isArray(init)) {
        [this.a, this.b, this.c, this.d, this.e, this.f] = init;
      }
    }
    translate(x: number, y: number) { return new (global as any).DOMMatrix([this.a, this.b, this.c, this.d, this.e + x, this.f + y]); }
    scale(scaleX: number, scaleY = scaleX) { return new (global as any).DOMMatrix([this.a * scaleX, this.b * scaleY, this.c * scaleX, this.d * scaleY, this.e, this.f]); }
  };
}

import pdf from 'pdf-parse';
import { createWorker } from 'tesseract.js';
import sharp from 'sharp';
import { promises as fs } from 'fs';
import path from 'path';
import { createCanvas } from 'canvas';
import * as pdfjs from 'pdfjs-dist';

export interface ExtractedImage {
  id: string;
  filename: string;
  thumbnail: string;
  pageNumber: number;
  imageIndex: number;
  boundingBox?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  ocrText?: string;
  confidence: number;
}

export interface ExtractedAddress {
  text: string;
  pageNumber: number;
  coordinates?: {
    x: number;
    y: number;
  };
  confidence: number;
  associatedImageId?: string;
}

export interface PDFProcessingResult {
  images: ExtractedImage[];
  addresses: ExtractedAddress[];
  totalPages: number;
  processingTime: number;
}

/**
 * PDFProcessor handles the complete pipeline for processing PDF documents
 * containing commercial property images and extracting relevant data.
 * 
 * Key responsibilities:
 * - Convert PDF pages to high-resolution images
 * - Extract text from both PDF text layer and OCR
 * - Detect property addresses using pattern matching
 * - Segment pages into individual property images
 * - Associate addresses with nearby images spatially
 */
export class PDFProcessor {
  private uploadDir: string;  // Directory for storing extracted images
  private batchId: string;    // Unique identifier for this processing batch

  /**
   * @param uploadDir Absolute path to image storage directory
   * @param batchId Unique batch identifier for file naming
   */
  constructor(uploadDir: string, batchId: string) {
    this.uploadDir = uploadDir;
    this.batchId = batchId;
  }

  /**
   * Main processing pipeline for PDF documents
   * 
   * Process flow:
   * 1. Extract text from PDF text layer
   * 2. Convert each page to high-resolution images
   * 3. Segment pages into individual property sections
   * 4. Perform OCR on each image section
   * 5. Extract addresses from both PDF text and OCR
   * 6. Associate addresses with spatially nearby images
   * 
   * @param fileBuffer Raw PDF file buffer
   * @returns Complete processing results with images, addresses, and metadata
   */
  async processPDF(fileBuffer: Buffer): Promise<PDFProcessingResult> {
    const startTime = Date.now();
    
    try {
      // Step 1: Extract embedded text from PDF structure
      // This captures text that's already digitized in the PDF
      const pdfData = await pdf(fileBuffer);
      
      // Step 2: Initialize PDF.js for page-to-image conversion
      // Configure PDF.js worker path for server-side processing
      pdfjs.GlobalWorkerOptions.workerSrc = require.resolve('pdfjs-dist/build/pdf.worker.min.mjs');
      
      // Load PDF document with PDF.js
      const pdfDoc = await pdfjs.getDocument({
        data: fileBuffer,
        standardFontDataUrl: null, // Disable font loading for server-side
      }).promise;

      const images: ExtractedImage[] = [];
      const addresses: ExtractedAddress[] = [];

      // Step 3: Process each page sequentially to manage memory usage
      for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
        console.log(`Processing page ${pageNum}/${pdfDoc.numPages}`);
        
        // Get the page from PDF document
        const page = await pdfDoc.getPage(pageNum);
        
        // Set up canvas for rendering at high resolution
        const scale = 3.0; // High resolution for better OCR
        const viewport = page.getViewport({ scale });
        
        // Convert PDF page to image buffer
        const pageImageBuffer = await this.renderPageToBuffer(page, viewport);
        
        // Extract text specific to this page from PDF.js
        let pageText = '';
        try {
          const textContent = await page.getTextContent();
          pageText = textContent.items
            .filter((item: any) => 'str' in item)
            .map((item: any) => item.str)
            .join(' ');
        } catch (error) {
          console.warn(`Could not extract text from page ${pageNum}:`, error);
          // Fallback to OCR-only processing for this page
          pageText = '';
        }
        
        // Step 4: Find property addresses in the page text
        // Uses multiple regex patterns to catch various address formats
        const pageAddresses = this.extractAddresses(pageText, pageNum);
        addresses.push(...pageAddresses);

        // Step 5: Segment page into individual property image sections
        // Uses grid-based approach to divide page into property sections
        const pageImages = await this.extractImagesFromPage(
          pageImageBuffer, 
          pageNum
        );
        
        // Step 6: Perform OCR on each extracted image section
        // This captures text that might not be in the PDF text layer
        for (const img of pageImages) {
          // Run Tesseract OCR on the extracted image file
          const ocrText = await this.performOCR(
            path.join(this.uploadDir, img.filename)
          );
          img.ocrText = ocrText;
          
          // Extract addresses from OCR text and associate with this image
          const ocrAddresses = this.extractAddresses(ocrText, pageNum);
          // Direct association since OCR text comes from this specific image
          ocrAddresses.forEach(addr => {
            addr.associatedImageId = img.id;
          });
          addresses.push(...ocrAddresses);
        }
        
        images.push(...pageImages);
      }

      // Step 7: Spatial correlation - associate page-level addresses with nearby images
      // This handles addresses found in PDF text that need to be linked to specific images
      this.associateAddressesToImages(images, addresses);

      const processingTime = Date.now() - startTime;
      
      return {
        images,
        addresses,
        totalPages: pdfDoc.numPages,
        processingTime
      };

    } catch (error) {
      console.error('PDF processing error:', error);
      throw new Error(`PDF processing failed: ${error}`);
    }
  }

  /**
   * Extracts individual property images from a full page image
   * 
   * Current implementation uses a grid-based approach assuming a standard
   * property brochure layout. Future improvements could use:
   * - Edge detection to find actual image boundaries
   * - Machine learning to identify property sections
   * - Template matching for known brochure formats
   * 
   * @param pageImageBuffer Full page image as buffer
   * @param pageNumber Source page number for tracking
   * @returns Array of extracted image sections with metadata
   */
  private async extractImagesFromPage(
    pageImageBuffer: Buffer, 
    pageNumber: number
  ): Promise<ExtractedImage[]> {
    const images: ExtractedImage[] = [];
    
    try {
      // Get dimensions of the full page image
      const metadata = await sharp(pageImageBuffer).metadata();
      const pageWidth = metadata.width || 2400;
      const pageHeight = metadata.height || 3200;

      // Grid configuration for typical property brochure layouts
      // Most commercial property PDFs use 2x3 or similar grid layouts
      const gridCols = 2; // 2 columns of properties side-by-side
      const gridRows = 3; // 3 rows of properties vertically
      
      // Calculate dimensions for each grid cell
      const imgWidth = Math.floor(pageWidth / gridCols);
      const imgHeight = Math.floor(pageHeight / gridRows);

      // Process each grid cell as a potential property image
      for (let row = 0; row < gridRows; row++) {
        for (let col = 0; col < gridCols; col++) {
          const imageIndex = row * gridCols + col;  // Linear index for this position
          const x = col * imgWidth;                 // Left edge of crop area
          const y = row * imgHeight;                // Top edge of crop area

          // Generate unique identifiers for this image section
          const imageId = `${this.batchId}_p${pageNumber}_i${imageIndex}`;
          const filename = `${imageId}.jpg`;
          const thumbnailFilename = `${imageId}_thumb.jpg`;

          // Extract the specific section from the full page
          const imageBuffer = await sharp(pageImageBuffer)
            .extract({
              left: x,
              top: y,
              width: imgWidth,
              height: imgHeight
            })
            .jpeg({ quality: 90 })  // High quality for OCR processing
            .toBuffer();

          // Quality check: skip sections that appear to be blank or mostly white
          // This helps avoid processing empty grid cells
          const stats = await sharp(imageBuffer).stats();
          const avgBrightness = (stats.channels[0].mean + stats.channels[1].mean + stats.channels[2].mean) / 3;
          
          // Threshold of 240 (out of 255) indicates mostly blank/white space
          if (avgBrightness > 240) {
            continue;  // Skip this section as it likely contains no property data
          }

          // Save the full-resolution image for OCR processing
          await fs.writeFile(path.join(this.uploadDir, filename), imageBuffer);

          // Create thumbnail for UI display (faster loading)
          const thumbnailBuffer = await sharp(imageBuffer)
            .resize(200, 150, { 
              fit: 'cover',        // Maintain aspect ratio, crop if needed
              position: 'center'   // Crop from center if needed
            })
            .jpeg({ quality: 80 }) // Lower quality for smaller file size
            .toBuffer();
          
          await fs.writeFile(path.join(this.uploadDir, thumbnailFilename), thumbnailBuffer);

          images.push({
            id: imageId,
            filename,
            thumbnail: thumbnailFilename,
            pageNumber,
            imageIndex,
            boundingBox: { x, y, width: imgWidth, height: imgHeight },
            confidence: 0.7 // Base confidence for grid extraction
          });
        }
      }

    } catch (error) {
      console.error(`Error extracting images from page ${pageNumber}:`, error);
    }

    return images;
  }

  /**
   * Performs Optical Character Recognition (OCR) on an image file
   * 
   * Uses Tesseract.js to extract text from images. This is particularly
   * useful for property brochures that contain scanned images or
   * text that's not part of the PDF text layer.
   * 
   * @param imagePath Absolute path to image file for OCR processing
   * @returns Extracted text content, empty string if OCR fails
   */
  private async performOCR(imagePath: string): Promise<string> {
    try {
      // Initialize Tesseract worker for OCR processing
      const worker = await createWorker();
      
      // Load English language model (could be extended for multi-language)
      await worker.loadLanguage('eng');
      await worker.initialize('eng');
      
      // Perform OCR recognition on the image
      const { data: { text } } = await worker.recognize(imagePath);
      
      // Clean up worker to free memory
      await worker.terminate();
      
      // Return cleaned text (remove extra whitespace)
      return text.trim();
    } catch (error) {
      console.error('OCR processing failed for:', imagePath, error);
      return '';  // Return empty string rather than failing the entire process
    }
  }

  /**
   * Renders a PDF page to an image buffer using PDF.js and Canvas
   * 
   * Creates a high-resolution image buffer from a PDF page for OCR processing.
   * Uses Node.js Canvas to render the PDF page at the specified scale.
   * 
   * @param page PDF.js page object
   * @param viewport Viewport configuration with scale and dimensions
   * @returns Image buffer in PNG format
   */
  private async renderPageToBuffer(page: any, viewport: any): Promise<Buffer> {
    try {
      // Import canvas dynamically to avoid issues in environments without it
      const { createCanvas } = await import('canvas');
      
      // Create canvas with viewport dimensions
      const canvas = createCanvas(viewport.width, viewport.height);
      const context = canvas.getContext('2d');
      
      // Configure rendering context
      const renderContext = {
        canvasContext: context,
        viewport: viewport
      };
      
      // Render PDF page to canvas
      await page.render(renderContext).promise;
      
      // Convert canvas to PNG buffer
      return canvas.toBuffer('image/png');
      
    } catch (error) {
      console.error('Error rendering PDF page to buffer:', error);
      
      // Fallback: create a placeholder image if rendering fails
      const fallbackBuffer = await sharp({
        create: {
          width: 2400,
          height: 3200,
          channels: 3,
          background: { r: 255, g: 255, b: 255 }
        }
      })
      .png()
      .toBuffer();
      
      return fallbackBuffer;
    }
  }

  /**
   * Extracts property addresses from text using pattern matching
   * 
   * Uses multiple regex patterns to catch various address formats commonly
   * found in commercial property documents. Patterns are ordered by
   * completeness and specificity.
   * 
   * @param text Input text to search for addresses
   * @param pageNumber Source page number for tracking
   * @returns Array of detected addresses with confidence scores
   */
  private extractAddresses(text: string, pageNumber: number): ExtractedAddress[] {
    const addresses: ExtractedAddress[] = [];
    
    // Address detection patterns, ordered by completeness
    // More complete addresses (with zip codes) are preferred
    const addressPatterns = [
      // Pattern 1: Complete address with ZIP code
      // Example: "123 Main Street, Anytown, CA 12345" or "123 Main St, Anytown, CA 12345-6789"
      /\b\d{1,6}\s+[A-Za-z0-9\s\-\.]+(?:Street|St|Avenue|Ave|Road|Rd|Drive|Dr|Lane|Ln|Way|Blvd|Boulevard|Circle|Cir|Court|Ct|Place|Pl)\s*,?\s*[A-Za-z\s]+,?\s*[A-Z]{2}\s*\d{5}(?:-\d{4})?\b/gi,
      
      // Pattern 2: Address with state but no ZIP
      // Example: "456 Oak Avenue, Springfield, IL"
      /\b\d{1,6}\s+[A-Za-z0-9\s\-\.]+(?:Street|St|Avenue|Ave|Road|Rd|Drive|Dr|Lane|Ln|Way|Blvd|Boulevard|Circle|Cir|Court|Ct|Place|Pl)\s*,?\s*[A-Za-z\s]+,?\s*[A-Z]{2}\b/gi,
      
      // Pattern 3: Basic street address only
      // Example: "789 Pine Street" or "101 Business Blvd"
      /\b\d{1,6}\s+[A-Za-z0-9\s\-\.]+(?:Street|St|Avenue|Ave|Road|Rd|Drive|Dr|Lane|Ln|Way|Blvd|Boulevard)\b/gi
    ];

    // Process each pattern, checking for matches
    addressPatterns.forEach((pattern, patternIndex) => {
      const matches = text.match(pattern);
      if (matches) {
        matches.forEach(match => {
          const cleanAddress = match.trim();
          
          // Avoid duplicate addresses (case-insensitive comparison)
          if (addresses.some(addr => addr.text.toLowerCase() === cleanAddress.toLowerCase())) {
            return;  // Skip this duplicate
          }
          
          // Calculate confidence score based on address completeness
          let confidence = 0.5;  // Base confidence
          
          // Bonus points for complete address components
          if (cleanAddress.match(/\d{5}/)) confidence += 0.2;     // ZIP code present
          if (cleanAddress.match(/[A-Z]{2}/)) confidence += 0.2;   // State abbreviation
          if (cleanAddress.includes(',')) confidence += 0.1;      // Proper comma separation
          if (patternIndex === 0) confidence += 0.1;             // Matched most complete pattern
          
          addresses.push({
            text: cleanAddress,
            pageNumber,
            confidence: Math.min(confidence, 0.95)  // Cap at 95% to leave room for manual verification
          });
        });
      }
    });

    return addresses;
  }

  /**
   * Associates addresses found in page text with specific extracted images
   * 
   * This handles addresses that were found in the PDF text layer but need
   * to be linked to specific property images. Uses text similarity matching
   * to find the most likely image for each address.
   * 
   * Future improvements could include:
   * - Actual spatial positioning based on PDF text coordinates
   * - Machine learning models trained on property document layouts
   * - Template matching for known document formats
   * 
   * @param images Array of extracted images with OCR text
   * @param addresses Array of addresses to associate with images
   */
  private associateAddressesToImages(
    images: ExtractedImage[], 
    addresses: ExtractedAddress[]
  ): void {
    // Process addresses that haven't been directly associated via OCR
    addresses.forEach(address => {
      // Skip addresses already associated during OCR processing
      if (address.associatedImageId) {
        return;
      }

      // Find all images from the same page as this address
      const pageImages = images.filter(img => img.pageNumber === address.pageNumber);
      
      if (pageImages.length > 0) {
        // Find the best matching image using text similarity
        let bestMatch = pageImages[0];  // Default to first image if no better match
        let bestScore = 0;
        
        // Compare address text with OCR text from each image
        pageImages.forEach(img => {
          if (img.ocrText) {
            // Calculate text similarity score between address and image OCR
            const similarity = this.calculateTextSimilarity(address.text, img.ocrText);
            if (similarity > bestScore) {
              bestScore = similarity;
              bestMatch = img;
            }
          }
        });
        
        // Associate the address with the best matching image
        address.associatedImageId = bestMatch.id;
      }
    });
  }

  /**
   * Calculates text similarity between two strings using word overlap
   * 
   * Simple similarity algorithm that counts overlapping words and partial matches.
   * Returns a score between 0 (no similarity) and 1 (perfect match).
   * 
   * Algorithm:
   * - Splits both texts into individual words
   * - Counts matches where words contain each other (partial matching)
   * - Returns ratio of matches to total words in first text
   * 
   * @param text1 First text for comparison (typically the address)
   * @param text2 Second text for comparison (typically OCR text)
   * @returns Similarity score between 0 and 1
   */
  private calculateTextSimilarity(text1: string, text2: string): number {
    // Convert to lowercase and split into word arrays
    const words1 = text1.toLowerCase().split(/\s+/);
    const words2 = text2.toLowerCase().split(/\s+/);
    
    let matches = 0;
    
    // Count word matches (including partial matches)
    words1.forEach(word => {
      if (words2.some(w => w.includes(word) || word.includes(w))) {
        matches++;
      }
    });
    
    // Return ratio of matches to total words (avoid division by zero)
    return words1.length > 0 ? matches / words1.length : 0;
  }
}