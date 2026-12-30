
function MonthYearFilter({
    selectedMonth,
    setSelectedMonth,
    selectedYear,
    setSelectedYear,
    availableYears,
    months
}) {
    return (
        <div className="month-year-filter">
            <select
                value={selectedMonth}
                onChange={(e) =>
                    setSelectedMonth(Number(e.target.value))
                }
            >
                {months.map((month, index) => (
                    <option key={month} value={index + 1}>
                        {month}
                    </option>
                ))}
            </select>

            <select
                value={selectedYear}
                onChange={(e) =>
                    setSelectedYear(Number(e.target.value))
                }
            >
                {availableYears.map((year) => (
                    <option key={year} value={year}>
                        {year}
                    </option>
                ))}
            </select>
        </div>
    );
}

export default MonthYearFilter;
