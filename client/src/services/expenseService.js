
import { supabase } from "../config/supabase";

const API_URL = import.meta.env.VITE_API_URL;

// Get authentication token
const getAuthHeaders = async () => {
    const { data, error } = await supabase.auth.getSession();

    if (error || !data.session) {
        throw new Error("Please login to continue.");
    }

    return {
        "Content-Type": "application/json",
        Authorization: `Bearer ${data.session.access_token}`
    };
};

// Get all expenses
export const getExpenses = async () => {
    const headers = await getAuthHeaders();

    const response = await fetch(`${API_URL}/expenses`, {
        headers
    });

    return await response.json();
};

// Create expense
export const createExpense = async (expenseData) => {
    const headers = await getAuthHeaders();

    const response = await fetch(`${API_URL}/expenses`, {
        method: "POST",
        headers,
        body: JSON.stringify(expenseData)
    });

    return await response.json();
};

// Update expense
export const updateExpense = async (id, expenseData) => {
    const headers = await getAuthHeaders();

    const response = await fetch(`${API_URL}/expenses/${id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify(expenseData)
    });

    return await response.json();
};

// Delete expense
export const deleteExpense = async (id) => {
    const headers = await getAuthHeaders();

    const response = await fetch(`${API_URL}/expenses/${id}`, {
        method: "DELETE",
        headers
    });

    return await response.json();
};


// Get categories
export const getCategories = async () => {
    const headers = await getAuthHeaders();

    const response = await fetch(`${API_URL}/categories`, {
        headers
    });

    return await response.json();
};

// Create category
export const createCategory = async (categoryData) => {
    const headers = await getAuthHeaders();

    const response = await fetch(`${API_URL}/categories`, {
        method: "POST",
        headers,
        body: JSON.stringify(categoryData)
    });

    return await response.json();
};
