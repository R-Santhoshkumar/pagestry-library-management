import React from "react";
import { Link } from "react-router-dom";
import { FaFileUpload } from "react-icons/fa";
import ElibraryPage from "../ElibraryPage";

function AdmElibrary() {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Link to="/AdmAddQuestion" className="lms-btn-primary">
          <FaFileUpload className="h-3.5 w-3.5" />
          Add Digital Resource
        </Link>
      </div>
      <ElibraryPage />
    </div>
  );
}

export default AdmElibrary;
