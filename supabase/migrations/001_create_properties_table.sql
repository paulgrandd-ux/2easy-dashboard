-- Create enum types
CREATE TYPE property_type AS ENUM ('apartment', 'house', 'commercial');

-- Create properties table
CREATE TABLE properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  address JSONB NOT NULL,
  property_type property_type NOT NULL,
  bedrooms INTEGER,
  bathrooms INTEGER,
  usable_area_sqm DECIMAL(10, 2) NOT NULL,
  construction_year INTEGER NOT NULL,
  purchase_price DECIMAL(12, 2),
  purchase_date DATE,
  is_rented BOOLEAN DEFAULT false,
  monthly_rent DECIMAL(10, 2),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for properties
CREATE TRIGGER update_properties_updated_at
BEFORE UPDATE ON properties
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Add table comment
COMMENT ON TABLE properties IS 'Core property information including address, type, size, and basic details';

-- Add column comments
COMMENT ON COLUMN properties.address IS 'JSONB containing street, city, postal_code, country, latitude, longitude';
COMMENT ON COLUMN properties.usable_area_sqm IS 'Usable area in square meters';
COMMENT ON COLUMN properties.purchase_price IS 'Original purchase price (optional)';
COMMENT ON COLUMN properties.monthly_rent IS 'Current monthly rent if property is rented';
