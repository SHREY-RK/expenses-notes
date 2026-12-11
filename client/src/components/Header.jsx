import {
    LayoutDashboard,
    HandCoins,
    Wallet,
    ArrowDownLeft,
    ArrowUpRight,
    Tags
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { signOut } from "../services/authService";
import { useAuth } from "../context/AuthContext";

import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { getMoneyTransactions } from "../services/moneyService";
import ThemeToggle from "./ThemeToggle";

function Header() {
    const [pendingCredit, setPendingCredit] = useState(0);
    const [pendingDebit, setPendingDebit] = useState(0);

    const { user } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        const { error } = await signOut();

        if (error) {
            alert(error.message);
            return;
        }

        navigate("/login");
    };


    useEffect(() => {
        const fetchMoneySummary = async () => {
            try {
                const result = await getMoneyTransactions();

                if (result.success) {
                    const transactions = result.data;

                    const credit = transactions
                        .filter(
                            (item) =>
                                item.transaction_type === "credit" &&
                                item.status === "pending"
                        )
                        .reduce(
                            (total, item) =>
                                total +
                                Number(item.amount) -
                                Number(item.paid_amount),
                            0
                        );

                    const debit = transactions
                        .filter(
                            (item) =>
                                item.transaction_type === "debit" &&
                                item.status === "pending"
                        )
                        .reduce(
                            (total, item) =>
                                total +
                                Number(item.amount) -
                                Number(item.paid_amount),
                            0
                        );

                    setPendingCredit(credit);
                    setPendingDebit(debit);
                }
            } catch (error) {
                console.error("Failed to fetch money summary:", error);
            }
        };

        fetchMoneySummary();

        window.addEventListener(
            "moneyTransactionsUpdated",
            fetchMoneySummary
        );

        return () => {
            window.removeEventListener(
                "moneyTransactionsUpdated",
                fetchMoneySummary
            );
        };
    }, [user?.id]);

    const formatAmount = (amount) =>
        `₹${amount.toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;

    return (
        <header className="app-header">
            <div className="header-top">
                <div className="header-brand-row">
                    <h2>Expense Tracker</h2>
                    <ThemeToggle />
                </div>

                <nav className="header-nav">
                    <NavLink to="/" aria-label="Dashboard">
                        <LayoutDashboard size={17} />
                        <span>Dashboard</span>
                    </NavLink>

                    <NavLink to="/credit" aria-label="Credit">
                        <HandCoins size={17} />
                        <span>Credit</span>
                    </NavLink>

                    <NavLink to="/debit" aria-label="Debit">
                        <Wallet size={17} />
                        <span>Debit</span>
                    </NavLink>
                    <NavLink to="/categories" aria-label="Categories">
                        <Tags size={17} />
                        <span>Categories</span>
                    </NavLink>
                    {user && (
                        <button
                            className="logout-btn"
                            onClick={handleLogout}
                            aria-label="Logout"
                        >
                            <LogOut size={18} />
                            <span>Logout</span>
                        </button>
                    )}
                </nav>
            </div>

            <div className="header-summary">
                <div className="header-credit">
                    <ArrowDownLeft size={20} />
                    <span>Pending Credit</span>
                    <strong>{formatAmount(pendingCredit)}</strong>
                </div>

                <div className="header-debit">
                    <ArrowUpRight size={20} />
                    <span>Pending Debit</span>
                    <strong>{formatAmount(pendingDebit)}</strong>
                </div>
            </div>
        </header>
    );
}

export default Header;