import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import type { SpeciesOccurrence } from "../../types/species";

interface InteractiveMapProps {
  occurrences: SpeciesOccurrence[];
}

function InteractiveMap({ occurrences }: InteractiveMapProps) {
  return (
    <MapContainer
      center={[20, 0]}
      zoom={2}
      style={{ height: "600px", width: "100%" }}
    >
      {/*OpenStreetMap background*/}
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/*Display species observation markers*/}
      {occurrences.map((species) => (
        <CircleMarker
          key={species.id}
          center={[species.latitude, species.longitude]}
          radius={8}
          pathOptions={{
            color: "red",
            fillColor: "red",
            fillOpacity: 0.8,
          }}
        >
          {/*Information when marker is clicked*/}
          <Popup>
            <strong>{species.commonName}</strong>
            <br />
            <em>{species.scientificName}</em>
            <br />
            Country: {species.country}
            <br />
            Status: {species.conservationStatus}
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
export default InteractiveMap;
