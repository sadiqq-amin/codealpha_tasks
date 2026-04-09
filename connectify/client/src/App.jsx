import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import AuthPage from "./pages/Auth/AuthPage";
import Dashboard from "./pages/Dashboard/Dashboard";
import ProtectedRoute from "./pages/Auth/ProtectedRoute";

function App() {
  return (
    <Router>
      <Routes>
        {/* Dashboard is protected — must be logged in */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Dashboard />} />
        </Route>
        <Route path="/signup" element={<AuthPage mode="signup" />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
      </Routes>
    </Router>
  );
}

export default App;
