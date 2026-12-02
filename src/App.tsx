import { Header } from './components/layout/Header';
import { LeftPanel } from './components/layout/LeftPanel';
import { PreviewCanvas } from './components/preview/PreviewCanvas';
import { RightPanel } from './components/controls/RightPanel';

export function App() {
  return (
    <div className="h-dvh w-screen flex flex-col bg-zinc-950 text-zinc-100 overflow-hidden">
      <Header />
      <div className="flex-1 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden pb-10 lg:pb-0">
        <LeftPanel />
        <PreviewCanvas />
        <RightPanel />
      </div>
    </div>
  );
}

export default App;