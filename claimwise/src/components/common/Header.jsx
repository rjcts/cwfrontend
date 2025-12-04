
import React from 'react';

const Header = () => {
  return (
    <header className="bg-gray-800 text-white shadow-md w-full">
      <div className="flex justify-between items-center px-6 py-4">
        <div className="text-2xl font-light">
          <span className="font-bold text-green-500">Claim</span>Wise
        </div>
        <nav className="space-x-4">
          {/* <button className="hover:bg-gray-700 px-3 py-2 rounded">👤 My Profile</button>
          <button className="hover:bg-gray-700 px-3 py-2 rounded">❓ Support</button> */}
          <button className="border border-white px-4 py-2 rounded hover:bg-white hover:text-gray-800">Sign Out</button>
        </nav>
      </div>
    </header>
  );
};

export default Header;
