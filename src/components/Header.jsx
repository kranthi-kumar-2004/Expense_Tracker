function Header({ username, onLogout }) {

    return (
        <header className="header">

            <div className="header-logo">
                💰 Expense Tracker
            </div>

            <div className="header-right">

                <span>Welcome, {username}</span>

                <button onClick={onLogout}>
                    Logout
                </button>

            </div>

        </header>
    );
}

export default Header;