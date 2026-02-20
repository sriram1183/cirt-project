import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LuLayoutDashboard, LuList, LuMapPin, LuCircleCheck, LuUser } from "react-icons/lu";

import { Button } from "../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/Card";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import ProgressTimeline from "../components/ProgressTimeline";
import CommentSection from "../components/CommentSection";
import { cn } from "../lib/utils";
import { useAuth } from "../context/AuthContext";

function DepartmentDashboard() {
    const [activeTab, setActiveTab] = useState("queue"); // 'queue' | 'my'
    const [reports, setReports] = useState([]);
    const [selectedReportId, setSelectedReportId] = useState(null);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const username = user?.name || "Employee";

    // Fetch logic
    useEffect(() => {
        fetchDepartmentReports();
    }, []);

    const getAuthHeader = () => {
        const auth = localStorage.getItem("auth");
        if (!auth) return "";
        return auth.startsWith("Basic ") ? auth : "Basic " + auth;
    };

    const fetchDepartmentReports = async () => {
        try {
            const res = await fetch("http://localhost:8080/api/reports/department", {
                headers: { Authorization: getAuthHeader() }
            });
            if (!res.ok) throw new Error("Failed to fetch reports");
            const data = await res.json();
            setReports(Array.isArray(data) ? data : []);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setReports([]);
            setLoading(false);
        }
    };

    const assignToMe = async (reportId) => {
        try {
            await fetch(`http://localhost:8080/api/reports/${reportId}/assign-employee`, {
                method: 'PUT',
                headers: {
                    'Authorization': getAuthHeader(),
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ employeeId: "SELF" })
            });
            fetchDepartmentReports();
        } catch (err) {
            console.error("Failed to assign task:", err);
        }
    };

    const updateStatus = async (reportId, status) => {
        try {
            await fetch(`http://localhost:8080/api/reports/${reportId}/status?status=${status}`, {
                method: 'PUT',
                headers: { Authorization: getAuthHeader() }
            });
            fetchDepartmentReports();
        } catch (err) {
            console.error("Failed to update status:", err);
        }
    };


    // Filtering
    // Queue: Assigned to Dept but NO employee assigned yet
    const departmentQueue = reports.filter(r => r.status === "ASSIGNED" && !r.assignedEmployeeId);

    // My Tasks: Assigned to ME (check username vs assignedEmployeeName or just rely on 'IN_PROGRESS' if I only see my dept's work?)
    // Note: The /department endpoint returns ALL reports for the department.
    // I need to filter those assigned to ME.
    // DTO has assignedEmployeeName. `user.name` from context should match `User.name` in backend.
    const myTasks = reports.filter(r => (r.status === "IN_PROGRESS" || r.status === "RESOLVED") && r.assignedEmployeeName === username);

    return (
        <div className="container mx-auto p-4 md:p-8 space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Department Dashboard</h1>
                    <p className="text-muted-foreground">Manage complaints assigned to your department.</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => { setLoading(true); fetchDepartmentReports(); }}>
                    Refresh
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card className="md:col-span-1 h-fit">
                    <CardHeader><CardTitle className="text-lg">Work Filters</CardTitle></CardHeader>
                    <CardContent className="p-0">
                        <div className="flex flex-col">
                            <button onClick={() => setActiveTab("queue")} className={cn("flex items-center gap-3 px-6 py-4 text-sm font-medium hover:bg-muted/50 border-l-4", activeTab === "queue" ? "border-primary bg-muted/20" : "border-transparent")}>
                                <LuList className="h-4 w-4" /> Department Queue ({departmentQueue.length})
                            </button>
                            <button onClick={() => setActiveTab("my")} className={cn("flex items-center gap-3 px-6 py-4 text-sm font-medium hover:bg-muted/50 border-l-4", activeTab === "my" ? "border-primary bg-muted/20" : "border-transparent")}>
                                <LuCircleCheck className="h-4 w-4" /> My Tasks ({myTasks.length})
                            </button>
                        </div>
                    </CardContent>
                </Card>

                <Card className="md:col-span-3 min-h-[500px]">
                    <CardHeader>
                        <CardTitle>{activeTab === "queue" ? "Unassigned Department Complaints" : "My Active Tasks"}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {/* List Logic similar to UserDashboard but with Actions */}
                        <div className="space-y-4">
                            {(activeTab === "queue" ? departmentQueue : myTasks)
                                .map(report => (
                                    <div key={report.id} className="border rounded-lg p-4">
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="font-semibold">{report.title}</span>
                                            <StatusBadge status={report.status} />
                                        </div>
                                        <p className="text-sm text-muted-foreground mb-4">{report.description}</p>

                                        <div className="flex gap-2">
                                            {activeTab === "queue" && (
                                                <Button size="sm" onClick={() => assignToMe(report.id)}>Take Task</Button>
                                            )}
                                            {activeTab === "my" && report.status !== 'RESOLVED' && (
                                                <Button size="sm" variant="outline" onClick={() => updateStatus(report.id, 'RESOLVED')}>Mark Resolved</Button>
                                            )}
                                            <Button variant="ghost" size="sm">Details</Button>
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

export default DepartmentDashboard;
