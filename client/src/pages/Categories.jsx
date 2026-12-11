
import { useCallback, useEffect, useState } from "react";
import { Plus, ArrowLeft } from "lucide-react";

import {
    getCategories,
    getExpenses,
    createCategory
} from "../services/expenseService";

const rupeeFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
});

const formatRupees = (amount) => rupeeFormatter.format(Number(amount));

function Categories() {
    const [categories, setCategories] = useState([]);
    const [expenses, setExpenses] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);

    const [categoryName, setCategoryName] = useState("");
    const [showAddCategory, setShowAddCategory] = useState(false);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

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

                    {categories.length === 0 ? (
                        <p className="empty-message">
                            No categories found.
                        </p>
                    ) : (
                        <div className="categories-grid">
                            {categories.map((category) => {
                                const total = getCategoryTotal(category.id);
                                const count = getCategoryExpenses(
                                    category.id
                                ).length;

                                return (
                                    <button
                                        key={category.id}
                                        className="category-card"
                                        onClick={() =>
                                            setSelectedCategory(category)
                                        }
                                    >
                                        <div className="category-card-icon">
                                            {category.icon || "📦"}
                                        </div>

                                        <h3>{category.name}</h3>

                                        <h2>
                                            {formatRupees(total)}
                                        </h2>

                                        <p>
                                            {count} transactions
                                        </p>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

export default Categories;
