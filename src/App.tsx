import { Navigate, Route, Routes } from 'react-router-dom';
import { EditorRoute } from './routes/EditorRoute';
import { GuideRoute } from './routes/GuideRoute';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<EditorRoute />} />
      <Route path="/guide" element={<GuideRoute />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
