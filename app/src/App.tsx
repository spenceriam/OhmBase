import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MarketingScreen } from './screens/marketing/MarketingScreen';
import { WorkspaceScreen } from './screens/workspace/WorkspaceScreen';
import { EditorScreen } from './screens/editor/EditorScreen';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MarketingScreen />} />
        <Route path="/workspace" element={<WorkspaceScreen />} />
        <Route path="/editor/:id" element={<EditorScreen />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
