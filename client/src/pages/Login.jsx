
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ArrowRight,
    LoaderCircle,
    LockKeyhole,
    Mail,
    WalletCards
} from "lucide-react";
import { signIn } from "../services/authService";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        const { error } = await signIn(email, password);

        setLoading(false);

        if (error) {
            setError(error.message);
            return;
        }

        navigate("/");
    };

    return (
        <div className="auth-container">
            <form className="auth-form auth-form-login" onSubmit={handleLogin}>
                <div className="auth-heading">
                    <span className="auth-brand-mark" aria-hidden="true">
                        <WalletCards size={22} />
                    </span>
                    <h1>Welcome Back</h1>
                    <p>Sign in to manage your expenses and finances.</p>
                </div>

                {error && <div className="auth-message auth-error" role="alert">{error}</div>}

                <div className="auth-field">
                    <label htmlFor="login-email">Email address</label>
                    <div className="auth-input-wrap">
                        <Mail size={18} aria-hidden="true" />
                        <input
                            id="login-email"
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            required
                        />
                    </div>
                </div>

                <div className="auth-field">
                    <label htmlFor="login-password">Password</label>
                    <div className="auth-input-wrap">
                        <LockKeyhole size={18} aria-hidden="true" />
                        <input
                            id="login-password"
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="current-password"
                            required
                        />
                    </div>
                </div>

                <button className="auth-submit" type="submit" disabled={loading}>
                    {loading ? (
                        <>
                            <LoaderCircle className="auth-spinner" size={17} aria-hidden="true" />
                            Logging in...
                        </>
                    ) : (
                        <>
                            Login
                            <ArrowRight size={17} aria-hidden="true" />
                        </>
                    )}
                </button>

                <p className="auth-switch">
                    Don’t have an account? <Link to="/register">Sign up</Link>
                </p>
            </form>
        </div>
    );
}

export default Login;
