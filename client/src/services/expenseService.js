const API_URL = import.meta.env.VITE_API_URL;

// Get all expenses
export const getExpenses = async () => {
    const response = await fetch(`${API_URL}/expenses`);
    return await response.json();
};

// Create expense
export const createExpense = async (expenseData) => {
    const response = await fetch(`${API_URL}/expenses`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(expenseData)
    });

    return await response.json();
};

// Update expense
export const updateExpense = async (id, expenseData) => {
    const response = await fetch(`${API_URL}/expenses/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(expenseData)
    });

    return await response.json();
};

// Delete expense
export const deleteExpense = async (id) => {
    const response = await fetch(`${API_URL}/expenses/${id}`, {
        method: "DELETE"
    });

    return await response.json();
};


// Get all categories
export const getCategories = async () => {
    const response = await fetch(`${API_URL}/categories`);
    return await response.json();
};