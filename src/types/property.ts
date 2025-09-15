export type PropertyType = 'Office' | 'Retail' | 'Industrial' | 'Flex Space' | 'Medical';
export type BuildingClass = 'Class A' | 'Class B' | 'Class C';

export interface Property {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  propertyType: PropertyType;
  buildingClass: BuildingClass;
  totalSquareFeet: number;
  availableSquareFeet: number;
  leaseRate: number; // per sq ft per year
  camCharges?: number; // Common Area Maintenance
  parkingSpaces: number;
  parkingRatio: number; // spaces per 1000 sq ft
  yearBuilt: number;
  floors: number;
  description?: string;
  images?: string[];
  primaryImage?: string; // Main thumbnail for property card
  contactName?: string;
  contactPhone?: string;
}

export interface SpaceDetails {
  privateOffices: number;
  openOfficeArea: number; // sq ft
  conferenceRooms: number;
  reception: boolean;
  kitchen: boolean;
  restrooms: number;
  storage: number; // sq ft
  moveInReady: boolean;
}

export interface BuildingAmenities {
  fitness: boolean;
  cafe: boolean;
  conferenceCenter: boolean;
  daycare: boolean;
  concierge: boolean;
  securedAccess: boolean;
  onSiteManagement: boolean;
  backup: boolean; // backup power
  internetProvider: string[];
}

export interface LocationInfo {
  transitAccess: string[];
  nearbyAirports: string[];
  walkScore?: number;
  nearbyBusinesses: string[];
}

export interface LeaseTerms {
  baseRent: number;
  escalation: number; // annual percentage
  tenantImprovements: number; // allowance per sq ft
  freeRentMonths: number;
  securityDeposit: number;
  operatingExpenses: number;
  utilities: string; // 'Included' | 'Separate' | 'Partial'
  term: number; // years
}

export interface DetailedProperty extends Property {
  spaceDetails: SpaceDetails;
  amenities: BuildingAmenities;
  location: LocationInfo;
  leaseTerms: LeaseTerms;
  floorPlans?: string[];
  virtualTour?: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
}

export interface PropertyFilters {
  propertyType?: PropertyType[];
  buildingClass?: BuildingClass[];
  minSquareFeet?: number;
  maxSquareFeet?: number;
  minLeaseRate?: number;
  maxLeaseRate?: number;
  minParkingRatio?: number;
  moveInReady?: boolean;
  amenities?: (keyof BuildingAmenities)[];
  city?: string[];
}