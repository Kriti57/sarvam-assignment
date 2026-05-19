import Playground from "./components/InferencePlayground";
import DiffViewer from "./components/DiffViewer";

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-gray-100 to-slate-200 p-6">

      <div className="max-w-7xl mx-auto space-y-8">

        <div className="text-center space-y-3">

          <h1 className="text-5xl font-extrabold text-black">
            AI Developer Playground
          </h1>

          <p className="text-gray-700 text-lg">
            Streaming inference + model output comparison
          </p>

        </div>

        <Playground />

        <DiffViewer />

      </div>

    </div>
  );
}

export default App;