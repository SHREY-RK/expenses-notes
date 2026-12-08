import { BrowserRouter, Routes, Route } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import Credit from "./pages/Credit";
import Debit from "./pages/Debit";

import Header from "./components/Header";
import Footer from "./components/Footer";

import "./App.css";

function App() {
    return (
        <BrowserRouter>
            <Header />

            <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/credit" element={<Credit />} />
                <Route path="/debit" element={<Debit />} />
            </Routes>

            <Footer />
        </BrowserRouter>
    );
}

export default App;