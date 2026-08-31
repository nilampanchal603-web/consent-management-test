import './App.css'
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from './pages/Login';
import RegisterComplete from './pages/RegisterComplete';
import Dashboard from './pages/Dashboard';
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
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Entry: land on login */}
          <Route path='/' element={<Navigate to="/login" replace />}></Route>

          {/* Public */}
          <Route path='/login' element={<Login />}></Route>
          <Route path='/register/complete' element={<RegisterComplete />}></Route>
          {/* /signup kept as a redirect so there is a single registration flow (item #1) */}
          <Route path='/signup' element={<Navigate to="/register/complete" replace />}></Route>
          <Route path='/contact' element={<Contact />}></Route>
          <Route path='/newsletter' element={<Newsletter />}></Route>
          <Route path='/request-demo' element={<RequestDemo />}></Route>
          <Route path='/feedback' element={<Feedback />}></Route>

          {/* Protected (require login) */}
          <Route element={<ProtectedRoute />}>
            <Route path='/dashboard' element={<Dashboard />}></Route>
            <Route path='/profile' element={<Profile />}></Route>
            <Route path="/kyc" element={<Kyc />}></Route>
            <Route path="/kyc/aadhaar" element={<AadhaarVerification />}></Route>
            <Route path="/kyc/pan" element={<PanVerification />}></Route>
            <Route path="/kyc/bank-details" element={<BankDetailsVerification />}></Route>
            <Route path="/employment" element={<Employment/>}></Route>
            <Route path="/marketing-preferences" element={<MarketingPreferences/>}></Route>
            <Route path="/document-upload" element={<DocumentUpload/>}></Route>
            <Route path="/support-ticket" element={<SupportTicket/>}></Route>
            <Route path="/settings/privacy" element={<PrivacySettings/>}></Route>
            <Route path="/settings/consents" element={<ConsentRecords/>}></Route>
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />}></Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
