# Endangered Species Explorer
The purpose of this application is to provide the user with a way to search for endangered species and provide details on a selected endangered species. When viewing details on a specific species, the user will also be provided a list of relevant charities (if available) if they would like to support any individual cause.

## Features
- User Log In/Log Out
- Endangered Species Querying via GBIF API
- Map Filtering (by country/state and species)
- View Species Details via iNaturalist API
- View Related Charities via every.org Charity API

## Technologies
- React
- Typescript
- HTML5
- CSS3
- Tailwindcss
- Material UI
- React Router and DOM
- Reach Leaflet Cluster
- Fetch API and Axios
- Vite
- Git
- Github

## Architecture
### Components
We split our application into multiple reusable UI components. More specifically:
- UI: We have components that handle the UI, user authentication, and page navigation.
- Map: We have components that call data from GBIF and render those points on a map.
- Species Profile: We have components that call data from iNaturalist and every.org Charity API to render species details and related charities.

### Services
- TO DO

### Routing
We use React Router in order to create routes between our different pages:
- User Sign In / Sign Up Page
- Species Explorer Page

### State Management
- TO DO

## APIs Used

Species data:
- IUCN Red List - https://api.iucnredlist.org/
- GBIF - https://techdocs.gbif.org/en/openapi/
- iNaturalist - https://api.inaturalist.org/v2/docs/

Charity data:
- Every.org Charity API - https://docs.every.org/docs/intro
  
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


### iNaturalist
- Provides observational photos and details for each species
**API call format:** \
Querying taxon data by scientific name:
```
https://api.inaturalist.org/v1/taxa?q={SCIENTIFIC_NAME}&rank=species
```
returns
- id
- name
- preferred_common_name
- observations_count
- default_photo
- wikipedia_url
- conservation_status

### every.org Charity API
- Provides a list of charities given a search term. Requires an API Key
```
https://partners.every.org/v0.2/search/${searchTerm}?apiKey=${apikey}
```

returns a list of nonprofits, which each contain:
- id
- name
- description
- logoUrl

The API call can be augmented with the following
- take{number_of_results} - determines the number of results to return
- causes={cause1,cause2} - filter results by causes/tags. Multiple causes can be used (separated by commas), which will perform an OR filter on all terms. 

## Setup Instructions
1.) Generate every.org Charity API Key
The every.org Charity API requires an API key in order to pull related charities. To do this:
- Create a every.org account
- Navigate to the developer panel
- Generate a public API key
- Inside the project, create a .env file and add this line (add your API key): 
```
VITE_EVERYORG_CHARITY_KEY=your_api_key_here
```

2.) Navigate to the innermost speciesexplorer folder and run "npm run dev" inside the terminal

## Known Limitations
- The iNaturalist API is built on community-sourced data, meaning that rare or hard-to-reach endangered species may not have a profile to pull from since it will not have any observations.
- If a species is rare/unique enough, there may not be any related charties for that species. In this case, the Charity API may pull in charities with words similar but not related to the search term or charities that are mistagged.