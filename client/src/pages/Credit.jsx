import { Plus, X, Wallet } from "lucide-react";
import AddMoneyTransaction from "../components/AddMoneyTransaction";
import RecordMoneyPayment from "../components/RecordMoneyPayment";

import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";
import { getMoneyTransactions } from "../services/moneyService";

function Credit() {
    const { user } = useAuth();
    const queryClient = useQueryClient();

    const {
        data: allTransactions  = [],
        isLoading: loading,
        error: queryError,
    } = useQuery({
        queryKey: ["money-transactions", user?.id],
        queryFn: async () => {
            const result = await getMoneyTransactions();

            if (!result.success) {
                throw new Error(
                    result.message || "Failed to load transactions."
                );
            }

            return result.data;
        },
        enabled: !!user?.id,
    });
    const transactions = allTransactions.filter(
        (item) => item.transaction_type === "credit"
    );

    const error = queryError?.message || "";

    const [showAddCredit, setShowAddCredit] = useState(false);
    const [payingTransaction, setPayingTransaction] = useState(null);
    const [openSwipeTransactionId, setOpenSwipeTransactionId] = useState(null);
    const transactionSwipeRef = useRef({ id: null, x: 0, y: 0, dx: 0, dy: 0 });

    useEffect(() => {
        const closeOpenAction = (event) => {
            if (!event.target.closest("[data-money-swipe-row]")) {
                setOpenSwipeTransactionId(null);
            }
        };
        const resetOnDesktop = () => {
            if (window.innerWidth > 480) setOpenSwipeTransactionId(null);
        };
        document.addEventListener("pointerdown", closeOpenAction);
        window.addEventListener("resize", resetOnDesktop);
        return () => {
            document.removeEventListener("pointerdown", closeOpenAction);
            window.removeEventListener("resize", resetOnDesktop);
        };
    }, []);

    // const fetchCreditTransactions = async () => {
    //     try {
    //         setLoading(true);

    //         const result = await getMoneyTransactions();

    //         if (result.success) {
    //             const creditTransactions = result.data.filter(
    //                 (item) => item.transaction_type === "credit"
    //             );

    //             setTransactions(creditTransactions);
    //         } else {
    //             setError(result.message);
    //         }
    //     } catch (err) {
    //         setError("Failed to load credit transactions.");
    //     } finally {
    //         setLoading(false);
    //     }
    // };

    // useEffect(() => {
    //     fetchCreditTransactions();
    // }, []);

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

    const beginTransactionSwipe = (event, id) => {
        if (event.pointerType === "mouse") return;
        transactionSwipeRef.current = { id, x: event.clientX, y: event.clientY, dx: 0, dy: 0 };
    };

    const moveTransactionSwipe = (event) => {
        const gesture = transactionSwipeRef.current;
        if (!gesture.id) return;
        gesture.dx = event.clientX - gesture.x;
        gesture.dy = event.clientY - gesture.y;
    };

    const endTransactionSwipe = () => {
        const gesture = transactionSwipeRef.current;
        if (!gesture.id) return;
        if (Math.abs(gesture.dx) >= 42 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.25) {
            setOpenSwipeTransactionId(gesture.dx < 0 ? gesture.id : null);
        }
        transactionSwipeRef.current = { id: null, x: 0, y: 0, dx: 0, dy: 0 };
    };

    const renderTransactions = (items) => (
        <>
            <div className="mobile-money-list" aria-label="Credit transactions">
                {items.map((item) => {
                    const isOpen = openSwipeTransactionId === item.id;
                    const remaining = Number(item.amount) - Number(item.paid_amount);

                    return (
                        <div
                            className="mobile-swipe-row mobile-money-row"
                            data-money-swipe-row
                            key={item.id}
                            onPointerDown={(event) => beginTransactionSwipe(event, item.id)}
                            onPointerMove={moveTransactionSwipe}
                            onPointerUp={endTransactionSwipe}
                            onPointerCancel={endTransactionSwipe}
                        >
                            {item.status === "pending" && (
                                <div className="mobile-row-actions" aria-label="Transaction actions">
                                    <button
                                        type="button"
                                        className="mobile-payment-action"
                                        aria-label="Record payment"
                                        onClick={() => {
                                            setOpenSwipeTransactionId(null);
                                            setPayingTransaction(item);
                                        }}
                                    >
                                        <Wallet size={17} />
                                        <span>Pay</span>
                                    </button>
                                </div>
                            )}
                            <button
                                type="button"
                                className={`mobile-money-card${isOpen ? " is-open" : ""}`}
                                onClick={() => setOpenSwipeTransactionId(isOpen ? null : item.id)}
                            >
                                <span className="mobile-money-main">
                                    <span className="mobile-money-person">{item.person_name}</span>
                                    <span className="mobile-money-description">
                                        {item.description || "-"}
                                    </span>
                                    <span className="mobile-money-date">
                                        {new Date(item.transaction_date).toLocaleDateString("en-IN")}
                                    </span>
                                </span>
                                <span className="mobile-money-values">
                                    <strong>{formatAmount(remaining)}</strong>
                                    <small>Remaining</small>
                                </span>
                            </button>
                        </div>
                    );
                })}
            </div>
            <div className="table-wrapper desktop-money-table-wrapper">
            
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
        </>
    );

    return (
        <div className="dashboard-container">
            <h1>Credit</h1>
            <p>Track money you have given to others.</p>

            

            {showAddCredit && (
                <div
                    className="expense-modal-overlay"
                    onClick={() => setShowAddCredit(false)}
                >
                    <div
                        className="expense-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            className="close-modal-btn"
                            onClick={() => setShowAddCredit(false)}
                            aria-label="Close"
                        >
                            <X size={20} />
                        </button>

                        <AddMoneyTransaction
                            transactionType="credit"
                            onTransactionAdded={() => {
                                queryClient.invalidateQueries({
                                    queryKey: ["money-transactions", user?.id],
                                });

                                setShowAddCredit(false);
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
                                queryClient.invalidateQueries({
                                    queryKey: ["money-transactions", user?.id],
                                });

                                setPayingTransaction(null);
                            }}
                        />
                    </div>
                </div>
            )}

            <div className="summary-container money-summary-container">
                
                <div className="summary-card">
                    <h3>Pending Credit</h3>
                    <h2>{formatAmount(pendingAmount)}</h2>
                </div>

                <div className="summary-card">
                    <h3>Complete Credit</h3>
                    <h2>{formatAmount(completedAmount)}</h2>
                </div>
                
            </div>
            
            <div className="add-expense-action">
                <button
                    className="add-expense-icon-btn"
                    onClick={() => setShowAddCredit(true)}
                    aria-label="Add credit"
                >
                    <Plus size={20} />
                    <span>Add Credit</span>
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
                        <p className="empty-message">No pending credit transactions.</p>
                    )}

                    <h2>Completed Transactions</h2>

                    {completedTransactions.length > 0 ? (
                        <div className="money-table-section complete-section">
                          {renderTransactions(completedTransactions)}

                        </div>
                    ) : (
                        <p className="empty-message">No completed credit transactions.</p>
                    )}
                </>
            )}
        </div>
    );
}

export default Credit;