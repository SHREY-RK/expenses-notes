
import { useState } from "react";
import { addMoneyPayment } from "../services/moneyService";

function RecordMoneyPayment({ transaction, onPaymentAdded }) {
    const [paymentAmount, setPaymentAmount] = useState("");
    const [loading, setLoading] = useState(false);

    const remainingAmount =
        Number(transaction.amount) - Number(transaction.paid_amount);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!paymentAmount || Number(paymentAmount) <= 0) {
            alert("Enter a valid payment amount.");
            return;
        }

        if (Number(paymentAmount) > remainingAmount) {
            alert(`Maximum payment allowed is ₹${remainingAmount}`);
            return;
        }

        try {
            setLoading(true);

            const result = await addMoneyPayment(
                transaction.id,
                Number(paymentAmount)
            );

            if (result.success) {
                alert("Payment recorded successfully!");

                window.dispatchEvent(
                    new Event("moneyTransactionsUpdated")
                );

                onPaymentAdded();
            } else {
                alert(result.message);
            }
        } catch (error) {
            alert("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="record-payment-section">
            <h2>Record Payment</h2>

            <p>
                Person: <strong>{transaction.person_name}</strong>
            </p>

            <p>
                Remaining Amount:{" "}
                <strong>
                    ₹{remainingAmount.toLocaleString("en-IN")}
                </strong>
            </p>

            <form onSubmit={handleSubmit}>
                <input
                    type="number"
                    placeholder="Enter payment amount (₹)"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    min="0.01"
                    max={remainingAmount}
                    step="0.01"
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? "Saving..." : "Record Payment"}
                </button>
            </form>
        </div>
    );
}

export default RecordMoneyPayment;
