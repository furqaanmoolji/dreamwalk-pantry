import { HashRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { EasterEggProvider } from './components/EasterEgg';
import { AppShell } from './components/AppShell';
import BoardScreen from './features/board/BoardScreen';
import OrderScreen from './features/order/OrderScreen';
import KitchenScreen from './features/kitchen/KitchenScreen';
import DeviceSignoutScreen from './features/devices/DeviceSignoutScreen';
import DevicesBoardScreen from './features/devices/DevicesBoardScreen';

export default function App() {
  return (
    <ThemeProvider>
      <EasterEggProvider>
        <HashRouter>
          <Routes>
            {/* Standalone mobile kitchen page — no shell. */}
            <Route path="/r" element={<KitchenScreen />} />

            {/* Standalone mobile device sign-out page — no shell. */}
            <Route path="/d" element={<DeviceSignoutScreen />} />

            {/* Desktop shell routes. */}
            <Route element={<AppShell />}>
              <Route path="/" element={<BoardScreen />} />
              <Route path="/order" element={<OrderScreen />} />
              <Route path="/devices" element={<DevicesBoardScreen />} />
            </Route>
          </Routes>
        </HashRouter>
      </EasterEggProvider>
    </ThemeProvider>
  );
}
