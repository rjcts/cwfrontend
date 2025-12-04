import React from "react";
// import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
// import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
// import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import { IoSettings } from "react-icons/io5";

export default function Navbar() {
  return (
    <nav className="w-full bg-white shadow-sm px-6 py-3 flex items-center justify-between">
      
      {/* LEFT SIDE */}
      <div>
        <h1 className="text-2xl font-bold text-green-700">ClaimWise</h1>
        <h3 className="text-sm text-gray-500 -mt-1">Claim Management System</h3>
      </div>

      {/* RIGHT SIDE */}
      <div className="flex items-center gap-6 ">

        {/* USER INFO */}
        <div className="flex items-center gap-6 ">
          {/* <AccountCircleIcon className="text-gray-700" fontSize="large" /> */}
          <div className="text-sm leading-tight">
            <p className="font-semibold text-gray-800">John Doe</p>
            <p className="text-gray-500 text-xs">Claim ID: CW-2025-001</p>
            <p className="text-gray-500 text-xs">john.doe@example.com</p>
          </div>
        </div>

        {/* NOTIFICATION */}
        {/* <NotificationsNoneIcon className="text-gray-700 cursor-pointer" /> */}

        {/* SETTINGS */}
        {/* <SettingsOutlinedIcon className="text-gray-700 cursor-pointer" /> */}
        <IoSettings className="text-gray-700 cursor-pointer" />

      </div>
    </nav>
  );
}
