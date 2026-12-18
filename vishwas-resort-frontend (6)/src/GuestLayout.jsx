// src/GuestLayout.jsx
import { Outlet } from "react-router-dom";
import Navbar from "./GuestNavbar"; // Importing the Navbar we'll make next

function GuestLayout() {
  return (
    <div className="app-layout">
      {/* 1. Header Navbar stays persistent on all guest routes */}
      <Navbar />
      
      {/* 2. The active child route's component gets injected here */}
      <main className="content-container">
        <Outlet />
      </main>
    </div>
  );
}

export default GuestLayout;