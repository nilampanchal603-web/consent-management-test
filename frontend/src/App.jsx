import './App.css'
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Signup from './pages/Signup';
import Login from './pages/Login';
import Profile from './pages/Profile';
import Contact from './pages/Contact';
import Newsletter from './pages/NewSletter';
import RequestDemo from './pages/RequestDemo';
import Kyc from './pages/Kyc';
import AadhaarVerification from './pages/AadhaarVerification';
import PanVerification from './pages/panVerification';
import BankDetailsVerification from './pages/BankDetailsVerification';
import Employment from './pages/Employment';
import MarketingPreferences from './pages/MarketingPreferences';
import DocumentUpload from './pages/DocumentUpload';
import SupportTicket from './pages/SupportTicket';
import Feedback from './pages/Feedback';
import PrivacySettings from './pages/PrivacySettings';
import ConsentRecords from './pages/ConsentRecords';


function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path='/signup' element={<Signup />}></Route>
          <Route path='/login' element={<Login />}></Route>
          <Route path='/profile' element={<Profile />}></Route>
          <Route path='/contact' element={<Contact />}></Route>
          <Route path='/newsletter' element={<Newsletter />}></Route>
          <Route path='/request-demo' element={<RequestDemo />}></Route>
          <Route path="/kyc" element={<Kyc />}></Route>
          <Route path="/kyc/aadhaar" element={<AadhaarVerification />}></Route>
          <Route path="/kyc/pan" element={<PanVerification />}></Route>
          <Route path="/kyc/bank-details" element={<BankDetailsVerification />}></Route>
          <Route path="/employment" element={<Employment/>}></Route>
          <Route path="/marketing-preferences" element={<MarketingPreferences/>}></Route>
          <Route path="/document-upload" element={<DocumentUpload/>}></Route>
          <Route path="/support-ticket" element={<SupportTicket/>}></Route>
          <Route path="/feedback" element={<Feedback/>}></Route>
          <Route path="/settings/privacy" element={<PrivacySettings/>}></Route>
          <Route path="/settings/consents" element={<ConsentRecords/>}></Route>
        </Routes>
      </BrowserRouter >
    </>
  )
}

export default App
