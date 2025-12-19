//SECTION C: Frontend Integration (30 Marks) - 30 Minutes
//Question 5: Protected Routes
import { useContext, useEffect, useState } from "react";
import { Navigate, Route } from "react-router-dom";
import { AuthContext } from "./AuthContext";
import Products from "./Products";

function ProtectedRoute({ children }) {
    const { user, loading } = useContext(AuthContext);
    const [checking, setChecking] = useState(true);

    useEffect(() => {
        if (!loading) {
            setChecking(false);
        }
    }, [loading]);

    if (checking) return <div>Loading...</div>;
    if (!user) return <Navigate to="/signin" replace />;

    return children;
}

// Usage in App.jsx
function AppRoutes() {
    return (
        <Route 
            path='/products' 
            element={
                <ProtectedRoute>
                    <Products />
                </ProtectedRoute>
            } 
        />
    );
}

export default ProtectedRoute;
//------------------------------------------------
//Question 6: Add Product Form
import { useState, useContext } from "react";
import { AuthContext } from "./AuthContext";

function AddProduct() {
    const { user } = useContext(AuthContext);
    const [title, setTitle] = useState("");
    const [price, setPrice] = useState("");
    const [image, setImage] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    if (!user) {
        return <div>Please sign in to add products.</div>;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!title || !price || !image) {
            setMessage("All fields are required.");
            return;
        }

        if (isNaN(price) || Number(price) <= 0) {
            setMessage("Price must be a positive number.");
            return;
        }

        setLoading(true);
        setMessage("");

        try {
            const res = await fetch("/products", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${user.token}`
                },
                body: JSON.stringify({ title, price, image })
            });

            const data = await res.json();

            if (res.ok) {
                setMessage("Product added successfully!");
                setTitle("");
                setPrice("");
                setImage("");
            } else {
                setMessage(data.message || "Error adding product.");
            }

        } catch (err) {
            setMessage("Network error. Please try again.");
        }

        setLoading(false);
    };

    return (
        <div style={{ maxWidth: "400px", margin: "0 auto" }}>
            <h2>Add Product</h2>
            {message && <p>{message}</p>}
            <form onSubmit={handleSubmit}>
                <div>
                    <label>Title:</label>
                    <input 
                        type="text" 
                        value={title} 
                        onChange={(e) => setTitle(e.target.value)} 
                    />
                </div>
                <div>
                    <label>Price:</label>
                    <input 
                        type="number" 
                        value={price} 
                        onChange={(e) => setPrice(e.target.value)} 
                    />
                </div>
                <div>
                    <label>Image URL:</label>
                    <input 
                        type="text" 
                        value={image} 
                        onChange={(e) => setImage(e.target.value)} 
                    />
                </div>
                <button type="submit" disabled={loading}>
                    {loading ? "Adding..." : "Add Product"}
                </button>
            </form>
        </div>
    );
}

export default AddProduct;
//---------------------------------------------------------------------------------------------
//Question 7: Logout Functionality
//Part A: Update Header Component
import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "./AuthContext";

function Header() {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/"); // redirect to home page
    };

    return (
        <header style={{ display: "flex", justifyContent: "space-between", padding: "10px" }}>
            <h1>MyApp</h1>
            <nav>
                {!user && (
                    <>
                        <Link to="/signin" style={{ marginRight: "10px" }}>Sign In</Link>
                        <Link to="/signup">Sign Up</Link>
                    </>
                )}
                {user && (
                    <>
                        <span style={{ marginRight: "10px" }}>Hello, {user.username}</span>
                        <button onClick={handleLogout}>Logout</button>
                    </>
                )}
            </nav>
        </header>
    );
}

export default Header;

//Part-B AuthContext logout enhancement
import { createContext, useState, useEffect } from "react";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        const storedUser = localStorage.getItem("user");
        return storedUser ? JSON.parse(storedUser) : null;
    });

    const login = (userData) => {
        setUser(userData);
        localStorage.setItem("user", JSON.stringify(userData));
        localStorage.setItem("token", userData.token);
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem("user");
        localStorage.removeItem("token");
    };

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}


