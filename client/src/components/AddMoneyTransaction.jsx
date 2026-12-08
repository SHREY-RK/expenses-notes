
import { useState } from "react";
import { createMoneyTransaction } from "../services/moneyService";

function AddMoneyTransaction({ transactionType, onTransactionAdded }) {
    const [personName, setPersonName] = useState("");
    const [amount, setAmount] = useState("");
    const [description, setDescription] = useState("");
    const [transactionDate, setTransactionDate] = useState(
        new Date().toISOString().split("T")[0]
    );
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!personName.trim()) {
            alert("Please enter person name");
            return;
        }

        if (!amount || Number(amount) <= 0) {
            alert("Amount must be greater than zero");
            return;
        }

        try {
            setLoading(true);

            const result = await createMoneyTransaction({
                person_name: personName.trim(),
                transaction_type: transactionType,
                amount: Number(amount),
                description,
                transaction_date: transactionDate
            });

            if (result.success) {
                alert("Transaction added successfully!");
                window.dispatchEvent(new Event("moneyTransactionsUpdated"));
                onTransactionAdded();
            } else {
                alert(result.message);
            }
        } catch (error) {
            alert("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const isCredit = transactionType === "credit";

    return (
        <div className="add-money-section">
            <h2>{isCredit ? "Add Credit" : "Add Debit"}</h2>

            <p>
                {isCredit
                    ? "Record money you have given to someone."
                    : "Record money you have borrowed from someone."}
            </p>

            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Enter person's name"
                    value={personName}
                    onChange={(e) => setPersonName(e.target.value)}
                    maxLength="100"
                    required
                />

                <input
                    type="number"
                    placeholder="Enter amount (₹)"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    min="0.01"
                    max="10000000"
                    step="0.01"
                    required
                />

                <input
                    type="text"
                    placeholder="Description (optional)"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    maxLength="200"
                />

                <input
                    type="date"
                    value={transactionDate}
                    onChange={(e) => setTransactionDate(e.target.value)}
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? "Saving..." : "Save Transaction"}
                </button>
            </form>
        </div>
    );
}

export default AddMoneyTransaction;
