import React from "react";

function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200/80 dark:border-[#464646] bg-white dark:bg-[#232323] transition-colors duration-200">
      <div className="flex w-full items-center justify-center px-4 py-5 sm:px-6 lg:px-8 xl:px-10">
        <p className="text-xs font-medium text-slate-500 dark:text-[#A0A0A0]">
          © {new Date().getFullYear()} Pagestry. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
