import { RouterProvider } from "react-router-dom";
import router from "./router.jsx"; // Import the router configuration

function App() {
  return <RouterProvider router={router} />;
}

export default App;