function Footer() {
    return (
        <footer className="app-footer">
            <div className="footer-content">
                <h3>Expense Tracker</h3>

                <p>
                    Manage your expenses, track your money,
                    and stay in control of your finances.
                </p>

                <div className="footer-divider"></div>

                <span>
                    © {new Date().getFullYear()} Expense Tracker.
                    All rights reserved.
                </span>
            </div>
        </footer>
    );
}

export default Footer;