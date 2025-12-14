
import { Outlet } from 'react-router-dom'
import Navbar from './NavBar.jsx'
import Footer from './Footer.jsx'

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