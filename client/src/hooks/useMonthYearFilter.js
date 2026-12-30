
import { useMemo, useState } from "react";

const months = [
    "January", "February", "March", "April",
    "May", "June", "July", "August",
    "September", "October", "November", "December"
];

function useMonthYearFilter(transactions = [], dateField = "spent_at") {
    const today = new Date();

    const [selectedMonth, setSelectedMonth] = useState(
        today.getMonth() + 1
    );

    const [selectedYear, setSelectedYear] = useState(
        today.getFullYear()
    );

    const availableYears = useMemo(() => {
        const years = new Set([today.getFullYear()]);

        transactions.forEach((transaction) => {
            const date = new Date(transaction[dateField]);

            if (!isNaN(date.getTime())) {
                years.add(date.getFullYear());
            }
        });

        return [...years].sort((a, b) => b - a);
    }, [transactions, dateField]);

    const filteredTransactions = useMemo(() => {
        return transactions.filter((transaction) => {
            const date = new Date(transaction[dateField]);

            return (
                !isNaN(date.getTime()) &&
                date.getFullYear() === Number(selectedYear) &&
                date.getMonth() + 1 === Number(selectedMonth)
            );
        });
    }, [transactions, selectedMonth, selectedYear, dateField]);

    return {
        selectedMonth,
        setSelectedMonth,
        selectedYear,
        setSelectedYear,
        availableYears,
        months,
        filteredTransactions
    };
}

export default useMonthYearFilter;
