
import { Outlet } from 'react-router-dom'
import Navbar from '../../common/NavBar.jsx'
import Footer from '../../common/Footer.jsx'

const PolicyholderHomepage = () => {
  return (
    <div>
        
        <Navbar />
        
        <Outlet />

        <Footer />

    </div>
  )
}

export default PolicyholderHomepage