import { useState, useEffect } from "react";
import Layout from "../components/Layout";
import StatusBadge from "../components/StatusBadge";
import CommentSection from "../components/CommentSection";
import {
  FiClipboard,
  FiActivity,
  FiCheckCircle,
  FiMapPin,
  FiChevronDown,
  FiChevronRight,
  FiAlertCircle,
  FiPlay,
  FiCheck
} from "react-icons/fi";

function EmployeeDashboard() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReportId, setSelectedReportId] = useState(null);

  const getAuthHeader = () => {
    const auth = localStorage.getItem("auth");
    return auth && auth.startsWith("Basic ") ? auth : "Basic " + auth;
  };

  // Fetch assigned complaints on mount
  useEffect(() => {
    fetchAssignedReports();
  }, []);

  const fetchAssignedReports = () => {
    setLoading(true);
    const authHeader = getAuthHeader();

    fetch("http://localhost:8080/api/reports/assigned", {
      headers: { Authorization: authHeader }
    })
      .then(res => {
        if (!res.ok) throw new Error("Failed to fetch: " + res.status);
        return res.json();
      })
      .then(data => {
        setReports(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching reports:", err);
        setReports([]);
        setLoading(false);
      });
  };

  const updateStatus = (reportId, status, e) => {
    if (e) e.stopPropagation();

    fetch(
      `http://localhost:8080/api/reports/${reportId}/status?status=${status}`,
      {
        method: "PUT",
        headers: { Authorization: getAuthHeader() }
      }
    )
      .then(res => {
        if (!res.ok) throw new Error("Failed to update status");
        fetchAssignedReports();
      })
      .catch(err => {
        console.error(err);
        alert("Failed to update status");
      });
  };

  const getStatusCount = (status) => reports.filter(r => r.status === status).length;

  // Safe date formatter
  const formatDate = (dateString) => {
    try {
      if (!dateString) return "N/A";
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "Invalid Date";
      return date.toLocaleDateString("en-US", {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (e) {
      return "Date Error";
    }
  };

  return (
    <Layout>
      <div className="bg-slate-50 min-h-screen p-6 md:p-8">

        {/* Header */}
        <div className="max-w-6xl mx-auto mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
              My Assigned Complaints
            </h1>
            <p className="text-slate-500 mt-1 text-sm">
              Manage and resolve citizen issues assigned to you.
            </p>
          </div>
          <button
            onClick={fetchAssignedReports}
            className="bg-white border border-slate-200 text-slate-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors shadow-sm"
          >
            Refresh Data
          </button>
        </div>

        <div className="max-w-6xl mx-auto">

          {/* Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Card 1: Assigned */}
            <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-indigo-500 uppercase tracking-wide">Pending Start</p>
                <p className="text-3xl font-bold text-slate-800 mt-1">{getStatusCount("ASSIGNED")}</p>
              </div>
              <div className="bg-indigo-50 p-3 rounded-lg text-indigo-600">
                <FiClipboard size={24} />
              </div>
            </div>

            {/* Card 2: In Progress */}
            <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-amber-500 uppercase tracking-wide">In Progress</p>
                <p className="text-3xl font-bold text-slate-800 mt-1">{getStatusCount("IN_PROGRESS")}</p>
              </div>
              <div className="bg-amber-50 p-3 rounded-lg text-amber-600">
                <FiActivity size={24} />
              </div>
            </div>

            {/* Card 3: Resolved */}
            <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-emerald-500 uppercase tracking-wide">Resolved</p>
                <p className="text-3xl font-bold text-slate-800 mt-1">{getStatusCount("RESOLVED")}</p>
              </div>
              <div className="bg-emerald-50 p-3 rounded-lg text-emerald-600">
                <FiCheckCircle size={24} />
              </div>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="text-center py-12 text-slate-500">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600 mx-auto mb-4"></div>
              Loading your workspace...
            </div>
          )}

          {/* Empty State */}
          {!loading && reports.length === 0 && (
            <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center">
              <div className="bg-slate-50 rounded-full h-16 w-16 flex items-center justify-center mx-auto mb-4 text-slate-400">
                <FiCheckCircle size={32} />
              </div>
              <h3 className="text-lg font-medium text-slate-800">All caught up!</h3>
              <p className="text-slate-500 mt-2">You have no pending complaints Assigned to you.</p>
            </div>
          )}

          {/* Complaints List */}
          {!loading && reports.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase font-semibold tracking-wider">
                    <th className="px-6 py-4">Complaint Issue</th>
                    <th className="px-6 py-4">Location</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reports.map((report) => (
                    <>
                      <tr
                        key={report.id}
                        onClick={() => setSelectedReportId(selectedReportId === report.id ? null : report.id)}
                        className={`hover:bg-slate-50 cursor-pointer transition-colors ${selectedReportId === report.id ? 'bg-slate-50' : ''}`}
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <span className={`text-slate-400 transition-transform duration-200 ${selectedReportId === report.id ? 'rotate-90' : ''}`}>
                              <FiChevronRight />
                            </span>
                            <div>
                              <p className="font-medium text-slate-800">{report.title || "Untitled Report"}</p>
                              <p className="text-xs text-slate-500 mt-0.5">ID: {report.id.substring(0, 8)}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2 text-slate-600 text-sm">
                            <FiMapPin className="text-slate-400 shrink-0" size={14} />
                            <span className="truncate max-w-[200px]">{report.area || report.address || "Unknown Location"}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <StatusBadge status={report.status} />
                        </td>
                        <td className="px-6 py-4">
                          {/* Action Buttons */}
                          {(report.status === "ASSIGNED" || !report.status) && (
                            <button
                              onClick={(e) => updateStatus(report.id, "IN_PROGRESS", e)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-indigo-200 text-indigo-700 text-xs font-medium rounded-md hover:bg-indigo-50 hover:border-indigo-300 transition-all shadow-sm"
                            >
                              <FiPlay size={12} /> Start Work
                            </button>
                          )}
                          {report.status === "IN_PROGRESS" && (
                            <button
                              onClick={(e) => updateStatus(report.id, "RESOLVED", e)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 text-white text-xs font-medium rounded-md hover:bg-indigo-700 transition-all shadow-sm"
                            >
                              <FiCheck size={12} /> Mark Resolved
                            </button>
                          )}
                          {report.status === "RESOLVED" && (
                            <span className="inline-flex items-center gap-1.5 text-emerald-600 text-xs font-medium">
                              <FiCheckCircle size={14} /> Completed
                            </span>
                          )}
                        </td>
                      </tr>

                      {/* Expandable Details Panel */}
                      {selectedReportId === report.id && (
                        <tr className="bg-slate-50/50">
                          <td colSpan="4" className="px-6 py-0">
                            <div className="pl-12 pr-6 py-6 border-l-2 border-indigo-100 ml-5 my-2">
                              {/* Details Grid */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
                                <div>
                                  <h4 className="text-xs font-semibold text-slate-500 uppercase mb-2">Description</h4>
                                  <p className="text-sm text-slate-700 leading-relaxed bg-white p-3 rounded-lg border border-slate-100 shadow-sm">
                                    {report.description}
                                  </p>
                                  <div className="mt-4 flex gap-6 text-sm">
                                    <div>
                                      <span className="text-slate-500 text-xs block">Category</span>
                                      <span className="font-medium text-slate-800">{report.category || "General"}</span>
                                    </div>
                                    <div>
                                      <span className="text-slate-500 text-xs block">Priority</span>
                                      <span className={`font-medium ${report.priority === 'HIGH' ? 'text-red-600' :
                                          report.priority === 'MEDIUM' ? 'text-amber-600' : 'text-slate-600'
                                        }`}>
                                        {report.priority || "Normal"}
                                      </span>
                                    </div>
                                    <div>
                                      <span className="text-slate-500 text-xs block">Reported On</span>
                                      <span className="font-medium text-slate-800">{formatDate(report.createdAt)}</span>
                                    </div>
                                  </div>
                                </div>

                                {report.filePath && (
                                  <div>
                                    <h4 className="text-xs font-semibold text-slate-500 uppercase mb-2">Attachment</h4>
                                    <div className="rounded-lg border border-slate-200 overflow-hidden bg-white shadow-sm inline-block">
                                      <img
                                        src={`http://localhost:8080${report.filePath}`}
                                        alt="Evidence"
                                        className="h-40 w-auto object-cover"
                                      />
                                    </div>
                                  </div>
                                )}
                              </div>

                              {/* Comments Component */}
                              <div className="pt-6 border-t border-slate-200">
                                <CommentSection key={report.id} reportId={report.id} />
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

export default EmployeeDashboard;
