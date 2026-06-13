import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ClinicProvider } from './contexts/ClinicContext';
import { router } from './router';

function App() {
  return (
    <AuthProvider>
      <ClinicProvider>
        <RouterProvider router={router} />
      </ClinicProvider>
    </AuthProvider>
  );
}

export default App;
