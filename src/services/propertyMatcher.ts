import Fuse from 'fuse.js';
import { ExtractedImage, ExtractedAddress } from './pdfProcessor';
export { ExtractedAddress } from './pdfProcessor';
import { Property } from '@/types/property';

export interface PropertyMatch {
  propertyId: string;
  propertyName: string;
  propertyAddress: string;
  confidence: number;
  matchType: 'address' | 'name' | 'fuzzy' | 'manual';
  matchedText: string;
}

export interface ProcessedImage extends ExtractedImage {
  propertyMatch?: PropertyMatch;
  reviewRequired: boolean;
  alternativeMatches?: PropertyMatch[];
}

export interface ProcessedAddress extends ExtractedAddress {
  propertyMatch?: PropertyMatch;
  normalizedAddress: string;
}

export interface MatchingResult {
  images: ProcessedImage[];
  addresses: ProcessedAddress[];
  matchedCount: number;
  unmatchedCount: number;
  reviewRequiredCount: number;
}

/**
 * PropertyMatcher handles intelligent matching between extracted images/addresses
 * and existing property records using multiple matching strategies.
 * 
 * Matching strategies:
 * 1. Exact address matching
 * 2. Fuzzy address matching using Fuse.js
 * 3. Property name matching
 * 4. Text similarity analysis
 * 5. Spatial correlation
 * 
 * The system provides confidence scores and alternative matches for
 * manual review when automatic matching is uncertain.
 */
export class PropertyMatcher {
  private properties: Property[];           // Available properties for matching
  private addressFuse: Fuse<Property>;     // Fuzzy search engine for addresses
  private nameFuse: Fuse<Property>;        // Fuzzy search engine for property names

  /**
   * @param properties Array of available properties to match against
   */
  constructor(properties: Property[]) {
    this.properties = properties;
    this.initializeFuzzySearch();
  }

  /**
   * Initializes fuzzy search engines for different matching strategies
   * 
   * Creates two separate Fuse.js instances with different configurations:
   * - Address matching: Strict threshold, weighted toward location fields
   * - Name matching: More lenient threshold, focused on property names
   * 
   * Weight distribution prioritizes more reliable identifying information.
   */
  private initializeFuzzySearch(): void {
    // Address-focused search engine with weighted fields
    // Higher weights on more specific location identifiers
    this.addressFuse = new Fuse(this.properties, {
      keys: [
        { name: 'address', weight: 0.4 },      // Street address is most important
        { name: 'city', weight: 0.3 },         // City is secondary identifier
        { name: 'state', weight: 0.2 },        // State helps disambiguate
        { name: 'zipCode', weight: 0.1 }       // ZIP code is very specific but often partial
      ],
      threshold: 0.3,           // Strict matching for addresses (lower = more strict)
      includeScore: true,       // Include confidence scores in results
      minMatchCharLength: 3     // Require at least 3 characters to match
    });

    // Name-focused search engine for property identification
    // More lenient since property names can vary significantly
    this.nameFuse = new Fuse(this.properties, {
      keys: [
        { name: 'name', weight: 0.6 },         // Property name is primary
        { name: 'address', weight: 0.4 }       // Address as secondary for context
      ],
      threshold: 0.4,           // More lenient for name matching
      includeScore: true,
      minMatchCharLength: 2     // Allow shorter matches for names
    });
  }

