import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import type { SpeciesOccurrence } from "../../types/species";
import { memo, useRef } from "react";
import L from "leaflet";

import MarkerClusterGroup from "react-leaflet-cluster";
import "react-leaflet-cluster/dist/assets/MarkerCluster.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.Default.css";

const defaultIcon = L.divIcon({
  className: "",
  html: '<div style="background-color: red; width: 16px; height: 16px; border-radius: 50%; border: 2px solid white;"></div>',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

const selectedIcon = L.divIcon({
  className: "",
  html: '<div style="background-color: blue; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white;"></div>',
  iconSize: [30, 30],
  iconAnchor: [15, 15],
});

interface InteractiveMapProps {
  occurrences: SpeciesOccurrence[];
  selectedOccurrence: SpeciesOccurrence | null;
  onSelectOccurrence: (occurrence: SpeciesOccurrence) => void;
}

function InteractiveMap({
  occurrences,
  selectedOccurrence,
  onSelectOccurrence,
}: InteractiveMapProps) {
  const selectedMarkerRef = useRef<L.Marker | null>(null);
  return (
    <MapContainer center={[20, 0]} zoom={2} className="interactive-map">
      {/*OpenStreetMap background*/}
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/*Display species observation markers*/}
      <MarkerClusterGroup chunkedLoading>
        {occurrences.map((species) => (
          <Marker
            key={species.id}
            position={[species.latitude, species.longitude]}
            icon={defaultIcon}
            eventHandlers={{
              click: (event) => {
                const clickedMarker = event.target as L.Marker;
                if (selectedMarkerRef.current) {
                  selectedMarkerRef.current.setIcon(defaultIcon);
                }
                clickedMarker.setIcon(selectedIcon);
                selectedMarkerRef.current = clickedMarker;
                onSelectOccurrence(species);
              },
            }}
          >
            {/*Information when marker is clicked*/}
            <Popup>
              <strong>
                {selectedOccurrence?.id === species.id
                  ? selectedOccurrence.commonName
                  : species.commonName}
              </strong>
              <br />
              <em>{species.scientificName}</em>
              <br />
              Country: {species.country}
              <br />
              State / Province: {species.stateProvince || "Not available"}
              <br />
              Status: {species.conservationStatus}
            </Popup>
          </Marker>
        ))}
      </MarkerClusterGroup>
    </MapContainer>
  );
}
export default memo(InteractiveMap);
