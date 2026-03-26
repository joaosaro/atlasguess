import { getCountryCatalogFromGeometry } from './countryFeatureStore'

export interface CountryCatalogEntry {
  iso2: string
  name: string
  continent: string
}

export async function getCountryCatalog(): Promise<CountryCatalogEntry[]> {
  return getCountryCatalogFromGeometry()
}
