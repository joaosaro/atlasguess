export interface CountryCatalogEntry {
  iso2: string
  name: string
}

// MVP seed list for deterministic daily selection.
// This should be replaced by the full Natural Earth Admin 0 country list.
export const COUNTRY_CATALOG: readonly CountryCatalogEntry[] = [
  { iso2: 'AR', name: 'Argentina' },
  { iso2: 'AU', name: 'Australia' },
  { iso2: 'BE', name: 'Belgium' },
  { iso2: 'BR', name: 'Brazil' },
  { iso2: 'CA', name: 'Canada' },
  { iso2: 'CH', name: 'Switzerland' },
  { iso2: 'CL', name: 'Chile' },
  { iso2: 'CN', name: 'China' },
  { iso2: 'CO', name: 'Colombia' },
  { iso2: 'DE', name: 'Germany' },
  { iso2: 'DK', name: 'Denmark' },
  { iso2: 'EG', name: 'Egypt' },
  { iso2: 'ES', name: 'Spain' },
  { iso2: 'FI', name: 'Finland' },
  { iso2: 'FR', name: 'France' },
  { iso2: 'GB', name: 'United Kingdom' },
  { iso2: 'GR', name: 'Greece' },
  { iso2: 'ID', name: 'Indonesia' },
  { iso2: 'IE', name: 'Ireland' },
  { iso2: 'IN', name: 'India' },
  { iso2: 'IT', name: 'Italy' },
  { iso2: 'JP', name: 'Japan' },
  { iso2: 'KE', name: 'Kenya' },
  { iso2: 'KR', name: 'South Korea' },
  { iso2: 'MX', name: 'Mexico' },
  { iso2: 'NG', name: 'Nigeria' },
  { iso2: 'NL', name: 'Netherlands' },
  { iso2: 'NO', name: 'Norway' },
  { iso2: 'NZ', name: 'New Zealand' },
  { iso2: 'PE', name: 'Peru' },
  { iso2: 'PL', name: 'Poland' },
  { iso2: 'PT', name: 'Portugal' },
  { iso2: 'RU', name: 'Russia' },
  { iso2: 'SA', name: 'Saudi Arabia' },
  { iso2: 'SE', name: 'Sweden' },
  { iso2: 'TH', name: 'Thailand' },
  { iso2: 'TR', name: 'Turkey' },
  { iso2: 'US', name: 'United States' },
  { iso2: 'VN', name: 'Vietnam' },
  { iso2: 'ZA', name: 'South Africa' },
]
