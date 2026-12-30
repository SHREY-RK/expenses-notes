import {
    Pencil,
    Trash2,
    Plus,
    X,
    CircleDollarSign,
    ReceiptText,
    ListFilter,
    WalletCards,
    Inbox,
    AlertCircle,
    LoaderCircle
} from "lucide-react";


import { useCallback, useEffect, useState } from "react";
import { getExpenses, deleteExpense, getCategories } from "../services/expenseService";
import AddExpense from "../components/AddExpense";
import EditExpense from "../components/EditExpense";

import useMonthYearFilter from "../hooks/useMonthYearFilter";
import MonthYearFilter from "../components/MonthYearFilter";

function Dashboard() {
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [editingExpense, setEditingExpense] = useState(null);

    const [showAddExpense, setShowAddExpense] = useState(false);

    const [categories, setCategories] = useState([]);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const result = await getCategories();

                if (result.success) {
                    setCategories(result.data);
                }
            } catch (err) {
                console.error("Failed to fetch categories:", err);
            }
        };

        fetchCategories();
    }, []);

    const {
        selectedMonth,
        setSelectedMonth,
        selectedYear,
        setSelectedYear,
        availableYears,
        months,

        searchTerm,
        setSearchTerm,
        selectedCategory,
        setSelectedCategory,
        minAmount,
        setMinAmount,
        maxAmount,
        setMaxAmount,
        startDate,
        setStartDate,
        endDate,
        setEndDate,
        sortBy,
        setSortBy,

        filteredTransactions,
        clearAllFilters
    } = useMonthYearFilter(expenses);

    useEffect(() => {
        document.body.style.overflow =
            showAddExpense || editingExpense ? "hidden" : "auto";

        return () => {
            document.body.style.overflow = "auto";
        };
    }, [showAddExpense, editingExpense]);

    // Fetch expenses
    const fetchExpenses = useCallback(async () => {
        try {
            const result = await getExpenses();

            if (result.success) {
                setExpenses(result.data);
                setError("");
            } else {
                setError(result.message);
            }
        } catch (err) {
            setError("Failed to fetch expenses");
        } finally {
            setLoading(false);
        }
    }, []);

    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this expense?"
        );

        if (!confirmDelete) {
            return;
        }

        const result = await deleteExpense(id);

        if (result.success) {
            alert("Expense deleted successfully!");
            fetchExpenses();
        } else {
            alert(result.message);
        }
    };

    // Fetch expenses when Dashboard loads
    useEffect(() => {
        fetchExpenses();
    }, [fetchExpenses]);

    const totalExpenses = expenses.reduce(
        (total, expense) => total + Number(expense.amount),
        0
    );

    const totalTransactions = expenses.length;

    const filterExpenses = filteredTransactions.reduce(
        (total, expense) => total+Number(expense.amount),
        0
    );

    const filterTransactionLen = filteredTransactions.length;

    return (
        <div className="dashboard-container">
            <div className="dashboard-heading">
                <h1>Expense Tracker</h1>
                <p>Welcome to your Daily Expense Tracker!</p>
            </div>

            <MonthYearFilter
                selectedMonth={selectedMonth}
                setSelectedMonth={setSelectedMonth}
                selectedYear={selectedYear}
                setSelectedYear={setSelectedYear}
                availableYears={availableYears}
                months={months}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                categories={categories}
                minAmount={minAmount}
                setMinAmount={setMinAmount}
                maxAmount={maxAmount}
                setMaxAmount={setMaxAmount}
                startDate={startDate}
                setStartDate={setStartDate}
                endDate={endDate}
                setEndDate={setEndDate}
                sortBy={sortBy}
                setSortBy={setSortBy}
                clearAllFilters={clearAllFilters}
            />

            <div className="summary-container">

                <div className="summary-card">
                    <div className="summary-card-heading">
                        <h3>Total Expenses</h3>
                        <span className="summary-card-icon" aria-hidden="true">
                            <CircleDollarSign size={18} />
                        </span>
                    </div>
                    <h2>₹{totalExpenses.toFixed(2)}</h2>
                </div>

                <div className="summary-card">
                    <div className="summary-card-heading">
                        <h3>Total Transactions</h3>
                        <span className="summary-card-icon" aria-hidden="true">
                            <ReceiptText size={18} />
                        </span>
                    </div>
                    <h2>{totalTransactions}</h2>
                </div>
                <div className="summary-card">
                    <div className="summary-card-heading">
                        <h3>Filtered Transactions</h3>
                        <span className="summary-card-icon" aria-hidden="true">
                            <ListFilter size={18} />
                        </span>
                    </div>
                    <h2>{filterTransactionLen}</h2>
                </div>
                

                <div className="summary-card">
                    <div className="summary-card-heading">
                        <h3>Filtered Expenses</h3>
                        <span className="summary-card-icon" aria-hidden="true">
                            <WalletCards size={18} />
                        </span>
                    </div>
                    <h2>₹{filterExpenses.toFixed(2)}</h2>
                </div>

            </div>

            {showAddExpense && (
                <div
                    className="expense-modal-overlay"
                    onClick={() => setShowAddExpense(false)}
                >
                    <div
                        className="expense-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            className="close-modal-btn"
                            onClick={() => setShowAddExpense(false)}
                            aria-label="Close"
                        >
                            <X size={20} />
                        </button>

                        <AddExpense
                            onExpenseAdded={() => {
                                fetchExpenses();
                                setShowAddExpense(false);
                            }}
                        />
                    </div>
                </div>
            )}

            {editingExpense && (
            <div
                className="expense-modal-overlay"
                onClick={() => setEditingExpense(null)}
            >
                <div
                    className="expense-modal"
                    onClick={(e) => e.stopPropagation()}
                >
                    <button
                        className="close-modal-btn"
                        onClick={() => setEditingExpense(null)}
                        aria-label="Close"
                    >
                        <X size={20} />
                    </button>

                    <EditExpense
                        expense={editingExpense}
                        onExpenseUpdated={() => {
                            fetchExpenses();
                            setEditingExpense(null);
                        }}
                    />
                </div>
            </div>
        )}

            <div className="recent-expenses-header">
                <h2>Recent Expenses</h2>
                <div className="add-expense-action">
                    <button
                        className="add-expense-icon-btn"
                        onClick={() => setShowAddExpense(true)}
                        title="Add Expense"
                        aria-label="Add expense"
                    >
                        <Plus size={18} />
                        <span>Add Expense</span>
                    </button>
                </div>
            </div>

            {loading && (
                <p className="loading-message" role="status">
                    <LoaderCircle size={18} className="loading-icon" aria-hidden="true" />
                    <span>Loading expenses...</span>
                </p>
            )}

            {error && (
                <p className="error-message" role="alert">
                    <AlertCircle size={18} aria-hidden="true" />
                    <span>{error}</span>
                </p>
            )}

            {!loading && !error && expenses.length === 0 && (
                <p className="empty-message">
                    <Inbox size={20} aria-hidden="true" />
                    <span>No expenses found. Start by adding one!</span>
                </p>
            )}

            {!loading && !error && expenses.length > 0 && (
                <div className="table-wrapper dashboard-expenses-table-wrapper">
                <table className="expenses-table dashboard-expenses-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Description</th>
                            <th>Expense</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {filteredTransactions.map((expense) => (
                            <tr key={expense.id}>
                                <td>
                                    {new Date(expense.spent_at).toLocaleDateString("en-IN")}
                                </td>

                                <td>
                                    {expense.description || "No description"}
                                </td>

                                <td>
                                    ₹{Number(expense.amount).toLocaleString("en-IN", {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2
                                    })}
                                </td>

                                <td>
                                    <button
                                        className="edit-btn"
                                        title="Edit"
                                        aria-label="Edit expense"
                                        onClick={() => setEditingExpense(expense)}
                                    >
                                        <span className="action-label">Edit</span>
                                        <Pencil className="action-icon" size={16} />
                                    </button>

                                    <button
                                        className="delete-btn"
                                        title="Delete"
                                        aria-label="Delete expense"
                                        onClick={() => handleDelete(expense.id)}
                                    >
                                        <span className="action-label">Delete</span>
                                        <Trash2 className="action-icon" size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                </div>
            )}
        </div>
    );
}

export default Dashboard;
