
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";
import { Plus, ArrowLeft, X } from "lucide-react";

import useMonthYearFilter from "../hooks/useMonthYearFilter";
import MonthYearFilter from "../components/MonthYearFilter";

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

    
    const { user } = useAuth();
        const queryClient = useQueryClient();

        const {
            data: categories = [],
            isLoading: categoriesLoading,
            error: categoriesError,
        } = useQuery({
            queryKey: ["categories", user?.id],
            queryFn: async () => {
                const result = await getCategories();

                if (!result.success) {
                    throw new Error(result.message || "Failed to load categories");
                }

                return result.data;
            },
            enabled: !!user?.id,
        });

        const {
            data: expenses = [],
            isLoading: expensesLoading,
            error: expensesError,
        } = useQuery({
            queryKey: ["expenses", user?.id],
            queryFn: async () => {
                const result = await getExpenses();

                if (!result.success) {
                    throw new Error(result.message || "Failed to load expenses");
                }

                return result.data;
            },
            enabled: !!user?.id,
        });

        const loading = categoriesLoading || expensesLoading;

        const error =
            categoriesError?.message ||
            expensesError?.message ||
            "";
    const [selectedCategory, setSelectedCategory] = useState(null);

    const [categoryName, setCategoryName] = useState("");
    const [showAddCategory, setShowAddCategory] = useState(false);

    const [showAddExpense, setShowAddExpense] = useState(false);
    const [expenseAmount, setExpenseAmount] = useState("");
    const [expenseDescription, setExpenseDescription] = useState("");
    const [expenseDate, setExpenseDate] = useState(getTodayDate());

    // const [loading, setLoading] = useState(true);
    // const [error, setError] = useState("");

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
        if (!showAddCategory && !showAddExpense) {
            return undefined;
        }

        const previousOverflow = document.body.style.overflow;
        const closeOnEscape = (event) => {
            if (event.key === "Escape") {
                setShowAddCategory(false);
                setShowAddExpense(false);
            }
        };

        document.body.style.overflow = "hidden";
        document.addEventListener("keydown", closeOnEscape);

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", closeOnEscape);
        };
    }, [showAddCategory, showAddExpense]);

    const defaultCategories = categories.filter(
        (category) => category.user_id === null
    );

    const myCategories = categories.filter(
        (category) => category.user_id !== null
    );



    // const loadData = useCallback(async () => {
    //     const [categoryResult, expenseResult] = await Promise.all([
    //         getCategories(),
    //         getExpenses()
    //     ]);

    //     if (!categoryResult.success) {
    //         throw new Error(categoryResult.message);
    //     }

    //     if (!expenseResult.success) {
    //         throw new Error(expenseResult.message);
    //     }

    //     return {
    //         categories: categoryResult.data,
    //         expenses: expenseResult.data
    //     };
    // }, []);

    // const fetchData = useCallback(async () => {
    //     try {
    //         const data = await loadData();
    //         setCategories(data.categories);
    //         setExpenses(data.expenses);
    //         setError("");
    //     } catch (err) {
    //         setError(err.message || "Failed to load categories");
    //     } finally {
    //         setLoading(false);
    //     }
    // }, [loadData]);

    // useEffect(() => {
    //     let isCurrent = true;

    //     const loadCategories = async () => {
    //         try {
    //             const data = await loadData();
    //             if (!isCurrent) {
    //                 return;
    //             }

    //             setCategories(data.categories);
    //             setExpenses(data.expenses);
    //             setError("");
    //         } catch (err) {
    //             if (isCurrent) {
    //                 setError(err.message || "Failed to load categories");
    //             }
    //         } finally {
    //             if (isCurrent) {
    //                 setLoading(false);
    //             }
    //         }
    //     };

    //     loadCategories();
    //     return () => {
    //         isCurrent = false;
    //     };
    // }, [loadData]);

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

                await queryClient.invalidateQueries({
                    queryKey: ["categories", user?.id],
                });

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

                await queryClient.invalidateQueries({
                    queryKey: ["expenses", user?.id],
                });

                alert("Expense added successfully!");
            } else {
                alert(result.message);
            }
        } catch (err) {
            alert(err.message || "Failed to add expense");
        }
    };
    
    const filteredExpenses = expenses.filter((expense) => {
        const expenseDate = new Date(expense.spent_at);

        return (
            expenseDate.getFullYear() === Number(selectedYear) &&
            expenseDate.getMonth() + 1 === Number(selectedMonth)
        );
    });

    const getCategoryExpenses = (categoryId) => {
        return filteredTransactions.filter(
            (expense) => expense.category_id === categoryId
        );
    };

    const openAddExpense = () => {
        setExpenseDescription(
            `${selectedCategory.name} ${getCategoryExpenses(selectedCategory.id).length + 1}`
        );
        setExpenseDate(getTodayDate());
        setShowAddExpense(true);
    };

    const getCategoryTotal = (categoryId) => {
        return getCategoryExpenses(categoryId).reduce(
            (total, expense) => total + Number(expense.amount),
            0
        );
    };

    if (loading) {
        return (
            <div
                className={`categories-container${
                    selectedCategory?.user_id === null ? "" : " categories-has-fab"
                }`}
            >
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

                    <MonthYearFilter
                        selectedMonth={selectedMonth}
                        setSelectedMonth={setSelectedMonth}
                        selectedYear={selectedYear}
                        setSelectedYear={setSelectedYear}
                        availableYears={availableYears}
                        months={months}
                    />

                    <h1>
                        {selectedCategory.icon} {selectedCategory.name}
                    </h1>

                    <div className="category-detail-summary">
                        <div className="category-detail-stat">
                            <h3>Total Expenses</h3>
                            <h2>
                                {formatRupees(
                                    getCategoryTotal(selectedCategory.id)
                                )}
                            </h2>
                        </div>
                        <div className="category-detail-stat">
                            <h3>Transactions</h3>
                            <h2>{getCategoryExpenses(selectedCategory.id).length}</h2>
                        </div>
                    </div>


                    {/* Add Expense is available for custom categories only. */}
                    {selectedCategory.user_id !== null && (
                        <>
                            <div className="add-expense-action category-add-action">
                                <button
                                    className="add-category-btn add-expense-icon-btn"
                                    onClick={openAddExpense}
                                    aria-label="Add expense"
                                    title="Add Expense"
                                >
                                    <Plus size={18} />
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
                                    role="dialog"
                                    aria-modal="true"
                                    aria-labelledby="category-expense-modal-title"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <button
                                        className="close-modal-btn"
                                        type="button"
                                        onClick={() => setShowAddExpense(false)}
                                        aria-label="Close"
                                    >
                                        <X size={20} />
                                    </button>

                                    <div className="category-modal-content">
                                        <h2 id="category-expense-modal-title">Add Expense</h2>
                                        <p>Record a new expense in {selectedCategory.name}.</p>
                                        <form onSubmit={handleAddExpense}>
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

                                            <button type="submit">Save Expense</button>
                                        </form>
                                    </div>
                                </div>
                            </div>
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

                        <MonthYearFilter
                            selectedMonth={selectedMonth}
                            setSelectedMonth={setSelectedMonth}
                            selectedYear={selectedYear}
                            setSelectedYear={setSelectedYear}
                            availableYears={availableYears}
                            months={months}
                        />

                        <div className="add-expense-action category-add-action">
                            <button
                                className="add-category-btn add-expense-icon-btn"
                                onClick={() => setShowAddCategory(true)}
                                aria-label="Add category"
                                title="Add Category"
                            >
                                <Plus size={18} />
                                <span>Add Category</span>
                            </button>
                        </div>
                    </div>

                    {showAddCategory && (
                        <div
                            className="expense-modal-overlay"
                            onClick={() => setShowAddCategory(false)}
                        >
                            <div
                                className="expense-modal"
                                role="dialog"
                                aria-modal="true"
                                aria-labelledby="add-category-modal-title"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <button
                                    className="close-modal-btn"
                                    type="button"
                                    onClick={() => setShowAddCategory(false)}
                                    aria-label="Close"
                                >
                                    <X size={20} />
                                </button>

                                <div className="category-modal-content">
                                    <h2 id="add-category-modal-title">Create a category</h2>
                                    <p>Add a custom category to organize your expenses.</p>
                                    <form onSubmit={handleCreateCategory}>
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

                                        <button type="submit">Create Category</button>
                                    </form>
                                </div>
                            </div>
                        </div>
                    )}

                    {error && (
                        <p className="error-message">{error}</p>
                    )}

                    

                    <>
                        {/* My Categories */}
                        <section className="category-section my-category-section">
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

                                            <div className="category-card-total">
                                                <span>Total spent</span>
                                                <h2>{formatRupees(getCategoryTotal(category.id))}</h2>
                                            </div>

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
                        <section className="category-section default-category-section">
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

                                            <div className="category-card-total">
                                                <span>Total spent</span>
                                                <h2>{formatRupees(getCategoryTotal(category.id))}</h2>
                                            </div>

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
