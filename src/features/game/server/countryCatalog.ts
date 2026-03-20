import { getCountryCatalogFromGeometry } from './countryFeatureStore'

export interface CountryCatalogEntry {
  iso2: string
  name: string
}

export async function getCountryCatalog(): Promise<CountryCatalogEntry[]> {
  return getCountryCatalogFromGeometry()
}
