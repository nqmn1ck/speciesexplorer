import InteractiveMap from "./components/map/InteractiveMap";
import { mockOccurrences } from "./components/map/mockOccurrences";

function App() {
  return (
    <div>
      <h1>Endangered Species Explorer</h1>
      <InteractiveMap occurrences={mockOccurrences} />
    </div>
  );
}
export default App;
