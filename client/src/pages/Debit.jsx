import { Plus, X, Wallet} from "lucide-react";
import AddMoneyTransaction from "../components/AddMoneyTransaction";
import RecordMoneyPayment from "../components/RecordMoneyPayment";

import { useEffect, useState } from "react";
import { getMoneyTransactions } from "../services/moneyService";

function Debit() {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showAddDebit, setShowAddDebit] = useState(false);
    const [payingTransaction, setPayingTransaction] = useState(null);

    const fetchDebitTransactions = async () => {
        try {
            setLoading(true);

            const result = await getMoneyTransactions();

            if (result.success) {
                const debitTransactions = result.data.filter(
                    (item) => item.transaction_type === "debit"
                );

                setTransactions(debitTransactions);
            } else {
                setError(result.message);
            }
        } catch (err) {
            setError("Failed to load debit transactions.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDebitTransactions();
    }, []);

    const pendingTransactions = transactions.filter(
        (item) => item.status === "pending"
    );

    const completedTransactions = transactions.filter(
        (item) => item.status === "complete"
    );

    const pendingAmount = pendingTransactions.reduce(
        (total, item) =>
            total + Number(item.amount) - Number(item.paid_amount),
        0
    );

    const completedAmount = completedTransactions.reduce(
        (total, item) => total + Number(item.amount),
        0
    );

    const formatAmount = (amount) =>
        `₹${Number(amount).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;

    const renderTransactions = (items) => (
        <div className="table-wrapper">
            <table className="expenses-table">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Person</th>
                        <th>Description</th>
                        <th>Total</th>
                        <th>Paid</th>
                        <th>Remaining</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>
                    {items.map((item) => (
                        <tr key={item.id}>
                            <td>
                                {new Date(item.transaction_date).toLocaleDateString("en-IN")}
                            </td>
                            <td>{item.person_name}</td>
                            <td>{item.description || "-"}</td>
                            <td>{formatAmount(item.amount)}</td>
                            <td>{formatAmount(item.paid_amount)}</td>
                            <td>
                                {formatAmount(
                                    Number(item.amount) - Number(item.paid_amount)
                                )}
                            </td>
                            <td>
                                {item.status === "pending" && (
                                    <button
                                        className="record-payment-btn"
                                        onClick={() => setPayingTransaction(item)}
                                        title="Record Payment"
                                        aria-label="Record Payment"
                                    >
                                        <Wallet size={16} />
                                        <span>Record Payment</span>
                                    </button>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            
        </div>
    );

    return (
        <div className="dashboard-container">
            <h1>Debit</h1>
            <p>Track money you have borrowed from others.</p>

            

            {showAddDebit && (
                <div
                    className="expense-modal-overlay"
                    onClick={() => setShowAddDebit(false)}
                >
                    <div
                        className="expense-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            className="close-modal-btn"
                            onClick={() => setShowAddDebit(false)}
                            aria-label="Close"
                        >
                            <X size={20} />
                        </button>

                        <AddMoneyTransaction
                            transactionType="debit"
                            onTransactionAdded={() => {
                                fetchDebitTransactions();
                                setShowAddDebit(false);
                            }}
                        />
                    </div>
                </div>
            )}

            {payingTransaction && (
                <div
                    className="expense-modal-overlay"
                    onClick={() => setPayingTransaction(null)}
                >
                    <div
                        className="expense-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            className="close-modal-btn"
                            onClick={() => setPayingTransaction(null)}
                        >
                            <X size={20} />
                        </button>

                        <RecordMoneyPayment
                            transaction={payingTransaction}
                            onPaymentAdded={() => {
                                fetchDebitTransactions();
                                setPayingTransaction(null);
                            }}
                        />
                    </div>
                </div>
            )}

            <div className="summary-container money-summary-container">
                <div className="summary-card">
                    <h3>Pending Debit</h3>
                    <h2>{formatAmount(pendingAmount)}</h2>
                </div>

                <div className="summary-card">
                    <h3>Complete Debit</h3>
                    <h2>{formatAmount(completedAmount)}</h2>
                </div>
            </div>

            <div className="add-expense-action">
                <button
                    className="add-expense-icon-btn"
                    onClick={() => setShowAddDebit(true)}
                    aria-label="Add debit"
                >
                    <Plus size={20} />
                    <span>Add Debit</span>
                </button>
            </div>

            {loading ? (
                <p>Loading transactions...</p>
            ) : error ? (
                <p className="error-message">{error}</p>
            ) : (
                <>
                    <h2>Pending Transactions</h2>

                    {pendingTransactions.length > 0 ? (
                        <div className="money-table-section pending-section">

                            {renderTransactions(pendingTransactions)}
                        </div>
                    ) : (
                        <p className="empty-message">No pending debit transactions.</p>
                    )}

                    <h2>Completed Transactions</h2>

                    {completedTransactions.length > 0 ? (
                        <div className="money-table-section complete-section">
                            {renderTransactions(completedTransactions)}

                        </div>
                    ) : (
                        <p className="empty-message">No completed debit transactions.</p>
                    )}
                </>
            )}
        </div>
    );
}

export default Debit;