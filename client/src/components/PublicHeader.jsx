
import ThemeToggle from "./ThemeToggle";

function PublicHeader() {
    return (
        <header className="app-header">
            <div className="header-top">
                <div className="header-brand-row">
                    <h2>Expense Tracker</h2>
                    <ThemeToggle />
                </div>
            </div>
        </header>
    );
}

export default PublicHeader;
