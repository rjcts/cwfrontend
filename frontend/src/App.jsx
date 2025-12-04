
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import PolicyholderHomepage from './components/policyholder/dashboard/PolicyholderHomepage.jsx';

import Dashboard from './components/policyholder/dashboard/Dashboard.jsx';
import Login from "./Components/common/Login.jsx";

function App() {

  const router = createBrowserRouter([
    {
      path: "/",
      element: <Login />
    },
    { path: "/policyholder", 
      element: <PolicyholderHomepage />,
      children: [
        { index: true, element: <Dashboard /> } 
      ]
     }
  ])

  return <RouterProvider router={router} />

  


}
export default App;

