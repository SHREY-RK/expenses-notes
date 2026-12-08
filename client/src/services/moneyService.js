const API_URL = import.meta.env.VITE_API_URL;

// Get all Credit and Debit transactions
export const getMoneyTransactions = async () => {
    const response = await fetch(`${API_URL}/money`);
    return await response.json();
};

// Create a Credit or Debit transaction
export const createMoneyTransaction = async (transactionData) => {
    const response = await fetch(`${API_URL}/money`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(transactionData)
    });

    return await response.json();
};

// Record a partial or full payment
export const addMoneyPayment = async (id, paymentAmount) => {
    const response = await fetch(`${API_URL}/money/${id}/payment`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            payment_amount: Number(paymentAmount)
        })
    });

    return await response.json();
};