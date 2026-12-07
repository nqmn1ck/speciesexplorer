# speciesexplorer
endangered species explorer

## Resources

Species data:
- IUCN Red List https://api.iucnredlist.org/
- GBIF https://techdocs.gbif.org/en/openapi/
- iNaturalist https://api.inaturalist.org/v2/docs/
  
Maps:
- REACT Leaflet https://react-leaflet.js.org/
- OpenStreetMap (OSM) https://www.openstreetmap.org

## API Info
### GBIF
- Main API used to get species data

**API call format:**
```
https://api.gbif.org/v1/occurrence/search?country={COUNTRY}&stateProvince={STATE_PROVINCE}&iucnRedListCategory={CATEGORY}&limit={LIMIT}&offset={OFFSET}
```
{COUNTRY}:
- filter by a country
  
{STATE_PROVINCE}
- filter by a state
  
{CATEGORY}:
- EN - endangered species
- CR - critically endangered species
- VU - vulnerable species
  
{LIMIT}:
- number of records we want to retrieve
  
{OFFSET}:
- sets the offset of where to start retrieving records, used when doing multiple calls to retrieve information
Note: duplicate records can be returned, filter by taxon or scientific name.

**We will want to create a model for GBIF data.**
### iNaturalist
- Optional feature
- Provides observational photos and details for each species
**API call format:**
require photos:
```
https://api.inaturalist.org/v1/observations?photos=true&per_page=20
```

find taxon data by scientific name:
```
https://api.inaturalist.org/v1/taxa?q={SCIENTIFIC_NAME}&rank=species
```
returns
- id
- name
- preferred_common_name
- rank
- observations_count
- default_photo
- wikipedia_url
- conservation_status
- ancestors

find observations by taxon and location:
```
https://api.inaturalist.org/v1/observations?taxon_id={INATURALIST_TAXON_ID}&place_id={PLACE_ID}&photos=true&per_page={PAGE_SIZE}
```
- returns a bunch of observational information and photos, more research needed
{PAGE_SIZE}:
- the number of observations we want to fetch

## UI Draft
<img width="2412" height="1296" alt="Untitled" src="https://github.com/user-attachments/assets/b5a4c2c7-ff2a-48ae-854e-3d696a8bb2df" />

