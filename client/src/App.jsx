
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import Credit from "./pages/Credit";
import Debit from "./pages/Debit";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Categories from "./pages/Categories";

import Header from "./components/Header";
import PublicHeader from "./components/PublicHeader";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

import "./App.css";

function AppLayout() {
    const location = useLocation();

    const isPublicPage =
        location.pathname === "/login" ||
        location.pathname === "/register";

    return (
        <>
            {isPublicPage ? <PublicHeader /> : <Header />}

            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                <Route
                    path="/"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/credit"
                    element={
                        <ProtectedRoute>
                            <Credit />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/debit"
                    element={
                        <ProtectedRoute>
                            <Debit />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/categories"
                    element={
                        <ProtectedRoute>
                            <Categories />
                        </ProtectedRoute>
                    }
                />
            </Routes>

            <Footer />
        </>
    );
}

function App() {
    return (
        <BrowserRouter>
            <AppLayout />
        </BrowserRouter>
    );
}

export default App;
