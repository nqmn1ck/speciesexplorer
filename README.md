# Endangered Species Explorer

Welcome to Endangered Species Explorer! The purpose of this web application is to provide an fun, educational, and interact-able way to find endangered species in your hometown or across the globe, and provide details, photos, and charity organizations for that species.

## Interface
<img width="2880" height="1620" alt="image" src="https://github.com/user-attachments/assets/4d475fc1-9dbc-46b0-89e9-accc15d7a8ff" />



## Features

- User Log In/Log Out
- Endangered Species Querying via GBIF API
- Interactive Map displaying species observations
- Map Filtering (by country/state and species)
- Interactive map navigation and exploration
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

We split our application into multiple reusable UI components.

More specifically:

- UI: We have components that handle the UI, user authentication, and page navigation.
- Map: We have components that call data from GBIF and render those points on a map.
- Species Profile: We have components that call data from iNaturalist and every.org Charity API to render species details and related charities.

### Services

- We separated the API communication from our UI components using service modules.
  This keeps API requests organized, reusable, and easier to maintain.

- GBIF Service: This service handles the requests to the GBIF API to retrieve species occurrence data. The service provides functionality for querying and filtering species observations based on criteria such as country, state/province, and conservation status.
- iNaturalist Service: This service handles the requests to the iNaturalist API to retrieve additional information about selected species, including scientific names, common names, photographs, and conservation status.
- Charity Service: This service handles the requests to the Every.org Charity API to retrieve nonprofit organizations related to a selected species or conservation cause.

Our components use these services to retrieve external data rather than placing all API request logic directly inside the UI components.

### Routing

We use React Router in order to create routes between our different pages:

- User Sign In / Sign Up Page: Allows users to authenticate and access the application.
- Species Explorer Page: Provides access to the interactive species map, search functionality, and species information.

Routing allows users to navigate between application pages while maintaining the single-page application experience.

### State Management

- We used React's built-in hooks to manage application state and handle changes throughout the application.

- useState: This manages component-level states, including search inputs, selected species, retrieved API data, loading indicators, and other user interactions.
- useEffect: This handles side effects such as retrieving external API data when components get mounted or when relevant values change.
- useMemo: This helped optimize performance by memoizing calculated values and derived data when appropriate.

State is maintained within the components that need it and shared between parent and child components through props when necessary.

The authentication state is also managed by the application's login/logout functionality, which allows the app to determine whether a user is authenticated and if they have control access to protected pages.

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

- GBIF is the primary API used to retrieve species occurrence data and geographic observation records.

**API call format:**

```
https://api.gbif.org/v1/occurrence/search?country={COUNTRY}&stateProvince={STATE_PROVINCE}&iucnRedListCategory={CATEGORY}&limit={LIMIT}&offset={OFFSET}
```

{COUNTRY}:

- Filters observations by country.

{STATE_PROVINCE}

- Filters observations by state or province.

{CATEGORY}: Filters observations by conservation status

- EN - endangered species
- CR - critically endangered species
- VU - vulnerable species

{LIMIT}:

- Specifies the maximum number of records to retrieve.

{OFFSET}:

- Sets the offset of where to start retrieving records, used when doing multiple calls to retrieve information
  Note: duplicate records can be returned, filter by taxon or scientific name.

### iNaturalist

- Provides observational photos and details for each species
  **API call format:** \
  Querying taxon data by scientific name:

```
https://api.inaturalist.org/v1/taxa?q={SCIENTIFIC_NAME}&rank=species
```

returns

- id - unique taxon identifier
- name - scientific name
- preferred_common_name - common name of the species
- observations_count - number of observations
- default_photo - default species photograph
- wikipedia_url - related Wikipedia page
- conservation_status - available conservation status information

### every.org Charity API

- Provides a list of charities given a search term. Requires an API Key

```
https://partners.every.org/v0.2/search/${searchTerm}?apiKey=${apikey}
```

returns a list of nonprofits, which each contain:

- id - unique nonprofit identifier
- name - name of the nonprofit organization
- description - description of the nonprofit organization
- logoUrl - logo of the nonprofit organization

The API call can be augmented with the following

- take{number_of_results} - determines the number of results to return
- causes={cause1,cause2} - filter results by causes/tags. Multiple causes can be used (separated by commas), which will perform an OR filter on all terms.

## Setup Instructions

1.) Clone the project repository to your local machine and navigate into the project directory.

2.) Install dependencies and navigating to the directory containing the project's package.json file and run: npm install

3.) Generate every.org Charity API Key
The every.org Charity API requires an API key in order to pull related charities.

To do this:

- Create a every.org account
- Navigate to the developer panel
- Generate a public API key
- Inside the project, create a .env file and add this line (add your API key):

```
VITE_EVERYORG_CHARITY_KEY=your_api_key_here
```

Replace your_api_key_here with your actual API key

4.) Start the deployment server by navigating to the innermost speciesexplorer folder and run "npm run dev" inside the terminal

5.) Vite should start the development server and provide a local URL where the application can be accessed.

## Known Limitations

- The iNaturalist API is built on community-sourced data, meaning that rare or hard-to-reach endangered species may not have a profile to pull from since it will not have any observations.
- If a species is rare/unique enough, there may not be any related charties for that species. In this case, the Charity API may pull in charities with words similar but not related to the search term or charities that are mistagged.
- The application depends on external APIs to retrieve species and charity information. If an API is unavailable or experiences issues, some information may not load.
- For occurrence data, the GBIF may return duplicate observations or multiple records associated with the same species. Results may require additional filtering or grouping.
- The availability and completeness of species information depend on the data provided by the external services, also known as our API dependencies.

## User Story Board
Staged user stories: https://docs.google.com/spreadsheets/d/1wgSpGpHDGoCHL-YqAKsBBw89YSZYaIFwJGSlcoeby_k/edit?usp=sharing

New user stories: For any issues or feature requests you may come across, please submit to the github issues page to get it reviewed and added to our user story board.
