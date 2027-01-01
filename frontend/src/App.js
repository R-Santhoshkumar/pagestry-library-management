import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import CommandPalette from "./components/CommandPalette.jsx";
import ProtectedRoute from "./components/ProtectedRoute";

import Layout from "./pages/Layout.jsx";
import HomePage from "./pages/HomePage.jsx";
import ServicePage from "./pages/ServicePage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import SearchPage from "./pages/SearchPage.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import HelpPage from "./pages/HelpPage.jsx";
import ResultPage from "./pages/ResultPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import ElibraryPage from "./pages/ElibraryPage.jsx";
import PreviewPage from "./pages/PreviewPage.jsx";
import ReturnServicePage from "./pages/ReturnServicePage.jsx";
import ReturnPreviewPage from "./pages/ReturnPreviewPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import AdmTopBar from "./components/AdmTopBar.jsx";

import AdmLayout from "./pages/Admin/AdmLayout.jsx";
import AdmHome from "./pages/Admin/AdmHome.jsx";
import AdmAbout from "./pages/Admin/AdmAbout.jsx";
import AdmDashboard from "./pages/Admin/AdmDashboard.jsx";
import AdmServices from "./pages/Admin/AdmServices.jsx";
import AdmElibrary from "./pages/Admin/AdmElibrary.jsx";
import AdmSearchPage from "./pages/Admin/AdmSearchPage.jsx";
import AdmAddBook from "./pages/Admin/AdmAddBook.jsx";
import AdmPreviewPage from "./pages/Admin/AdmPreviewPage.jsx";
import AdmDeletePage from "./pages/Admin/AdmDeleteBook.jsx";
import AdmDeletePreview from "./pages/Admin/AdmDeletePreview.jsx";
import AdmSearchPreview from "./pages/Admin/AdmSearchPreview.jsx";
import AdmNotificationPreview from "./pages/Admin/AdmNotificationPreview.jsx";
import AdmReturnBook from "./pages/Admin/AdmReturnBook.jsx";
import AdmReturnPreview from "./pages/Admin/AdmReturnPreview.jsx";
import AdmBorrowBook from "./pages/Admin/AdmBorrowBook.jsx";
import AdmBorrowPreview from "./pages/Admin/AdmBorrowPreiview.jsx";
import AdmEditPreview from "./pages/Admin/AdmEditPreview.jsx";
import AdmEditPage from "./pages/Admin/AdmEditBook.jsx";
import AdmAddQuestions from "./pages/Admin/AdmAddQuestion.jsx";
import AdmSearchBookOnline from "./pages/Admin/AdmSearchBookOnline.jsx";
import AdmLogs from "./pages/Admin/AdmLogs.jsx";

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <Router>
            <CommandPalette />
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="/Search" element={<SearchPage />} />
                <Route path="/Services" element={<ServicePage />} />
                <Route path="/ReturnServices" element={<ReturnServicePage />} />
                <Route path="/Dashboard" element={<DashboardPage />} />
                <Route path="/About" element={<AboutPage />} />
                <Route path="/Help" element={<HelpPage />} />
                <Route path="/ResultPage" element={<ResultPage />} />
                <Route path="/PreviewPage" element={<PreviewPage />} />
                <Route path="/ReturnPreviewPage" element={<ReturnPreviewPage />} />
                <Route path="/LoginPage" element={<LoginPage />} />
                <Route path="/Elibrary" element={<ElibraryPage />} />
                <Route path="/AdmTopBar" element={<AdmTopBar />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              <Route
                path="/"
                element={
                  <ProtectedRoute allowedRoles={["admin", "librarian"]}>
                    <AdmLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/AdmHome" element={<AdmHome />} />
                <Route path="/AdmServices" element={<AdmServices />} />
                <Route path="/AdmAbout" element={<AdmAbout />} />
                <Route path="/AdmElibrary" element={<AdmElibrary />} />
                <Route path="/AdmDashboard" element={<AdmDashboard />} />
                <Route path="/AdmSearchPage" element={<AdmSearchPage />} />
                <Route path="/AdmAddBook" element={<AdmAddBook />} />
                <Route path="/AdmPreviewPage" element={<AdmPreviewPage />} />
                <Route path="/AdmSearchPreview" element={<AdmSearchPreview />} />
                <Route path="/notification/:id" element={<AdmNotificationPreview />} />
                <Route path="/AdmReturnBook" element={<AdmReturnBook />} />
                <Route path="/AdmReturnPreview" element={<AdmReturnPreview />} />
                <Route path="/AdmBorrowBook" element={<AdmBorrowBook />} />
                <Route path="/AdmBorrowPreview" element={<AdmBorrowPreview />} />
                <Route path="/AdmEditPreview" element={<AdmEditPreview />} />
                <Route path="/AdmEditPage" element={<AdmEditPage />} />
                <Route path="/AdmAddQuestion" element={<AdmAddQuestions />} />
                <Route path="/AdmSearchOnline" element={<AdmSearchBookOnline />} />
                <Route path="/AdmLogs" element={<AdmLogs />} />
                <Route
                  path="/AdmDeleteBook"
                  element={
                    <ProtectedRoute allowedRoles={["admin"]}>
                      <AdmDeletePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/AdmDeletePreview"
                  element={
                    <ProtectedRoute allowedRoles={["admin"]}>
                      <AdmDeletePreview />
                    </ProtectedRoute>
                  }
                />
              </Route>
            </Routes>
          </Router>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
