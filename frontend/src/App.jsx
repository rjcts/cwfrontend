import { RouterProvider } from "react-router-dom";
import router from "./router.jsx";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import {Toaster} from "react-hot-toast";

function App() {
  return (
    <AuthProvider> 
      <RouterProvider router={router} />
      <Toaster position="top-center"></Toaster>
    </AuthProvider>
  )
}

export default App;