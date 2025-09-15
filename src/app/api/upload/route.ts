import { NextRequest, NextResponse } from 'next/server';
import * as XLSX from 'xlsx';
import { Property, PropertyType, BuildingClass } from '@/types/property';

export async function POST(request: NextRequest) {
  try {
    const data = await request.formData();
    const file = data.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    // Read the Excel file
    const buffer = Buffer.from(await file.arrayBuffer());
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    
    // Get the first worksheet
    const worksheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[worksheetName];
    
    // Convert to JSON
    const jsonData = XLSX.utils.sheet_to_json(worksheet);

    // Debug: Log the first row to see actual column names
    if (jsonData.length > 0) {
      console.log('Excel columns found:', Object.keys(jsonData[0]));
      console.log('Sample row data:', jsonData[0]);
    }

    // Transform to Property objects
    const properties: Property[] = jsonData.map((row: any, index: number) => {
      const id = String(index + 1);
      
      // Handle your specific column structure
      const propertyType = validatePropertyType(
        row['Property Type'] || 
        row['PropertyType'] || 
        row['Type'] || 
        row['Building Type'] ||
        row.propertyType || 
        row.PropertyType || 
        row.property_type
      );
      
      const buildingClass = validateBuildingClass(
        row['Building Class'] || 
        row['Class'] ||
        row['buildingClass'] ||
        row.BuildingClass || 
        row.building_class
      );
      
      // Extract name - using your exact column names
      const name = String(
        row['Property Name'] ||
        row['Building Name'] ||
        row['Name'] ||
        row['Property'] ||
        row.name || 
        row.Name || 
        row.property_name || 
        `Property ${id}`
      );
      
      // Extract address - using your exact column names
      const address = String(
        row['Property Address'] ||
        row['Address'] ||
        row['Street Address'] ||
        row['Location'] ||
        row.address || 
        row.Address || 
        row.street_address || 
        ''
      );
      
      // Extract city - using your exact column names
      const city = String(
        row['City'] ||
        row.city || 
        row.City || 
        ''
      );
      
      // Extract state - using your exact column names
      const state = String(
        row['State'] ||
        row.state || 
        row.State || 
        ''
      );
      
      // Extract square footage - using your exact CoStar column names
      const totalSquareFeet = Number(
        row['Rentable Building Area'] ||
        row['Total Square Feet'] ||
        row['Total SF'] ||
        row['Building SF'] ||
        row['Total Sq Ft'] ||
        row['RSF'] ||
        row['RBA'] ||
        row['Building Size'] ||
        row['Building Square Feet'] ||
        row.totalSquareFeet || 
        row.TotalSquareFeet || 
        row.total_square_feet || 
        0
      );
      
      const availableSquareFeet = Number(
        row['Total Available Space (SF)'] ||
        row['Total Available Space'] ||
        row['Available Square Feet'] ||
        row['Available SF'] ||
        row['Avail SF'] ||
        row['Available Sq Ft'] ||
        row['Available Space'] ||
        row['Available Size'] ||
        row['Space Available'] ||
        row.availableSquareFeet || 
        row.AvailableSquareFeet || 
        row.available_square_feet || 
        totalSquareFeet || // fallback to total if available not specified
        0
      );
      
      // Extract lease rate - using your exact CoStar column name
      const leaseRate = Number(
        row['Average Wieghted Rent'] ||
        row['Average Weighted Rent'] || // in case of typo correction
        row['Lease Rate'] ||
        row['Rate'] ||
        row['$/SF/Year'] ||
        row['Asking Rate'] ||
        row['Base Rent'] ||
        row['Rent/SF'] ||
        row['Asking Rent'] ||
        row['List Rate'] ||
        row['Price/SF/Year'] ||
        row['Annual Rate'] ||
        row.leaseRate || 
        row.LeaseRate || 
        row.lease_rate || 
        0
      );
      
      // Extract parking information
      const parkingSpaces = Number(
        row['Parking Spaces'] ||
        row['Parking'] ||
        row['Total Parking'] ||
        row.parkingSpaces || 
        row.ParkingSpaces || 
        row.parking_spaces || 
        0
      );
      
      const parkingRatio = Number(
        row['Parking Ratio'] ||
        row['Parking/1000 SF'] ||
        row['Parking Per 1000'] ||
        row.parkingRatio || 
        row.ParkingRatio || 
        row.parking_ratio || 
        (parkingSpaces && totalSquareFeet ? (parkingSpaces / totalSquareFeet) * 1000 : 0)
      );
      
      // Extract year built
      const yearBuilt = Number(
        row['Year Built'] ||
        row['Built'] ||
        row['Construction Year'] ||
        row.yearBuilt || 
        row.YearBuilt || 
        row.year_built || 
        2000
      );
      
      return {
        id,
        name,
        address,
        city,
        state,
        zipCode: String(row['Zip'] || row['Zip Code'] || row['ZIP'] || row.zipCode || row.ZipCode || row.zip_code || ''),
        propertyType,
        buildingClass,
        totalSquareFeet,
        availableSquareFeet,
        leaseRate,
        camCharges: Number(row['CAM'] || row['CAM Charges'] || row.camCharges || row.CAMCharges || row.cam_charges) || undefined,
        parkingSpaces,
        parkingRatio,
        yearBuilt,
        floors: Number(row['Floors'] || row['Stories'] || row.floors || row.Floors || row.number_of_floors || 1),
        description: String(row['Description'] || row['Comments'] || row['Notes'] || row.description || row.Description || '').substring(0, 500),
        images: parseImages(row['Images'] || row['Photos'] || row.images || row.Images || row.image_urls),
        contactName: String(row['Leaseing Company Contact'] || row['Leasing Company Contact'] || row['Contact Name'] || row['Contact'] || row.contactName || ''),
        contactPhone: String(row['Leasing Company Phone'] || row['Contact Phone'] || row['Phone'] || row.contactPhone || '')
      };
    });

    // Filter out invalid properties - made more lenient
    const validProperties = properties.filter(property => 
      property.name && property.name !== `Property ${property.id}` && // has actual name, not just "Property 1"
      (property.city || property.state) // has at least city or state
    );

    return NextResponse.json({
      message: `Successfully processed ${validProperties.length} properties`,
      properties: validProperties,
      totalRows: jsonData.length,
      validRows: validProperties.length
    });

  } catch (error) {
    console.error('Excel processing error:', error);
    return NextResponse.json(
      { error: 'Failed to process Excel file. Please check the format.' },
      { status: 500 }
    );
  }
}

