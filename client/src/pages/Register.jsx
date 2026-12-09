
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ArrowRight,
    Check,
    LoaderCircle,
    LockKeyhole,
    Mail,
    UserRound,
    WalletCards
} from "lucide-react";
import { signUp } from "../services/authService";

function Register() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        setError("");

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (password.length < 6) {
            setError("Password must contain at least 6 characters.");
            return;
        }

        setLoading(true);

        const { data, error } = await signUp(name, email, password);

        setLoading(false);

        if (error) {
            setError(error.message);
            return;
        }

        if (data.session) {
            navigate("/");
        } else {
            setError("Registration successful! Please check your email to verify your account.");
        }
    };

    return (
        <div className="auth-container">
            <form className="auth-form auth-form-register" onSubmit={handleRegister}>
                <div className="auth-heading">
                    <span className="auth-brand-mark" aria-hidden="true">
                        <WalletCards size={22} />
                    </span>
                    <h1>Create Your Account</h1>
                    <p>Start managing your money smarter today.</p>
                </div>

                {error && (
                    <div
                        className={`auth-message ${
                            error.startsWith("Registration successful!")
                                ? "auth-success"
                                : "auth-error"
                        }`}
                        role={error.startsWith("Registration successful!") ? "status" : "alert"}
                    >
                        {error}
                    </div>
                )}

                <div className="auth-field">
                    <label htmlFor="register-name">Full name</label>
                    <div className="auth-input-wrap">
                        <UserRound size={18} aria-hidden="true" />
                        <input
                            id="register-name"
                            type="text"
                            placeholder="Enter your name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            autoComplete="name"
                            required
                        />
                    </div>
                </div>

                <div className="auth-field">
                    <label htmlFor="register-email">Email address</label>
                    <div className="auth-input-wrap">
                        <Mail size={18} aria-hidden="true" />
                        <input
                            id="register-email"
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
                    <label htmlFor="register-password">Password</label>
                    <div className="auth-input-wrap">
                        <LockKeyhole size={18} aria-hidden="true" />
                        <input
                            id="register-password"
                            type="password"
                            placeholder="Create a password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="new-password"
                            required
                        />
                    </div>
                </div>

                <div className="auth-field">
                    <label htmlFor="register-confirm-password">Confirm password</label>
                    <div className="auth-input-wrap">
                        <Check size={18} aria-hidden="true" />
                        <input
                            id="register-confirm-password"
                            type="password"
                            placeholder="Enter your password again"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            autoComplete="new-password"
                            required
                        />
                    </div>
                </div>

                <button className="auth-submit" type="submit" disabled={loading}>
                    {loading ? (
                        <>
                            <LoaderCircle className="auth-spinner" size={17} aria-hidden="true" />
                            Creating account...
                        </>
                    ) : (
                        <>
                            Create Account
                            <ArrowRight size={17} aria-hidden="true" />
                        </>
                    )}
                </button>

                <p className="auth-switch">
                    Already have an account? <Link to="/login">Log in</Link>
                </p>
            </form>
        </div>
    );
}

export default Register;