  /**
   * Main matching pipeline that processes images and addresses to find property matches
   * 
   * Process flow:
   * 1. Normalize and clean extracted addresses
   * 2. Match addresses to properties using fuzzy search
   * 3. Match images to properties using multiple strategies
   * 4. Generate alternative matches for manual review
   * 5. Determine which matches require human verification
   * 
   * @param images Extracted images with OCR text from PDF processing
   * @param addresses Extracted addresses from PDF text and OCR
   * @returns Complete matching results with statistics
   */
  async matchImagesAndAddresses(
    images: ExtractedImage[],
    addresses: ExtractedAddress[]
  ): Promise<MatchingResult> {
    console.log(`Starting property matching for ${images.length} images and ${addresses.length} addresses`);

    // Step 1: Clean and normalize address text for better matching
    const processedAddresses = this.processAddresses(addresses);
    
    // Step 2: Match normalized addresses to existing properties
    const addressMatches = this.matchAddressesToProperties(processedAddresses);
    
    // Step 3: Match images to properties using multiple strategies
    // (OCR text, associated addresses, fuzzy matching)
    const processedImages = await this.matchImagesToProperties(images, addressMatches);

    // Step 4: Calculate matching statistics for reporting
    const matchedCount = processedImages.filter(img => img.propertyMatch).length;
    const unmatchedCount = processedImages.length - matchedCount;
    const reviewRequiredCount = processedImages.filter(img => img.reviewRequired).length;

    console.log(`Matching complete: ${matchedCount} matched, ${unmatchedCount} unmatched, ${reviewRequiredCount} need review`);

    return {
      images: processedImages,
      addresses: addressMatches,
      matchedCount,
      unmatchedCount,
      reviewRequiredCount
    };
  }

  private processAddresses(addresses: ExtractedAddress[]): ProcessedAddress[] {
    return addresses.map(address => ({
      ...address,
      normalizedAddress: this.normalizeAddress(address.text),
      propertyMatch: undefined
    }));
  }

  /**
   * Normalizes address text to improve matching accuracy
   * 
   * Standardization steps:
   * 1. Convert to lowercase for case-insensitive matching
   * 2. Standardize street type abbreviations (Street -> st, Avenue -> ave, etc.)
   * 3. Remove special characters that might interfere with matching
   * 4. Collapse multiple spaces into single spaces
   * 5. Trim leading/trailing whitespace
   * 
   * This helps match addresses that are formatted differently but refer
   * to the same location (e.g., "Main Street" vs "Main St").
   * 
   * @param address Raw address string to normalize
   * @returns Normalized address string for consistent matching
   */
  private normalizeAddress(address: string): string {
    return address
      .toLowerCase()                                    // Case insensitive
      .replace(/\b(street|st)\b/g, 'st')               // Standardize "Street"
      .replace(/\b(avenue|ave)\b/g, 'ave')             // Standardize "Avenue"
      .replace(/\b(road|rd)\b/g, 'rd')                 // Standardize "Road"
      .replace(/\b(drive|dr)\b/g, 'dr')                // Standardize "Drive"
      .replace(/\b(lane|ln)\b/g, 'ln')                 // Standardize "Lane"
      .replace(/\b(way|wy)\b/g, 'way')                 // Standardize "Way"
      .replace(/\b(boulevard|blvd)\b/g, 'blvd')        // Standardize "Boulevard"
      .replace(/\b(circle|cir)\b/g, 'cir')             // Standardize "Circle"
      .replace(/\b(court|ct)\b/g, 'ct')                // Standardize "Court"
      .replace(/\b(place|pl)\b/g, 'pl')                // Standardize "Place"
      .replace(/[^\w\s]/g, ' ')                        // Remove punctuation
      .replace(/\s+/g, ' ')                            // Collapse multiple spaces
      .trim();                                         // Remove leading/trailing spaces
  }

  private matchAddressesToProperties(addresses: ProcessedAddress[]): ProcessedAddress[] {
    return addresses.map(address => {
      const match = this.findBestPropertyMatch(address.normalizedAddress);
      if (match) {
        address.propertyMatch = {
          ...match,
          matchType: 'address',
          matchedText: address.text
        };
      }
      return address;
    });
  }

