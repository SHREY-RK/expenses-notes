
import { useCallback, useEffect, useState } from "react";
import { Plus, ArrowLeft } from "lucide-react";

import {
    getCategories,
    getExpenses,
    createCategory,
    createExpense
} from "../services/expenseService";

const rupeeFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
});

const formatRupees = (amount) => rupeeFormatter.format(Number(amount));

function Categories() {

    const getTodayDate = () => {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    
    const [categories, setCategories] = useState([]);
    const [expenses, setExpenses] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);

    const [categoryName, setCategoryName] = useState("");
    const [showAddCategory, setShowAddCategory] = useState(false);

    const [showAddExpense, setShowAddExpense] = useState(false);
    const [expenseAmount, setExpenseAmount] = useState("");
    const [expenseDescription, setExpenseDescription] = useState("");
    const [expenseDate, setExpenseDate] = useState(getTodayDate());

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (selectedCategory) {
            setExpenseDescription(
                `${selectedCategory.name} ${getCategoryExpenses(selectedCategory.id).length + 1}`
            );
        }
    }, [selectedCategory, expenses]);
    

    const defaultCategories = categories.filter(
        (category) => category.user_id === null
    );

    const myCategories = categories.filter(
        (category) => category.user_id !== null
    );



    const fetchData = useCallback(async () => {
        try {
            setLoading(true);

            const [categoryResult, expenseResult] = await Promise.all([
                getCategories(),
                getExpenses()
            ]);

            if (!categoryResult.success) {
                throw new Error(categoryResult.message);
            }

            if (!expenseResult.success) {
                throw new Error(expenseResult.message);
            }

            setCategories(categoryResult.data);
            setExpenses(expenseResult.data);
            setError("");
        } catch (err) {
            setError(err.message || "Failed to load categories");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleCreateCategory = async (e) => {
        e.preventDefault();

        if (!categoryName.trim()) {
            return;
        }

        try {
            const result = await createCategory({
                name: categoryName.trim(),
                icon: "📦"
            });

            if (result.success) {
                setCategoryName("");
                setShowAddCategory(false);
                await fetchData();
                alert("Category created successfully!");
            } else {
                alert(result.message);
            }
        } catch (err) {
            alert(err.message || "Failed to create category");
        }
    };

    // const defaultExpenseDescription = 
    const handleAddExpense = async (e) => {
        e.preventDefault();

        if (!expenseAmount || Number(expenseAmount) <= 0) {
            alert("Please enter a valid amount.");
            return;
        }

        try {
            const result = await createExpense({
                amount: Number(expenseAmount),
                category_id: selectedCategory.id,
                description: expenseDescription.trim(),
                spent_at: new Date(
                    `${expenseDate}T12:00:00`
                ).toISOString()
            });

            if (result.success) {
                setExpenseAmount("");
                setExpenseDescription("");
                setExpenseDate(getTodayDate());
                setShowAddExpense(false);

                await fetchData();

                alert("Expense added successfully!");
            } else {
                alert(result.message);
            }
        } catch (err) {
            alert(err.message || "Failed to add expense");
        }
    };


    const getCategoryExpenses = (categoryId) => {
        return expenses.filter(
            (expense) => expense.category_id === categoryId
        );
    };

    const getCategoryTotal = (categoryId) => {
        return getCategoryExpenses(categoryId).reduce(
            (total, expense) => total + Number(expense.amount),
            0
        );
    };

    if (loading) {
        return (
            <div className="categories-container">
                <p>Loading categories...</p>
            </div>
        );
    }

    return (
        <div className="categories-container">

            {selectedCategory ? (
                <>
                    <button
                        className="category-back-btn"
                        onClick={() => setSelectedCategory(null)}
                    >
                        <ArrowLeft size={18} />
                        Back to Categories
                    </button>

                    <h1>
                        {selectedCategory.icon} {selectedCategory.name}
                    </h1>

                    <div className="category-detail-summary">
                        <h3>Total Expenses</h3>
                        <h2>
                            {formatRupees(
                                getCategoryTotal(selectedCategory.id)
                            )}
                        </h2>
                        <p>
                            {getCategoryExpenses(selectedCategory.id).length}
                            {" "}transactions
                        </p>
                    </div>


                    {/* Add Expense button - custom categories only */}
                    {selectedCategory.user_id !== null && (
                        <>
                            <button
                                className="add-category-btn"
                                onClick={() => setShowAddExpense(!showAddExpense)}
                            >
                                <Plus size={18} />
                                Add Expense
                            </button>

                            {showAddExpense && (
                                <form
                                    className="add-category-form"
                                    onSubmit={handleAddExpense}
                                >
                                    <input
                                        type="number"
                                        placeholder="Enter amount (₹)"
                                        value={expenseAmount}
                                        onChange={(e) =>
                                            setExpenseAmount(e.target.value)
                                        }
                                        min="0.01"
                                        step="0.01"
                                        required
                                    />

                                    <input
                                        type="text"
                                        placeholder="Enter description"
                                        value={expenseDescription}
                                        onChange={(e) =>
                                            setExpenseDescription(e.target.value)
                                        }
                                        maxLength={200}
                                    />

                                    <input
                                        type="date"
                                        value={expenseDate}
                                        onChange={(e) =>
                                            setExpenseDate(e.target.value)
                                        }
                                        required
                                    />

                                    <button type="submit">
                                        Save Expense
                                    </button>
                                </form>
                            )}
                        </>
                    )}


                    <h2>Expense History</h2>

                    {getCategoryExpenses(selectedCategory.id).length === 0 ? (
                        <p className="empty-message">
                            No expenses in this category yet.
                        </p>
                    ) : (
                        <div className="table-wrapper">
                            <table className="expenses-table">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Description</th>
                                        <th>Expense Amount</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {getCategoryExpenses(selectedCategory.id)
                                        .map((expense) => (
                                            <tr key={expense.id}>
                                                <td>
                                                    {new Date(
                                                        expense.spent_at
                                                    ).toLocaleDateString("en-IN")}
                                                </td>

                                                <td>
                                                    {expense.description ||
                                                        "No description"}
                                                </td>

                                                <td>
                                                    {formatRupees(
                                                        expense.amount
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            ) : (
                <>
                    <div className="categories-header">
                        <div>
                            <h1>Expense Categories</h1>
                            <p>Manage and track your category-wise expenses.</p>
                        </div>

                        <button
                            className="add-category-btn"
                            onClick={() => setShowAddCategory(!showAddCategory)}
                        >
                            <Plus size={18} />
                            Add Category
                        </button>
                    </div>

                    {showAddCategory && (
                        <form
                            className="add-category-form"
                            onSubmit={handleCreateCategory}
                        >
                            <input
                                type="text"
                                placeholder="Enter category name"
                                value={categoryName}
                                maxLength={50}
                                onChange={(e) =>
                                    setCategoryName(e.target.value)
                                }
                                required
                            />

                            <button type="submit">
                                Create Category
                            </button>
                        </form>
                    )}

                    {error && (
                        <p className="error-message">{error}</p>
                    )}

                    

                    <>
                        {/* My Categories */}
                        <section className="category-section">
                            <div className="category-section-header">
                                <h2>My Categories</h2>
                                <p>Your personally created categories.</p>
                            </div>

                            {myCategories.length === 0 ? (
                                <p className="empty-message">
                                    You haven't created any categories yet.
                                </p>
                            ) : (
                                <div className="categories-grid">
                                    {myCategories.map((category) => (
                                        <button
                                            key={category.id}
                                            className="category-card"
                                            onClick={() => setSelectedCategory(category)}
                                        >
                                            <div className="category-card-icon">
                                                {category.icon || "📦"}
                                            </div>

                                            <h3>{category.name}</h3>

                                            <h2>
                                                {formatRupees(getCategoryTotal(category.id))}
                                            </h2>

                                            <p>
                                                {getCategoryExpenses(category.id).length}
                                                {" "}transactions
                                            </p>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </section>

                        {/* Default Categories */}
                        <section className="category-section">
                            <div className="category-section-header">
                                <h2>Default Categories</h2>
                                <p>Categories available to everyone.</p>
                            </div>

                            {defaultCategories.length === 0 ? (
                                <p className="empty-message">
                                    No default categories found.
                                </p>
                            ) : (
                                <div className="categories-grid">
                                    {defaultCategories.map((category) => (
                                        <button
                                            key={category.id}
                                            className="category-card"
                                            onClick={() => setSelectedCategory(category)}
                                        >
                                            <div className="category-card-icon">
                                                {category.icon || "📦"}
                                            </div>

                                            <h3>{category.name}</h3>

                                            <h2>
                                                {formatRupees(getCategoryTotal(category.id))}
                                            </h2>

                                            <p>
                                                {getCategoryExpenses(category.id).length}
                                                {" "}transactions
                                            </p>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </section>
                    </>

                </>
            )}
        </div>
    );
}

export default Categories;
