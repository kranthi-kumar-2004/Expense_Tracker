import { useState } from "react";
import Login from "./components/Login";
import Register from "./components/Register";
import Dashboard from "./components/Dashboard";
import "./App.css";

function App() {
    const [username, setUsername] = useState(
        localStorage.getItem("username")
    );

    const [showRegister, setShowRegister] = useState(false);

    const handleLogout = () => {
        localStorage.removeItem("username");
        localStorage.removeItem("email");
        setUsername(null);
    };

    if (username) {
        return (
            <Dashboard
                username={username}
                onLogout={handleLogout}
            />
        );
    }

    return showRegister ? (
        <Register
            onShowLogin={() => setShowRegister(false)}
        />
    ) : (
        <Login
            onLogin={setUsername}
            onShowRegister={() => setShowRegister(true)}
        />
    );
}

export default App;