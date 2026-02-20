import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LuFileText, LuCircleAlert, LuCircleCheck, LuUserCheck, LuPlus, LuMapPin, LuCalendar, LuChevronDown, LuChevronUp } from "react-icons/lu";
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

import StatusBadge from "../components/StatusBadge";
import CommentSection from "../components/CommentSection";
import Modal from "../components/ui/Modal";
import "./AdminDashboard.css";

// Fix for default Leaflet marker icon
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

function AdminDashboard() {
    const [reports, setReports] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedReportId, setSelectedReportId] = useState(null);
    const navigate = useNavigate();

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [assigningReportId, setAssigningReportId] = useState(null);
    const [selectedDepartment, setSelectedDepartment] = useState("");
    const [selectedEmployee, setSelectedEmployee] = useState("");

    const getAuthHeader = () => localStorage.getItem("auth");

    // Fetch data
    const fetchReports = async () => {
        try {
            const res = await fetch("http://localhost:8080/api/reports", {
                headers: { Authorization: getAuthHeader() }
            });
            if (!res.ok) throw new Error("Failed to fetch");
            const data = await res.json();
            setReports(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
            setReports([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchDepartments = async () => {
        try {
            const res = await fetch("http://localhost:8080/api/departments", {
                headers: { Authorization: getAuthHeader() }
            });
            const data = await res.json();
            setDepartments(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchEmployees = async (departmentId) => {
        try {
            const url = departmentId
                ? `http://localhost:8080/api/users/employees?departmentId=${departmentId}`
                : "http://localhost:8080/api/users/employees";
            const res = await fetch(url, {
                headers: { Authorization: getAuthHeader() }
            });
            const data = await res.json();
            setEmployees(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
            setEmployees([]);
        }
    };

    useEffect(() => {
        fetchReports();
        fetchDepartments();
        fetchEmployees();
    }, []);

    // When department changes in modal, filter employees
    useEffect(() => {
        if (selectedDepartment) {
            fetchEmployees(selectedDepartment);
        } else {
            fetchEmployees();
        }
    }, [selectedDepartment]);

    // Open assign modal
    const openAssignModal = (reportId) => {
        setAssigningReportId(reportId);
        setSelectedDepartment("");
        setSelectedEmployee("");
        setIsModalOpen(true);
    };

    // Handle assignment
    const handleAssign = async () => {
        if (!selectedDepartment) {
            alert("Please select a department");
            return;
        }

        try {
            // First assign to department
            await fetch(`http://localhost:8080/api/reports/${assigningReportId}/assign-department`, {
                method: "PUT",
                headers: {
                    Authorization: getAuthHeader(),
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ departmentId: selectedDepartment })
            });

            // If employee is selected, also assign to employee
            if (selectedEmployee) {
                await fetch(`http://localhost:8080/api/reports/${assigningReportId}/assign-employee`, {
                    method: "PUT",
                    headers: {
                        Authorization: getAuthHeader(),
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ employeeId: selectedEmployee })
                });
            }

            setIsModalOpen(false);
            fetchReports();
        } catch (err) {
            console.error(err);
            alert("Failed to assign complaint");
        }
    };

    // Stats
    const total = reports.length;
    const openCount = reports.filter(r => r.status === "OPEN" || r.status === "NEW").length;
    const assigned = reports.filter(r => r.status === "ASSIGNED").length;
    const resolved = reports.filter(r => r.status === "RESOLVED").length;

    const getDepartmentName = (deptId) => {
        const dept = departments.find(d => d.id === deptId);
        return dept ? dept.name : null;
    };

    return (
        <div className="admin-dashboard">
            {/* Header */}
            <div className="admin-header">
                <h1>Admin Dashboard</h1>
                <button className="create-employee-btn" onClick={() => navigate("/admin/create-employee")}>
                    <LuPlus className="h-4 w-4" />
                    Create Employee
                </button>
            </div>

            {/* Summary Cards */}
            <div className="summary-cards">
                <div className="summary-card">
                    <div className="summary-card-icon total">
                        <LuFileText />
                    </div>
                    <div className="summary-card-content">
                        <h3>{total}</h3>
                        <p>Total Complaints</p>
                    </div>
                </div>

                <div className="summary-card">
                    <div className="summary-card-icon open">
                        <LuCircleAlert />
                    </div>
                    <div className="summary-card-content">
                        <h3>{openCount}</h3>
                        <p>Open / New</p>
                    </div>
                </div>

                <div className="summary-card">
                    <div className="summary-card-icon assigned">
                        <LuUserCheck />
                    </div>
                    <div className="summary-card-content">
                        <h3>{assigned}</h3>
                        <p>Assigned</p>
                    </div>
                </div>

                <div className="summary-card">
                    <div className="summary-card-icon resolved">
                        <LuCircleCheck />
                    </div>
                    <div className="summary-card-content">
                        <h3>{resolved}</h3>
                        <p>Resolved</p>
                    </div>
                </div>
            </div>

            {/* Complaints Table */}
            <div className="complaints-section">
                <div className="complaints-header">
                    <h2>All Complaints</h2>
                    <button
                        onClick={() => { setLoading(true); fetchReports(); }}
                        style={{
                            background: 'none',
                            border: '1px solid #e2e8f0',
                            padding: '0.5rem 1rem',
                            borderRadius: '0.5rem',
                            cursor: 'pointer',
                            fontSize: '0.875rem',
                            color: '#64748b'
                        }}
                    >
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <div className="empty-state">
                        <p>Loading complaints...</p>
                    </div>
                ) : reports.length === 0 ? (
                    <div className="empty-state">
                        <LuFileText />
                        <p>No complaints found</p>
                    </div>
                ) : (
                    <table className="complaints-table">
                        <thead>
                            <tr>
                                <th>Complaint</th>
                                <th>Location</th>
                                <th>Status</th>
                                <th>Assigned To</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reports.map(report => (
                                <>
                                    <tr
                                        key={report.id}
                                        onClick={() => setSelectedReportId(selectedReportId === report.id ? null : report.id)}
                                    >
                                        <td>
                                            <div className="complaint-title">
                                                {report.title}
                                                {selectedReportId === report.id ? (
                                                    <LuChevronUp className="h-4 w-4" style={{ display: 'inline', marginLeft: '0.5rem', verticalAlign: 'middle' }} />
                                                ) : (
                                                    <LuChevronDown className="h-4 w-4" style={{ display: 'inline', marginLeft: '0.5rem', verticalAlign: 'middle' }} />
                                                )}
                                            </div>
                                        </td>
                                        <td className="complaint-location">
                                            {report.area || report.address || "—"}
                                        </td>
                                        <td>
                                            <StatusBadge status={report.status} />
                                        </td>
                                        <td className="assigned-to">
                                            {report.assignedEmployeeName || (report.departmentId ? getDepartmentName(report.departmentId) : "—")}
                                        </td>
                                        <td onClick={(e) => e.stopPropagation()}>
                                            {(report.status === "OPEN" || report.status === "NEW") && !report.assignedEmployeeName ? (
                                                <button className="assign-btn" onClick={() => openAssignModal(report.id)}>
                                                    Assign
                                                </button>
                                            ) : (
                                                <span style={{ color: '#94a3b8', fontSize: '0.875rem' }}>—</span>
                                            )}
                                        </td>
                                    </tr>

                                    {/* Expanded Details */}
                                    {selectedReportId === report.id && (
                                        <tr>
                                            <td colSpan="5" style={{ padding: 0 }}>
                                                <div className="details-panel">
                                                    <div className="details-grid">
                                                        {/* Description */}
                                                        <div className="details-card">
                                                            <h4>Description</h4>
                                                            <p>{report.description || "No description provided"}</p>
                                                        </div>

                                                        {/* Created Date */}
                                                        <div className="details-card">
                                                            <h4><LuCalendar style={{ display: 'inline', marginRight: '0.25rem' }} /> Created</h4>
                                                            <p>{report.createdAt ? new Date(report.createdAt).toLocaleString() : "Unknown"}</p>
                                                        </div>

                                                        {/* Location */}
                                                        {(report.address || report.area || report.landmark) && (
                                                            <div className="details-card">
                                                                <h4><LuMapPin style={{ display: 'inline', marginRight: '0.25rem' }} /> Location</h4>
                                                                {report.address && <p>{report.address}</p>}
                                                                {report.area && <p>Area: {report.area}</p>}
                                                                {report.landmark && <p>Landmark: {report.landmark}</p>}
                                                                {report.latitude && (
                                                                    <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem' }}>
                                                                        Coordinates: {report.latitude.toFixed(5)}, {report.longitude.toFixed(5)}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        )}

                                                        {/* Map Preview */}
                                                        {report.latitude && report.longitude && (
                                                            <div className="details-card">
                                                                <h4>Map</h4>
                                                                <div className="map-preview">
                                                                    <MapContainer
                                                                        center={[report.latitude, report.longitude]}
                                                                        zoom={15}
                                                                        style={{ height: "100%", width: "100%" }}
                                                                        scrollWheelZoom={false}
                                                                    >
                                                                        <TileLayer
                                                                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                                                            attribution='&copy; OpenStreetMap'
                                                                        />
                                                                        <Marker position={[report.latitude, report.longitude]} />
                                                                    </MapContainer>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Attachment */}
                                                        {report.filePath && (
                                                            <div className="details-card">
                                                                <h4>Attachment</h4>
                                                                <img
                                                                    src={`http://localhost:8080${report.filePath}`}
                                                                    alt="Complaint Attachment"
                                                                />
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Comments */}
                                                    <div style={{ marginTop: '1rem' }}>
                                                        <CommentSection reportId={report.id} />
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Assign Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Assign Complaint"
            >
                <div className="modal-form">
                    <div>
                        <label>Department</label>
                        <select
                            value={selectedDepartment}
                            onChange={(e) => setSelectedDepartment(e.target.value)}
                        >
                            <option value="">Select Department</option>
                            {departments.map(dept => (
                                <option key={dept.id} value={dept.id}>{dept.name}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label>Employee (Optional)</label>
                        <select
                            value={selectedEmployee}
                            onChange={(e) => setSelectedEmployee(e.target.value)}
                            disabled={!selectedDepartment}
                        >
                            <option value="">Select Employee</option>
                            {employees.map(emp => (
                                <option key={emp.id} value={emp.id}>{emp.name} ({emp.email})</option>
                            ))}
                        </select>
                    </div>

                    <div className="modal-actions">
                        <button className="modal-btn-secondary" onClick={() => setIsModalOpen(false)}>
                            Cancel
                        </button>
                        <button className="modal-btn-primary" onClick={handleAssign}>
                            Assign
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}

export default AdminDashboard;
