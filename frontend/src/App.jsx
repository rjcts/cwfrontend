import { RouterProvider } from "react-router-dom";
import router from "./router.jsx";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import ErrorBoundary from "./components/common/ErrorBoundary.jsx";
import {Toaster} from "react-hot-toast";

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider> 
        <RouterProvider router={router} />
        <Toaster position="top-center"></Toaster>
      </AuthProvider>
    </ErrorBoundary>
  )
}

export default App;