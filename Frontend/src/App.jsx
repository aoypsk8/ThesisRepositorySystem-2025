import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import React, { useEffect } from "react";
import { useSelector } from "react-redux";
import { PrimeReactProvider } from 'primereact/api';

// Import PWA Install Prompt
import PWAInstallPrompt from "./components/PWAInstallPrompt";

import 'react-toastify/dist/ReactToastify.css';
import 'primereact/resources/themes/saga-blue/theme.css';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';

import NotFound from "./components/error/notfound";
import LoginComponent from "./components/auth/LoginComponent";
import RegisterComponent from "./components/auth/RegisterComponent";
import ForgetPasswordComponet from "./components/auth/ForgetPasswordComponet";

import HomePageAdmin from "./components/admin/HomePageAdmin";
import HomePageStudent from "./components/student/HomePageStudent";
import HomePageTeacher from "./components/teacher/HomePageTeacher";

import UploadThesis from "./components/admin/upload/UploadThesis";
import DashboardAdmin from "./components/admin/DashboardAdmin";
import AllThesisPage from "./components/admin/thesis/AllThesisPage";

import AdminPage from "./components/admin/management/AdminPage";
import RolePage from "./components/admin/management/RolePage";
import FacultyPage from "./components/admin/management/FacultyPage";
import DepartmentPage from "./components/admin/management/DepartmentPage";
import MajorPage from "./components/admin/management/MajorPage";
import AdvisorPage from "./components/admin/management/AdvisorPage";
import ThesisPage from "./components/admin/management/ThesisPage";
import UserPage from "./components/admin/management/UserPage";

import UserReport from "./components/admin/report/UserReport";
import AdminReport from "./components/admin/report/AdminReport";
import RoleReport from "./components/admin/report/RoleReport";
import ReportThesisByFaculty from "./components/admin/report/FacultyReport";
import ReportThesisByDepartment from "./components/admin/report/DepartmentReport";
import ReportThesisByMajor from "./components/admin/report/MajorReport";
import AdvisorReport from "./components/admin/report/AdvisorReport";
import ThesisReport from "./components/admin/report/ThesisReport";
import ThesisViewReport from "./components/admin/report/ThesisViewReport";

import Top3 from "./components/subComponents/Top3";
import WatchHistory from "./components/subComponents/HistoryWatch";
import FavoritePage from "./components/subComponents/FavoritePage";

import ThesisViewer from "./utils/ThesisViewer"; // ✅ Import this
import { checkTokenExpiration } from "./features/user/userActions";

export default function App() {
  const { isAuthenticated, userInfo } = useSelector(state => state.user);
  const role = userInfo?.RoleName;

  useEffect(() => {
    checkTokenExpiration();
  }, []);

  return (
    <PrimeReactProvider>
      <>
        <BrowserRouter>
          <Routes>
          {/* Redirect root to proper dashboard */}
          <Route path="/"
            element={
              isAuthenticated ? (
                role === 'Admin' ? <Navigate to="/admin/home" replace /> :
                  role === 'Teacher' ? <Navigate to="/teacher/home" replace /> :
                    role === 'Student' ? <Navigate to="/student/home" replace /> :
                      <Navigate to="/login" replace />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          {/* Login & Register */}
          <Route path="/login"
            element={
              isAuthenticated ? (
                role === 'Admin' ? <Navigate to="/admin/home" replace /> :
                  role === 'Teacher' ? <Navigate to="/teacher/home" replace /> :
                    role === 'Student' ? <Navigate to="/student/home" replace /> :
                      <Navigate to="/login" replace />
              ) : (
                <LoginComponent />
              )
            }
          />
          <Route path="/register" element={<RegisterComponent />} />
          <Route path="/forgetPassword" element={<ForgetPasswordComponet />} />

          {/* ---------------- Admin Routes ---------------- */}
          <Route path="/admin/home" element={isAuthenticated && role === 'Admin' ? <HomePageAdmin /> : <Navigate to="/login" replace />}>
            <Route path="" element={<DashboardAdmin />} />
            <Route path="upload" element={<UploadThesis />} />
            <Route path="thesiss" element={<AllThesisPage />} />
            <Route path="history" element={<WatchHistory />} />
            <Route path="favorite" element={<FavoritePage />} />

            {/* Management */}
            <Route path="management/user" element={<UserPage />} />
            <Route path="management/admin" element={<AdminPage />} />
            <Route path="management/role" element={<RolePage />} />
            <Route path="management/faculty" element={<FacultyPage />} />
            <Route path="management/department" element={<DepartmentPage />} />
            <Route path="management/major" element={<MajorPage />} />
            <Route path="management/advisor" element={<AdvisorPage />} />
            <Route path="management/thesis" element={<ThesisPage />} />

            {/* Reports */}
            <Route path="report/user" element={<UserReport />} />
            <Route path="report/admin" element={<AdminReport />} />
            <Route path="report/role" element={<RoleReport />} />
            <Route path="report/faculty" element={<ReportThesisByFaculty />} />
            <Route path="report/deleteDepartment" element={<ReportThesisByDepartment />} />
            <Route path="report/major" element={<ReportThesisByMajor />} />
            <Route path="report/advisor" element={<AdvisorReport />} />
            <Route path="report/thesis" element={<ThesisReport />} />
            <Route path="report/thesisView" element={<ThesisViewReport />} />
          </Route>

          {/* ---------------- Student Routes ---------------- */}
          <Route path="/student/home" element={isAuthenticated && role === 'Student' ? <HomePageStudent /> : <Navigate to="/login" replace />}>
            <Route path="" element={<AllThesisPage />} />
            <Route path="top3" element={<Top3 />} />
            <Route path="history" element={<WatchHistory />} />
            <Route path="favorite" element={<FavoritePage />} />
          </Route>

          {/* ---------------- Teacher Routes ---------------- */}
          <Route path="/teacher/home" element={isAuthenticated && role === 'Teacher' ? <HomePageTeacher /> : <Navigate to="/login" replace />}>
            <Route path="" element={<AllThesisPage />} />
            <Route path="upload" element={<UploadThesis />} />
            <Route path="top3" element={<Top3 />} />
            <Route path="history" element={<WatchHistory />} />
            <Route path="favorite" element={<FavoritePage />} />
          </Route>

          {/* ✅ Thesis PDF Viewer – Available to all roles */}
          <Route
            path="/thesis/:id"
            element={isAuthenticated ? <ThesisViewer /> : <Navigate to="/login" replace />}
          />

          {/* Not Found Page */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        </BrowserRouter>
        <PWAInstallPrompt />
      </>
    </PrimeReactProvider>
  );
}
