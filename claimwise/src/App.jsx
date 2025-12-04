import { BrowserRouter, Routes, Route } from "react-router-dom"; 

// import ForgotPass from "./Components/common/ForgotPass"; 
import Navbar from "./Components/common/Navbar";
import Dashboard from './components/policyholder/dashboard/Dashboard.jsx';
function App() {
   return ( 
       <>
     <BrowserRouter>
        <Routes> 
               <Route path="/" element={<Navbar />} /> 
        </Routes> 
        </BrowserRouter> 

      );

      <Dashboard />

      </>

       }
 export default App;

