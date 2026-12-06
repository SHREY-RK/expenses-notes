
import { useCallback, useEffect, useState } from "react";
import { getExpenses } from "../services/expenseService";
import AddExpense from "../components/AddExpense";

function Dashboard() {
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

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

    // Fetch expenses when Dashboard loads
    useEffect(() => {
        fetchExpenses();
    }, [fetchExpenses]);

    return (
        <div>
            <h1>Expense Tracker</h1>
            <p>Welcome to your Daily Expense Tracker!</p>

            <AddExpense onExpenseAdded={fetchExpenses} />

            <h2>Recent Expenses</h2>

            {loading && <p>Loading expenses...</p>}

            {error && <p>{error}</p>}

            {!loading && !error && expenses.length === 0 && (
                <p>No expenses found.</p>
            )}

            {expenses.map((expense) => (
                <div key={expense.id}>
                    <h3>{expense.description || "No description"}</h3>
                    <p>Amount: ₹{expense.amount}</p>
                    <p>
                        Category: {expense.categories?.icon}{" "}
                        {expense.categories?.name}
                    </p>
                    <hr />
                </div>
            ))}
        </div>
    );
}

export default Dashboard;
