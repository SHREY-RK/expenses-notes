import {
    LayoutDashboard,
    HandCoins,
    Wallet,
    ArrowDownLeft,
    ArrowUpRight
} from "lucide-react";

import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { getMoneyTransactions } from "../services/moneyService";

function Header() {
    const [pendingCredit, setPendingCredit] = useState(0);
    const [pendingDebit, setPendingDebit] = useState(0);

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
    }, []);

    const formatAmount = (amount) =>
        `₹${amount.toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;

    return (
        <header className="app-header">
            <div className="header-top">
                <h2>Expense Tracker</h2>

                <nav className="header-nav">
                    <NavLink to="/">
                        <LayoutDashboard size={17} />
                        <span>Dashboard</span>
                    </NavLink>

                    <NavLink to="/credit">
                        <HandCoins size={17} />
                        <span>Credit</span>
                    </NavLink>

                    <NavLink to="/debit">
                        <Wallet size={17} />
                        <span>Debit</span>
                    </NavLink>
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