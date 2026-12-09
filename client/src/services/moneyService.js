
import { supabase } from "../config/supabase";

const API_URL = import.meta.env.VITE_API_URL;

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

// Get all Credit and Debit transactions
export const getMoneyTransactions = async () => {
    const headers = await getAuthHeaders();

    const response = await fetch(`${API_URL}/money`, {
        headers
    });

    return await response.json();
};

// Create Credit or Debit transaction
export const createMoneyTransaction = async (transactionData) => {
    const headers = await getAuthHeaders();

    const response = await fetch(`${API_URL}/money`, {
        method: "POST",
        headers,
        body: JSON.stringify(transactionData)
    });

    return await response.json();
};

// Record payment
export const addMoneyPayment = async (id, paymentAmount) => {
    const headers = await getAuthHeaders();

    const response = await fetch(`${API_URL}/money/${id}/payment`, {
        method: "PUT",
        headers,
        body: JSON.stringify({
            payment_amount: Number(paymentAmount)
        })
    });

    return await response.json();
};
