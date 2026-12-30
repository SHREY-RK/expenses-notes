
import { ChevronDown, ChevronUp, SlidersHorizontal } from "lucide-react";
import { useState } from "react";

function MonthYearFilter({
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
    categories,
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
    clearAllFilters
}) {
    const [isExpanded, setIsExpanded] = useState(false);

    const activeFilterCount = [
        selectedMonth !== "all",
        selectedYear !== "all",
        String(searchTerm || "").trim().length > 0,
        selectedCategory !== "all",
        String(minAmount || "").length > 0,
        String(maxAmount || "").length > 0,
        String(startDate || "").length > 0,
        String(endDate || "").length > 0,
        sortBy !== "newest"
    ].filter(Boolean).length;

    return (
        <div className={`global-filters${isExpanded ? " is-expanded" : ""}`}>
            <div className="global-filters-header">
                <button
                    type="button"
                    className="filter-toggle-btn"
                    onClick={() => setIsExpanded((expanded) => !expanded)}
                    aria-expanded={isExpanded}
                    aria-controls="global-filter-panel"
                >
                    <span className="filter-toggle-title">
                        <SlidersHorizontal size={18} aria-hidden="true" />
                        <span>Filters</span>
                        {activeFilterCount > 0 && (
                            <span
                                className="active-filter-badge"
                                aria-label={`${activeFilterCount} active filters`}
                            >
                                {activeFilterCount}
                            </span>
                        )}
                    </span>
                    {isExpanded ? (
                        <ChevronUp size={18} aria-hidden="true" />
                    ) : (
                        <ChevronDown size={18} aria-hidden="true" />
                    )}
                </button>
            </div>

            <div
                id="global-filter-panel"
                className="filter-panel-body"
                aria-hidden={!isExpanded}
            >
                <div className="filter-panel-actions">
                    <h2>Global Filters</h2>
                    <button
                        type="button"
                        onClick={clearAllFilters}
                        className="clear-filters-btn"
                    >
                        Clear All Filters
                    </button>
                </div>

                <div className="filter-grid">

                    <div className="filter-group">
                        <label>Month</label>
                        <select
                            value={selectedMonth}
                            onChange={(e) => setSelectedMonth(e.target.value)}
                        >
                            <option value="all">All Months</option>

                            {months.map((month, index) => (
                                <option key={month} value={index + 1}>
                                    {month}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-group">
                        <label>Year</label>
                        <select
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(e.target.value)}
                        >
                            <option value="all">All Years</option>

                            {availableYears.map((year) => (
                                <option key={year} value={year}>
                                    {year}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-group">
                        <label>Search Description</label>
                        <input
                            type="text"
                            placeholder="Search expenses..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="filter-group">
                        <label>Category</label>
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                        >
                            <option value="all">All Categories</option>

                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-group">
                        <label>Minimum Amount (₹)</label>
                        <input
                            type="number"
                            min="0"
                            placeholder="Minimum amount"
                            value={minAmount}
                            onChange={(e) => setMinAmount(e.target.value)}
                        />
                    </div>

                    <div className="filter-group">
                        <label>Maximum Amount (₹)</label>
                        <input
                            type="number"
                            min="0"
                            placeholder="Maximum amount"
                            value={maxAmount}
                            onChange={(e) => setMaxAmount(e.target.value)}
                        />
                    </div>

                    <div className="filter-group">
                        <label>From Date</label>
                        <input
                            type="date"
                            value={startDate}
                            max={endDate || undefined}
                            onChange={(e) => setStartDate(e.target.value)}
                        />
                    </div>

                    <div className="filter-group">
                        <label>To Date</label>
                        <input
                            type="date"
                            value={endDate}
                            min={startDate || undefined}
                            onChange={(e) => setEndDate(e.target.value)}
                        />
                    </div>

                    <div className="filter-group">
                        <label>Sort By</label>
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                        >
                            <option value="newest">Newest First</option>
                            <option value="oldest">Oldest First</option>
                            <option value="highest">Highest Amount</option>
                            <option value="lowest">Lowest Amount</option>
                        </select>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default MonthYearFilter;
