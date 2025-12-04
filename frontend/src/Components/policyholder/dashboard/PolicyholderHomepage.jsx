
import { Outlet } from 'react-router-dom'
import Navbar from '../../common/NavBar.jsx'

const PolicyholderHomepage = () => {
  return (
    <div>
        
        <Navbar />
        <Outlet />

    </div>
  )
}

export default PolicyholderHomepage