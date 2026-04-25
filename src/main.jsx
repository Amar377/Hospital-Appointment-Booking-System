/** Client entrypoint: mounts the React app with router and providers. */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './App.jsx';
import { NotificationProvider } from './context/NotificationContext';
import { DataProvider } from './context/DataContext';
import { UserProvider } from './context/UserContext';
import { AppointmentProvider } from './context/AppointmentContext';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <NotificationProvider>
        <DataProvider>
          <UserProvider>
            <AppointmentProvider>
              <App />
            </AppointmentProvider>
          </UserProvider>
        </DataProvider>
      </NotificationProvider>
    </BrowserRouter>
  </StrictMode>,
);
