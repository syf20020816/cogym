import { Route, Routes } from 'react-router-dom';
import { TabBar, ToastProvider } from './components/ui';
import Today from './pages/Today';
import Workout from './pages/Workout';
import Library from './pages/Library';
import Gym from './pages/Gym';
import Stats from './pages/Stats';
import Settings from './pages/Settings';

export default function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route path="/" element={<Today />} />
        <Route path="/workout" element={<Workout />} />
        <Route path="/library" element={<Library />} />
        <Route path="/gym" element={<Gym />} />
        <Route path="/stats" element={<Stats />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Today />} />
      </Routes>
      <TabBar />
    </ToastProvider>
  );
}