function validatePropertyType(value: string): PropertyType {
  const validTypes: PropertyType[] = ['Office', 'Retail', 'Industrial', 'Flex Space', 'Medical'];
  const normalized = String(value || '').trim();
  
  // Try exact match first
  const exactMatch = validTypes.find(type => 
    type.toLowerCase() === normalized.toLowerCase()
  );
  
  if (exactMatch) return exactMatch;
  
  // Try partial match
  if (normalized.toLowerCase().includes('office')) return 'Office';
  if (normalized.toLowerCase().includes('retail')) return 'Retail';
  if (normalized.toLowerCase().includes('industrial')) return 'Industrial';
  if (normalized.toLowerCase().includes('flex')) return 'Flex Space';
  if (normalized.toLowerCase().includes('medical')) return 'Medical';
  
  // Default
  return 'Office';
}

function validateBuildingClass(value: string): BuildingClass {
  const validClasses: BuildingClass[] = ['Class A', 'Class B', 'Class C'];
  const normalized = String(value || '').trim().toLowerCase();
  
  if (normalized.includes('a')) return 'Class A';
  if (normalized.includes('b')) return 'Class B';
  if (normalized.includes('c')) return 'Class C';
  
  // Default
  return 'Class B';
}

function parseImages(value: any): string[] | undefined {
  if (!value) return undefined;
  
  const str = String(value).trim();
  if (!str) return undefined;
  
  // Split by comma, semicolon, or newline
  const urls = str.split(/[,;\n]/)
    .map(url => url.trim())
    .filter(url => url.length > 0);
    
  return urls.length > 0 ? urls : undefined;
}