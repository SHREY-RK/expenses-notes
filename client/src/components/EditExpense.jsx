
import { useState } from "react";
import { updateExpense } from "../services/expenseService";

function EditExpense({ expense, onExpenseUpdated  }) {
    const [amount, setAmount] = useState(expense.amount);
    const [description, setDescription] = useState(
        expense.description || ""
    );

    const handleUpdate = async (e) => {
        e.preventDefault();

        if (!amount || Number(amount) <= 0) {
            alert("Amount must be greater than zero");
            return;
        }

        const expenseData = {
            amount: Number(amount),
            description
        };

        const result = await updateExpense(expense.id, expenseData);

        if (result.success) {
            alert("Expense updated successfully!");
            onExpenseUpdated();
        } else {
            alert(result.message);
        }
    };

    return (
        <div className="edit-expense-section">
            <h2>Edit Expense</h2>
            <p className="edit-expense-subtitle">
                Update the amount or description of this expense.
            </p>

            <form onSubmit={handleUpdate}>
                <input
                    type="number"
                    placeholder="Enter amount"
                    value={amount}
                    required
                    min="0.01"
                    step="0.01"
                    onChange={(e) => setAmount(e.target.value)}
                />

                <input
                    type="text"
                    placeholder="Enter description"
                    value={description}
                    maxLength="100"
                    onChange={(e) => setDescription(e.target.value)}
                />

                <button type="submit">Update Expense</button>
                <button
                    type="button"
                    onClick={onExpenseUpdated}
                >
                    Cancel
                </button>
            </form>
        </div>
    );
}

export default EditExpense;
