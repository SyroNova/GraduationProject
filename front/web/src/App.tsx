import EnterPage from "./pages/EnterPage"
import LandingPage from "./pages/LandingPage"
import { Route, Routes } from "react-router-dom"
import { ProfileImageProvider } from './context/ProfileImageProvider.tsx';
// User imports
import LoginUser from "./pages/User/LoginUser"
import RegisterPageUser from "./pages/User/RegisterPageUser"
import CurriculumPage from "./pages/User/CurriculumPage"
import DashboardUser from "./pages/User/DashboardUser"
import DashboardHomeUser from "./components/User/DashboardUser/DashboardHome.tsx"
import DashboardSaves from "./components/User/DashboardUser/DashboardSaves"
import DashboardNotifications from "./components/shared/Notification/DashboardNotifications.tsx"
import DashboardHelp from "./components/User/DashboardUser/DashboardHelp"
import DashboardOffer from "./components/shared/Offer/DashboardOffer.tsx"
import DashboardMeUser from "./components/User/DashboardUser/DashboardMe"
// Company imports
import LoginCompany from "./pages/Company/LoginCompany"
import DashboardCompany from "./pages/Company/DashboardCompany.tsx"
import DashboardHomeCompany from "./components/Company/Dashboard/DashboardHome.tsx"
import DashboardMeCompany from "./components/Company/Dashboard/DashboardMe.tsx"
import DashboardCandidates from "./components/Company/Dashboard/DashboardCandidates.tsx";
import DashboardOfferCreate from "./components/Company/Dashboard/DashboardOfferCreate.tsx";
import DashboardCurriculumView from "./components/User/DashboardUser/DashboardCurriculumView.tsx";
import ProtectedRoute from "./utils/ProtectedRoute.tsx";

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/enter" element={<EnterPage />} />

      <Route path="/login/user" element={<LoginUser />} />
      <Route path="/register/user" element={<RegisterPageUser />} />
      <Route path="/verify/user" element={<RegisterPageUser currentStep="verify"/>} />

      <Route path ="/login/company" element={<LoginCompany />} />

      {/* User routes */}
      <Route element={<ProtectedRoute allowedRoles={["USER"]} />}>
        <Route path="/curriculum" element={<CurriculumPage />} />

        <Route path="/dashboard/user" element={
          <ProfileImageProvider>
            <DashboardUser />
          </ProfileImageProvider>
        }>
          <Route path='me' element={<DashboardMeUser />}/>
          <Route path="home" element={<DashboardHomeUser />}/>
          <Route path="offer/:id" element={<DashboardOffer />}/>
          <Route path="curriculum" element={<DashboardCurriculumView />}/>
          <Route path="saves" element={<DashboardSaves />}/>
          <Route path="notifications" element={<DashboardNotifications />}/>
          <Route path="help" element={<DashboardHelp />}/>
        </Route>
      </Route>

      {/* Company routes */}
      <Route element={<ProtectedRoute allowedRoles={["COMPANY"]}/>}>
        <Route path="/dashboard/company" element={<DashboardCompany />}>
          <Route path="home" element={<DashboardHomeCompany />}/>
          <Route path="me" element={<DashboardMeCompany />}/>
          <Route path="offer/:id" element={<DashboardOffer />}/>
          <Route path="offer/create" element={<DashboardOfferCreate />}/>
          <Route path="offer/edit/:id" element={<DashboardOfferCreate />}/>
          <Route path="candidates" element={<DashboardCandidates />}/>
          <Route path="candidate/:idUser/:idResume" element={<DashboardCurriculumView />}/>
          <Route path="notifications" element={<DashboardNotifications />}/>
        </Route> 
      </Route>
    </Routes>
  )
}

export default App
