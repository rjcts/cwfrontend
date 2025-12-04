
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import PolicyholderHomepage from './components/policyholder/dashboard/PolicyholderHomepage.jsx';

import Dashboard from './components/policyholder/dashboard/Dashboard.jsx';

function App() {

  const router = createBrowserRouter([
    { path: "/", 
      element: <PolicyholderHomepage />,
      children: [
        { path: "/", element: <Dashboard /> }
      ]
     }
  ])

  return <RouterProvider router={router} />

  


}
export default App;

