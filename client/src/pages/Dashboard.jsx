import { Pencil, Trash2, Plus, X } from "lucide-react";


import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";

import { getExpenses, deleteExpense } from "../services/expenseService";

import AddExpense from "../components/AddExpense";
import EditExpense from "../components/EditExpense";

import useMonthYearFilter from "../hooks/useMonthYearFilter";
import MonthYearFilter from "../components/MonthYearFilter";

function Dashboard() {
    const queryClient = useQueryClient();
    const { user } = useAuth();
    const {
        data: expenses = [],
        isLoading: loading,
        error: queryError,
    } = useQuery({
        queryKey: ["expenses", user?.id],
        enabled: !!user?.id,
        queryFn: async () => {
            const result = await getExpenses();

            if (!result.success) {
                throw new Error(result.message || "Failed to fetch expenses");
            }

            return result.data;
        },
    });

    const error = queryError?.message || "";
    const [editingExpense, setEditingExpense] = useState(null);

    const [showAddExpense, setShowAddExpense] = useState(false);

    const {
        selectedMonth,
        setSelectedMonth,
        selectedYear,
        setSelectedYear,
        availableYears,
        months,
        filteredTransactions
    } = useMonthYearFilter(expenses);

    useEffect(() => {
        document.body.style.overflow =
            showAddExpense || editingExpense ? "hidden" : "auto";

        return () => {
            document.body.style.overflow = "auto";
        };
    }, [showAddExpense, editingExpense]);

    // // Fetch expenses
    // const fetchExpenses = useCallback(async () => {
    //     try {
    //         const result = await getExpenses();

    //         if (result.success) {
    //             setExpenses(result.data);
    //             setError("");
    //         } else {
    //             setError(result.message);
    //         }
    //     } catch (err) {
    //         setError("Failed to fetch expenses");
    //     } finally {
    //         setLoading(false);
    //     }
    // }, []);

    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this expense?"
        );

        if (!confirmDelete) return;

        const result = await deleteExpense(id);

        if (result.success) {
            alert("Expense deleted successfully!");

            queryClient.invalidateQueries({
                queryKey: ["expenses", user?.id],
            });
        } else {
            alert(result.message);
        }
    };

    // // Fetch expenses when Dashboard loads
    // useEffect(() => {
    //     fetchExpenses();
    // }, [fetchExpenses]);

    const totalExpenses = expenses.reduce(
        (total, expense) => total + Number(expense.amount),
        0
    );

    const totalTransactions = expenses.length;

    const currentMonthExpenses = filteredTransactions.reduce(
        (total, expense) => total+Number(expense.amount),
        0
    );

    const currMonthTransaction = filteredTransactions.length;

    return (
        <div className="dashboard-container">
            <h1>Expense Tracker</h1>
            <p>Welcome to your Daily Expense Tracker!</p>

            <MonthYearFilter
                selectedMonth={selectedMonth}
                setSelectedMonth={setSelectedMonth}
                selectedYear={selectedYear}
                setSelectedYear={setSelectedYear}
                availableYears={availableYears}
                months={months}
            />

            <div className="summary-container">

                <div className="summary-card">
                    <h3>Total Transactions</h3>
                    <h2>{totalTransactions}</h2>
                </div>
                <div className="summary-card">
                    <h3>Total Expenses</h3>
                    <h2>₹{totalExpenses.toFixed(2)}</h2>
                </div>

                <div className="summary-card">
                    <h3>Current Month Transactions</h3>
                    <h2>{currMonthTransaction}</h2>
                </div>
                

                <div className="summary-card">
                    <h3>This Month</h3>
                    <h2>₹{currentMonthExpenses.toFixed(2)}</h2>
                </div>

            </div>

            <div className="add-expense-action">
                <button
                    className="add-expense-icon-btn"
                    onClick={() => setShowAddExpense(true)}
                    title="Add Expense"
                    aria-label="Add expense"
                >
                    <Plus size={20} />
                    <span>Add Expense</span>
                </button>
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
                                queryClient.invalidateQueries({
                                    queryKey: ["expenses", user?.id],
                                });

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
                            queryClient.invalidateQueries({
                                queryKey: ["expenses", user?.id],
                            });

                            setEditingExpense(null);
                        }}
                    />
                </div>
            </div>
        )}

            <h2>Recent Expenses</h2>

            {loading && <p className="loading-message">Loading expenses...</p>}

            {error && <p className="error-message">{error}</p>}

            {!loading && !error && expenses.length === 0 && (
                <p className="empty-message">No expenses found. Start by adding one!</p>
            )}

            {!loading && !error && expenses.length > 0 && (
                <div className="table-wrapper">
                <table className="expenses-table">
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