  /**
   * Matches extracted images to properties using multiple strategies
   * 
   * Matching strategies (in order of priority):
   * 1. Associated address match - Use addresses already linked to this image
   * 2. OCR text match - Search OCR text directly against properties
   * 3. Alternative match generation - Find backup options for review
   * 4. Review requirement analysis - Determine if human review needed
   * 
   * @param images Extracted images with OCR text
   * @param addressMatches Addresses that have been matched to properties
   * @returns Array of images with property matches and review flags
   */
  private async matchImagesToProperties(
    images: ExtractedImage[],
    addressMatches: ProcessedAddress[]
  ): Promise<ProcessedImage[]> {
    const processedImages: ProcessedImage[] = [];

    // Process each image individually to find best property match
    for (const image of images) {
      const processedImage: ProcessedImage = {
        ...image,
        reviewRequired: false,        // Will be set based on confidence analysis
        alternativeMatches: []        // Will be populated with backup options
      };

      // Strategy 1: Use address that was spatially/contextually associated with this image
      // This is the most reliable method since the address came from the same location
      if (image.id) {
        const associatedAddress = addressMatches.find(
          addr => addr.associatedImageId === image.id && addr.propertyMatch
        );
        
        if (associatedAddress?.propertyMatch) {
          // Use the address match but slightly reduce confidence for indirect association
          processedImage.propertyMatch = {
            ...associatedAddress.propertyMatch,
            matchType: 'address',
            confidence: Math.min(associatedAddress.propertyMatch.confidence * 0.9, 0.95)
          };
        }
      }

      // Strategy 2: Direct OCR text matching if no address association found
      // Search the OCR text directly against property database
      if (!processedImage.propertyMatch && image.ocrText) {
        const ocrMatch = this.findBestPropertyMatch(image.ocrText);
        if (ocrMatch) {
          processedImage.propertyMatch = {
            ...ocrMatch,
            matchType: 'fuzzy',           // Indicates fuzzy text matching was used
            matchedText: image.ocrText    // Store original OCR text for reference
          };
        }
      }

      // Strategy 3: Generate alternative property matches for manual review
      // This helps users choose correct property if automatic matching is uncertain
      if (image.ocrText) {
        const alternatives = this.findAlternativeMatches(
          image.ocrText, 
          processedImage.propertyMatch?.propertyId  // Exclude already matched property
        );
        processedImage.alternativeMatches = alternatives;
      }

      // Strategy 4: Determine if this match needs human review
      // Based on confidence scores and availability of alternatives
      processedImage.reviewRequired = this.shouldRequireReview(processedImage);

      processedImages.push(processedImage);
    }

    return processedImages;
  }

  private findBestPropertyMatch(searchText: string): PropertyMatch | null {
    if (!searchText || searchText.trim().length < 3) {
      return null;
    }

    // Try address-based matching first
    const addressResults = this.addressFuse.search(searchText);
    if (addressResults.length > 0 && addressResults[0].score !== undefined) {
      const result = addressResults[0];
      const confidence = 1 - result.score;
      
      if (confidence > 0.6) {
        return {
          propertyId: result.item.id,
          propertyName: result.item.name,
          propertyAddress: `${result.item.address}, ${result.item.city}, ${result.item.state}`,
          confidence,
          matchType: 'address',
          matchedText: searchText
        };
      }
    }

    // Try name-based matching
    const nameResults = this.nameFuse.search(searchText);
    if (nameResults.length > 0 && nameResults[0].score !== undefined) {
      const result = nameResults[0];
      const confidence = 1 - result.score;
      
      if (confidence > 0.5) {
        return {
          propertyId: result.item.id,
          propertyName: result.item.name,
          propertyAddress: `${result.item.address}, ${result.item.city}, ${result.item.state}`,
          confidence,
          matchType: 'name',
          matchedText: searchText
        };
      }
    }

    return null;
  }

