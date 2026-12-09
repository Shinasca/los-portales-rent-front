import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import App from './App';
import './styles/global.css';

import PaginaInicio from './pages/PaginaInicio';
import PaginaDepartamentos from './pages/PaginaDepartamentos';
import PaginaDetalleDepartamento from './pages/PaginaDetalleDepartamento';
import PaginaReservarCita from './pages/PaginaReservarCita';
import PaginaNoEncontrada from './pages/PaginaNoEncontrada';

import { RutaAdmin } from './components/common/RutaAdmin';
import PaginaAdminLogin from './pages/admin/PaginaAdminLogin';
import PaginaAdminResumen from './pages/admin/PaginaAdminResumen';
import PaginaAdminCitas from './pages/admin/PaginaAdminCitas';
import PaginaAdminDepartamentos from './pages/admin/PaginaAdminDepartamentos';
import PaginaAdminPropiedad from './pages/admin/PaginaAdminPropiedad';
import PaginaAdminHorarios from './pages/admin/PaginaAdminHorarios';
import PaginaAdminCuenta from './pages/admin/PaginaAdminCuenta';

const router = createBrowserRouter([
  {
    element: <App />,
    children: [
      // Vistas públicas (sin cuenta de usuario)
      { index: true, element: <PaginaInicio /> },
      { path: 'departamentos', element: <PaginaDepartamentos /> },
      { path: 'departamentos/:id', element: <PaginaDetalleDepartamento /> },
      { path: 'reservar-cita', element: <PaginaReservarCita /> },

      // Login del administrador
      { path: 'admin/login', element: <PaginaAdminLogin /> },

      // Panel protegido del administrador
      {
        path: 'admin',
        element: <RutaAdmin />,
        children: [
          { index: true, element: <Navigate to="/admin/citas" replace /> },
          { path: 'resumen', element: <PaginaAdminResumen /> },
          { path: 'citas', element: <PaginaAdminCitas /> },
          { path: 'departamentos', element: <PaginaAdminDepartamentos /> },
          { path: 'propiedad', element: <PaginaAdminPropiedad /> },
          { path: 'horarios', element: <PaginaAdminHorarios /> },
          { path: 'cuenta', element: <PaginaAdminCuenta /> }
        ]
      },

      { path: '*', element: <PaginaNoEncontrada /> }
    ]
  }
]);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
