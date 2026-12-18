// src/App.jsx
import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./Home";
import CustomerLoginPage from "./CustomerLoginPage";
import CustomerRegisterPage from "./CustomerRegisterPage";
import ForgotPasswordPage from "./ForgotPasswordPage";
import GuestDetails from "./GuestDetails";
import PlanYourStay from "./PlanYourStay";
import FoodPreferences from "./FoodPreferences";
import BookingSummary from "./BookingSummary";
import MyBookings from "./MyBookings";
import MyReviews from "./MyReviews";
import GuestHome from "./GuestHome";
import GuestLayout from "./GuestLayout"; 
import AdminLogin from "./AdminLogin";
import Dashboard from "./Dashboard";  
import Bookings from "./Bookings";
import Rooms from "./Rooms";
import AdminReviews from "./AdminReviews";
import MealsKitchen from "./MealsKitchen";
import AdminGallery from "./AdminGallery";
import AdminSettings from "./AdminSettings";
// 1. Protection Wrapper: Checks for the admin token before rendering the dashboard
const ProtectedAdminRoute = ({ children }) => {
  const token = localStorage.getItem('adminToken');
  
  // If no admin token exists, bounce them straight to the admin login page
  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }
  
  return children;
};

function App() {
  return (
    <Routes>
      {/* Auth Routes */}
      <Route path="/guest/login" element={<CustomerLoginPage />} />
      <Route path="/guest/register" element={<CustomerRegisterPage />} />
      <Route path="/guest/forgot-password" element={<ForgotPasswordPage />} />
      
      {/* Admin Login (Kept cleanly outside the dashboard layout) */}
      <Route path="/admin/login" element={<AdminLogin />} />
      
      {/* 2. Protected Admin Dashboard Route */}
      <Route 
        path="/admin/dashboard" 
        element={
          <ProtectedAdminRoute>
            <Dashboard />
          </ProtectedAdminRoute>
        } 
      />
      <Route path="/admin/bookings" element={<ProtectedAdminRoute><Bookings /></ProtectedAdminRoute>} />
      <Route path="/admin/rooms" element={<ProtectedAdminRoute><Rooms /></ProtectedAdminRoute>} />
      <Route path="/admin/reviews" element={<ProtectedAdminRoute><AdminReviews /></ProtectedAdminRoute>} />
      <Route path="/admin/meals" element={<ProtectedAdminRoute><MealsKitchen /></ProtectedAdminRoute>} />
      <Route path="/admin/gallery" element={<ProtectedAdminRoute><AdminGallery /></ProtectedAdminRoute>} />
      <Route path="/admin/settings" element={<ProtectedAdminRoute><AdminSettings /></ProtectedAdminRoute>} />

      {/* The public landing page has its own hero-styled navbar built in,
          so it stays outside GuestLayout (which adds the persistent
          in-app GuestNavbar for the rest of the booking flow) - having
          both wrapped the landing page in two stacked navbars. */}
      <Route path="/" element={<Home />} />

      {/* The Global Layout Wrapper */}
      <Route element={<GuestLayout />}>
        <Route path="/guest/home" element={<GuestHome />} />
        
        <Route path="/guest/details" element={<GuestDetails />} />
        <Route path="/guest-details" element={<GuestDetails />} />
        <Route path="/booking" element={<Navigate to="/guest/login" replace />} />

        <Route path="/guest/plan-your-stay" element={<PlanYourStay />} />
        <Route path="/guest/food-preferences" element={<FoodPreferences />} />
        <Route path="/guest/summary-payment" element={<BookingSummary />} />
        
        <Route path="/guest/my-bookings" element={<MyBookings />} />
        <Route path="/guest/my-reviews" element={<MyReviews />} />
        
        
        
        {/* REMOVED: The duplicate /admin/login route that was sitting inside the GuestLayout wrapper */}
      </Route>
    </Routes>
  );
}

export default App;
