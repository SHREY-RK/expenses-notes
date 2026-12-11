
import { useEffect, useState } from "react";
import { getCategories, createExpense } from "../services/expenseService";

function AddExpense({onExpenseAdded }) {
    const [categories, setCategories] = useState([]);
    const [amount, setAmount] = useState("");
    const [description, setDescription] = useState("");
    const [categoryId, setCategoryId] = useState("");

    const defaultCategories = categories.filter(
        (category) => category.user_id === null
    );


    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!amount || !categoryId) {
            alert("Amount and category are required");
            return;
        }

        if (Number(amount) <= 0) {
            alert("Amount must be greater than zero");
            return;
        }

        const expenseData = {
            amount: Number(amount),
            description,
            category_id: categoryId
        };

        const result = await createExpense(expenseData);

        if (result.success) {
            alert("Expense added successfully!");

            setAmount("");
            setDescription("");
            setCategoryId("");

            onExpenseAdded();
        } else {
            alert(result.message);
        }
    };

    useEffect(() => {
        const fetchCategories = async () => {
            const result = await getCategories();

            if (result.success) {
                setCategories(result.data);
            }
        };

        fetchCategories();
    }, []);

    return (
        <div className="add-expense-section">
            <h2>Add New Expense</h2>

            <form onSubmit={handleSubmit}>
                <input
                    type="number"
                    placeholder="Enter amount"
                    value={amount}
                    min="0.01"
                    step="0.01"
                    onChange={(e) => setAmount(e.target.value)}
                    required
                />

                <input
                    type="text"
                    placeholder="Enter description"
                    value={description}
                    maxLength="100"
                    onChange={(e) => setDescription(e.target.value)}
                />

                <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    required
                >
                    <option value="">Select Category</option>

                    {defaultCategories.map((category) => (
                        <option key={category.id} value={category.id}>
                            {category.icon} {category.name}
                        </option>
                    ))}
                </select>

                <button type="submit">
                    Add Expense
                </button>
            </form>
        </div>
    );
}

export default AddExpense;
