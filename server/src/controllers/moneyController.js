
const createMoneyTransaction = async (req, res) => {
    try {
        const {
            person_name,
            transaction_type,
            amount,
            description,
            transaction_date
        } = req.body;

        if (!person_name || !transaction_type || !amount) {
            return res.status(400).json({
                success: false,
                message: "Person name, type and amount are required"
            });
        }

        if (!["credit", "debit"].includes(transaction_type)) {
            return res.status(400).json({
                success: false,
                message: "Type must be credit or debit"
            });
        }

        if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Amount must be greater than zero"
            });
        }

        const { data, error } = await req.supabase
            .from("money_transactions")
            .insert({
                user_id: req.user.id,
                person_name,
                transaction_type,
                amount: Number(amount),
                paid_amount: 0,
                description: description || null,
                transaction_date: transaction_date || new Date().toISOString().split("T")[0],
                status: "pending"
            })
            .select()
            .single();

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(201).json({
            success: true,
            message: "Transaction added successfully",
            data
        });

    } catch (error) {
        console.error("Create money transaction error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


const getAllMoneyTransactions = async (req, res) => {
    try {
        const { data, error } = await req.supabase
            .from("money_transactions")
            .select("*")
            .eq("user_id", req.user.id)
            .order("transaction_date", { ascending: false });

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(200).json({
            success: true,
            count: data.length,
            data
        });

    } catch (error) {
        console.error("Get money transactions error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


const addMoneyPayment = async (req, res) => {
    try {
        const { id } = req.params;
        const { payment_amount } = req.body;

        if (
            !Number.isFinite(Number(payment_amount)) ||
            Number(payment_amount) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment amount must be greater than zero"
            });
        }

        // Fetch only this user's transaction
        const { data: transaction, error: fetchError } = await req.supabase
            .from("money_transactions")
            .select("*")
            .eq("id", id)
            .eq("user_id", req.user.id)
            .single();

        if (fetchError || !transaction) {
            return res.status(404).json({
                success: false,
                message: "Transaction not found"
            });
        }

        const remainingAmount =
            Number(transaction.amount) - Number(transaction.paid_amount);

        if (Number(payment_amount) > remainingAmount) {
            return res.status(400).json({
                success: false,
                message: `Payment cannot exceed remaining amount of ₹${remainingAmount}`
            });
        }

        const newPaidAmount =
            Number(transaction.paid_amount) + Number(payment_amount);

        const newStatus =
            newPaidAmount >= Number(transaction.amount)
                ? "complete"
                : "pending";

        const { data, error } = await req.supabase
            .from("money_transactions")
            .update({
                paid_amount: newPaidAmount,
                status: newStatus,
                updated_at: new Date().toISOString()
            })
            .eq("id", id)
            .eq("user_id", req.user.id)
            .select()
            .single();

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(200).json({
            success: true,
            message: "Payment recorded successfully",
            data
        });

    } catch (error) {
        console.error("Add money payment error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


module.exports = {
    createMoneyTransaction,
    getAllMoneyTransactions,
    addMoneyPayment
};