  private findAlternativeMatches(searchText: string, excludePropertyId?: string): PropertyMatch[] {
    const alternatives: PropertyMatch[] = [];
    
    // Get top 3 address matches
    const addressResults = this.addressFuse.search(searchText).slice(0, 3);
    addressResults.forEach(result => {
      if (result.score !== undefined && result.item.id !== excludePropertyId) {
        const confidence = 1 - result.score;
        if (confidence > 0.3) {
          alternatives.push({
            propertyId: result.item.id,
            propertyName: result.item.name,
            propertyAddress: `${result.item.address}, ${result.item.city}, ${result.item.state}`,
            confidence,
            matchType: 'address',
            matchedText: searchText
          });
        }
      }
    });

    // Get top 3 name matches
    const nameResults = this.nameFuse.search(searchText).slice(0, 3);
    nameResults.forEach(result => {
      if (result.score !== undefined && result.item.id !== excludePropertyId) {
        const confidence = 1 - result.score;
        if (confidence > 0.3) {
          // Avoid duplicates
          if (!alternatives.some(alt => alt.propertyId === result.item.id)) {
            alternatives.push({
              propertyId: result.item.id,
              propertyName: result.item.name,
              propertyAddress: `${result.item.address}, ${result.item.city}, ${result.item.state}`,
              confidence,
              matchType: 'name',
              matchedText: searchText
            });
          }
        }
      }
    });

    // Sort by confidence and return top 5
    return alternatives
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 5);
  }

  /**
   * Determines whether an image match requires manual review
   * 
   * Review is required when:
   * 1. No automatic match was found
   * 2. Match confidence is below acceptable threshold (70%)
   * 3. Multiple competing matches with high confidence exist
   * 
   * This ensures that uncertain matches are flagged for human verification
   * rather than potentially incorrect automatic assignment.
   * 
   * @param image Processed image with potential property match
   * @returns true if manual review is recommended
   */
  private shouldRequireReview(image: ProcessedImage): boolean {
    // Case 1: No automatic match found - definitely needs review
    if (!image.propertyMatch) {
      return true;
    }

    // Case 2: Low confidence in the automatic match
    // 70% threshold balances automation with accuracy
    if (image.propertyMatch.confidence < 0.7) {
      return true;
    }

    // Case 3: Competing high-confidence alternatives exist
    // If there are other good matches, human should decide
    const highConfidenceAlternatives = (image.alternativeMatches || [])
      .filter(alt => alt.confidence > 0.6);  // 60% threshold for alternatives
    
    if (highConfidenceAlternatives.length > 0) {
      return true;  // Multiple good options available
    }

    // High confidence match with no strong alternatives - no review needed
    return false;
  }

  /**
   * Manually assigns a property to an image, overriding automatic matching
   * 
   * This method is used by the review interface when users manually
   * select the correct property for an image. It creates a high-confidence
   * manual match and removes the review requirement.
   * 
   * @param imageId ID of the image to assign
   * @param propertyId ID of the property to assign (from available properties)
   * @param images Current array of processed images
   * @returns Updated images array with manual assignment
   * @throws Error if propertyId doesn't exist in available properties
   */
  assignPropertyToImage(
    imageId: string, 
    propertyId: string,
    images: ProcessedImage[]
  ): ProcessedImage[] {
    // Validate that the property exists in our database
    const property = this.properties.find(p => p.id === propertyId);
    if (!property) {
      throw new Error(`Property with ID ${propertyId} not found`);
    }

    // Update the specific image with manual assignment
    return images.map(image => {
      if (image.id === imageId) {
        return {
          ...image,
          propertyMatch: {
            propertyId: property.id,
            propertyName: property.name,
            propertyAddress: `${property.address}, ${property.city}, ${property.state}`,
            confidence: 1.0,              // Manual assignment is 100% confident
            matchType: 'manual',          // Flag as manual override
            matchedText: 'Manual assignment'  // Clear indication of source
          },
          reviewRequired: false           // Manual assignment resolves review need
        };
      }
      return image;  // Return unchanged for other images
    });
  }
}