import React from "react";
import { Outlet } from "react-router-dom";
import TopBar from "../components/TopBar.jsx";
import Footer from "../components/Footer.jsx";

function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F4F8] text-[#232129] dark:bg-[#2C2C2C] dark:text-[#E4E4E4] transition-colors duration-200">
      <TopBar />
      <main className="flex-1 w-full">
        <div className="w-full px-4 py-6 sm:px-6 sm:py-8 lg:px-8 xl:px-10">
          <Outlet />
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default Layout;
