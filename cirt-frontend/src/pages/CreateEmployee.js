import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import "./CreateEmployee.css";

function CreateEmployee() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [departmentId, setDepartmentId] = useState("");
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const getAuthHeader = () => localStorage.getItem("auth");

    // Fetch departments on mount
    useEffect(() => {
        fetch("http://localhost:8080/api/departments", {
            headers: { Authorization: getAuthHeader() }
        })
            .then(res => res.json())
            .then(data => setDepartments(Array.isArray(data) ? data : []))
            .catch(err => console.error("Error fetching departments:", err));
    }, []);

    const handleCreate = (e) => {
        e.preventDefault();
        if (!name || !email || !password || !departmentId) {
            alert("All fields are required including department");
            return;
        }

        setLoading(true);
        const auth = getAuthHeader();

        fetch("http://localhost:8080/api/auth/create-user", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": auth.startsWith("Basic ") ? auth : "Basic " + auth
            },
            body: JSON.stringify({
                name,
                email,
                password,
                role: "EMPLOYEE",
                departmentId
            })
        })
            .then(async res => {
                const text = await res.text();
                if (!res.ok) {
                    throw new Error(text || "Failed to create employee");
                }
                alert("Employee created successfully!");
                navigate("/admin");
            })
            .catch(err => {
                alert(err.message);
            })
            .finally(() => setLoading(false));
    };

    const isFormValid = name && email && password && departmentId;

    return (
        <Layout>
            <div className="create-employee-container">
                <div className="create-employee-card">
                    <h2 className="create-employee-title">Create New Employee</h2>
                    <p className="create-employee-subtitle">Add a new employee to your organization</p>

                    <form onSubmit={handleCreate} className="create-employee-form">
                        <div className="form-group">
                            <label>Employee Name</label>
                            <input
                                type="text"
                                placeholder="Enter full name"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Email Address</label>
                            <input
                                type="email"
                                placeholder="employee@company.com"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Initial Password</label>
                            <input
                                type="password"
                                placeholder="Create a password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Department <span className="required">*</span></label>
                            <select
                                value={departmentId}
                                onChange={e => setDepartmentId(e.target.value)}
                                required
                                className={!departmentId ? "placeholder" : ""}
                            >
                                <option value="">Select Department</option>
                                {departments.map(dept => (
                                    <option key={dept.id} value={dept.id}>{dept.name}</option>
                                ))}
                            </select>
                            <span className="help-text">Employee will be assigned to this department</span>
                        </div>

                        <div className="form-actions">
                            <button
                                type="submit"
                                className="btn-primary"
                                disabled={!isFormValid || loading}
                            >
                                {loading ? "Creating..." : "Create Employee"}
                            </button>

                            <button
                                type="button"
                                onClick={() => navigate("/admin")}
                                className="btn-secondary"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </Layout>
    );
}

export default CreateEmployee;
