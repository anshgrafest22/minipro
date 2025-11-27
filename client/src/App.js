import './App.css';
import Navbar from './Components/Navbar/Navbar';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import PatternSelection from './Pages/PatternSelection';
import HomePage from "./Pages/HomePage";
import PatternProducts from './Pages/PatternProducts';
import Product from './Pages/Product';
import Cart from './Pages/Cart';
import LoginSignup from './Pages/LoginSignup';
import Footer from './Components/Footer/Footer';
import Checkout from './Pages/Checkout/Checkout';
import BuyNow from './Pages/BuyNow';
import RefundPolicy from "./Pages/RefundPolicy";
import Terms from "./Pages/Terms";
import Shipping from "./Pages/Shipping";
import Privacy from "./Pages/Privacy";
import Contact from "./Pages/Contact";
import SareeList from "./Pages/SareeList";
import SareeProduct from "./Pages/SareeProduct";
// 🔔 Import Sonner
import { Toaster } from "sonner";

function App() {
  return (
    <div>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path='/' element={<HomePage />} />
           <Route path="/pattern" element={<PatternSelection />} />
          <Route path='/pattern/:patternName' element={<PatternProducts />} />
          <Route path='/product/:productId' element={<Product />} />
          <Route path="/sarees" element={<SareeList />} />
<Route path="/saree/:sareeId" element={<SareeProduct />} />
          <Route path='/cart' element={<Cart />} />
          <Route path='/login' element={<LoginSignup />} />
          <Route path='/checkout' element={<Checkout />} />
          <Route path='/buynow' element={<BuyNow />} />
          <Route path="/refund-policy" element={<RefundPolicy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/shipping-policy" element={<Shipping />} />
          <Route path="/privacy-policy" element={<Privacy />} />
          <Route path="/contact" element={<Contact />} />
        </Routes>
        <Footer />
      </BrowserRouter>

      {/* ✅ Sonner Toaster */}
      <Toaster position="top-center" richColors />
    </div>
  );
}

export default App;
