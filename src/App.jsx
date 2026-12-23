import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import Users from './pages/Users';
import SalesPersons from './pages/SalesPersons';
import TileCalculation from './pages/TileCalculation';
import TileCalculator from './pages/TileCalculator';
import CalculationView from './pages/CalculationView';
import UniversalRoomCalculator from './pages/UniversalRoomCalculator';
import MultiTileLayout from './pages/MultiTileLayout';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* everything below requires a signed-in user */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="customers" element={<Customers />} />
          <Route element={<ProtectedRoute roles={['Admin']} />}>
            <Route path="users" element={<Users />} />
          </Route>
          <Route path="sales-persons" element={<SalesPersons />} />
          <Route path="tile-calculation" element={<TileCalculation />} />
          <Route path="multi-tile-layout" element={<MultiTileLayout />} />
          <Route path="universal-room-calculator" element={<UniversalRoomCalculator />} />
          <Route path="tile-calculation/new" element={<TileCalculator />} />
          <Route path="tile-calculation/:docNum" element={<CalculationView />} />
          <Route path="tile-calculation/:docNum/edit" element={<TileCalculator />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
