
import { useMemo, useState } from "react";

const months = [
    "January", "February", "March", "April",
    "May", "June", "July", "August",
    "September", "October", "November", "December"
];

function useMonthYearFilter(transactions = [], dateField = "spent_at") {
    const today = new Date();

    // Month and year
    const [selectedMonth, setSelectedMonth] = useState("all");
    const [selectedYear, setSelectedYear] = useState("all");

    // Search and filters
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [minAmount, setMinAmount] = useState("");
    const [maxAmount, setMaxAmount] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [sortBy, setSortBy] = useState("newest");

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

    // Apply all filters
    const filteredTransactions = useMemo(() => {
        const filtered = transactions.filter((transaction) => {
            const date = new Date(transaction[dateField]);

            if (isNaN(date.getTime())) return false;

            const matchesMonth =
                selectedMonth === "all" ||
                date.getMonth() + 1 === Number(selectedMonth);

            const matchesYear =
                selectedYear === "all" ||
                date.getFullYear() === Number(selectedYear);

            const matchesSearch = (
                transaction.description || ""
            ).toLowerCase().includes(searchTerm.trim().toLowerCase());

            const matchesCategory =
                selectedCategory === "all" ||
                String(transaction.category_id) === selectedCategory;

            const amount = Number(transaction.amount);

            const matchesMinAmount =
                minAmount === "" || amount >= Number(minAmount);

            const matchesMaxAmount =
                maxAmount === "" || amount <= Number(maxAmount);

            const expenseDate = [
                date.getFullYear(),
                String(date.getMonth() + 1).padStart(2, "0"),
                String(date.getDate()).padStart(2, "0")
            ].join("-");

            const matchesStartDate =
                !startDate || expenseDate >= startDate;

            const matchesEndDate =
                !endDate || expenseDate <= endDate;

            return (
                matchesMonth &&
                matchesYear &&
                matchesSearch &&
                matchesCategory &&
                matchesMinAmount &&
                matchesMaxAmount &&
                matchesStartDate &&
                matchesEndDate
            );
        });

        return filtered.sort((a, b) => {
            switch (sortBy) {
                case "oldest":
                    return new Date(a[dateField]) - new Date(b[dateField]);

                case "highest":
                    return Number(b.amount) - Number(a.amount);

                case "lowest":
                    return Number(a.amount) - Number(b.amount);

                case "newest":
                default:
                    return new Date(b[dateField]) - new Date(a[dateField]);
            }
        });
    }, [
        transactions,
        dateField,
        selectedMonth,
        selectedYear,
        searchTerm,
        selectedCategory,
        minAmount,
        maxAmount,
        startDate,
        endDate,
        sortBy
    ]);

    // Reset every filter
    const clearAllFilters = () => {
        setSelectedMonth("all");
        setSelectedYear("all");
        setSearchTerm("");
        setSelectedCategory("all");
        setMinAmount("");
        setMaxAmount("");
        setStartDate("");
        setEndDate("");
        setSortBy("newest");
    };

    return {
        selectedMonth,
        setSelectedMonth,
        selectedYear,
        setSelectedYear,
        availableYears,
        months,

        searchTerm,
        setSearchTerm,
        selectedCategory,
        setSelectedCategory,
        minAmount,
        setMinAmount,
        maxAmount,
        setMaxAmount,
        startDate,
        setStartDate,
        endDate,
        setEndDate,
        sortBy,
        setSortBy,

        filteredTransactions,
        clearAllFilters
    };
}

export default useMonthYearFilter;
