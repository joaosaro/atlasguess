import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import {
  collectFlagAssetIso2s,
  collectPlayableCountryIso2s,
  validateFlagAssetCoverage,
} from './flag-asset-validation.mjs'

const projectRoot = process.cwd()
const geoJsonPath = join(projectRoot, 'data', 'ne_110m_admin_0_countries.geojson')
const flagsDirPath = join(projectRoot, 'public', 'flags')

const geoJson = JSON.parse(readFileSync(geoJsonPath, 'utf8'))
const flagFileNames = readdirSync(flagsDirPath)

validateFlagAssetCoverage(
  collectPlayableCountryIso2s(geoJson),
  collectFlagAssetIso2s(flagFileNames),
)
