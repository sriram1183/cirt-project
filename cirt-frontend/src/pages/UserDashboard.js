import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LuLayoutDashboard, LuList, LuMapPin, LuPlus, LuUser, LuThumbsUp } from "react-icons/lu";

import { Button } from "../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/Card";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import ProgressTimeline from "../components/ProgressTimeline";
import CommentSection from "../components/CommentSection";
import { cn } from "../lib/utils";
import { useAuth } from "../context/AuthContext";

function UserDashboard() {
  const [activeTab, setActiveTab] = useState("my"); // 'my' | 'nearby'
  const [reports, setReports] = useState([]);
  const [nearbyReports, setNearbyReports] = useState([]);
  const [selectedReportId, setSelectedReportId] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const username = user?.name || localStorage.getItem("name") || "User";

  // Fetch logic
  useEffect(() => {
    fetchMyReports();
    fetchNearbyReports();
  }, []);

  const getAuthHeader = () => {
    const auth = localStorage.getItem("auth");
    if (!auth) return "";
    return auth.startsWith("Basic ") ? auth : "Basic " + auth;
  };

  const fetchMyReports = async () => {
    try {
      const res = await fetch("http://localhost:8080/api/reports/my", {
        headers: { Authorization: getAuthHeader() }
      });
      if (res.status === 401) {
        throw new Error("Unauthorized - Please login again");
      }
      if (!res.ok) throw new Error("Failed to fetch reports");
      const data = await res.json();
      setReports(Array.isArray(data) ? data : []);
      setLoading(false);
    } catch (err) {
      console.error(err);
      if (err.message.includes("Unauthorized")) {
        // Optional: redirect to login or show toast
      }
      setReports([]);
      setLoading(false);
    }
  };

  const fetchNearbyReports = async () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        try {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          const res = await fetch(`http://localhost:8080/api/reports/nearby?lat=${lat}&lng=${lng}&radius=5.0`, {
            headers: { Authorization: getAuthHeader() }
          });
          if (res.status === 401) return; // Silent fail
          if (!res.ok) throw new Error("Failed to fetch nearby reports");
          const data = await res.json();
          setNearbyReports(Array.isArray(data) ? data : []);
        } catch (err) {
          console.error(err);
          setNearbyReports([]);
        }
      });
    }
  };

  const handleUpvote = async (reportId, isAlreadyUpvoted) => {
    try {
      await fetch(`http://localhost:8080/api/reports/${reportId}/vote`, {
        method: "POST",
        headers: {
          "Authorization": getAuthHeader(),
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ voteType: "UP" })
      });
      // Refresh data
      fetchMyReports();
      fetchNearbyReports();
    } catch (err) {
      console.error("Failed to vote:", err);
    }
  };

  // Stats
  // Ensure reports is an array before filtering
  const safeReports = Array.isArray(reports) ? reports : [];
  const totalReports = safeReports.length;
  const resolvedReports = safeReports.filter(r => r.status === "RESOLVED").length;
  const pendingReports = safeReports.filter(r => r.status !== "RESOLVED").length;
  // Calculate total votes received on my reports
  const totalVotes = safeReports.reduce((acc, curr) => acc + (curr.upvoteCount || 0), 0);

  const displayedReports = activeTab === "my" ? safeReports : nearbyReports;

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8">

      {/* Welcome & Create Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            Dashboard
            <Button variant="outline" size="sm" onClick={() => { setLoading(true); fetchMyReports(); fetchNearbyReports(); }}>
              Refresh
            </Button>
          </h1>
          <p className="text-muted-foreground">Welcome back, {username}. Here's what's happening in your city.</p>
        </div>
        <Link to="/create">
          <Button size="lg" className="shadow-lg">
            <LuPlus className="mr-2 h-5 w-5" /> Create Complaint
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Complaints" value={totalReports} icon={<LuList className="h-4 w-4" />} />
        <StatCard title="Resolved" value={resolvedReports} icon={<LuThumbsUp className="h-4 w-4" />} />
        <StatCard title="Pending" value={pendingReports} icon={<LuLayoutDashboard className="h-4 w-4" />} />
        <StatCard title="Votes Received" value={totalVotes} icon={<LuThumbsUp className="h-4 w-4" />} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Sidebar Navigation */}
        <Card className="md:col-span-1 h-fit">
          <CardHeader>
            <CardTitle className="text-lg">View</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="flex flex-col">
              <button
                onClick={() => setActiveTab("my")}
                className={cn("flex items-center gap-3 px-6 py-4 text-sm font-medium transition-colors hover:bg-muted/50 border-l-4", activeTab === "my" ? "border-primary bg-muted/20" : "border-transparent")}
              >
                <LuList className="h-4 w-4" /> My Complaints ({safeReports.length})
              </button>
              <button
                onClick={() => setActiveTab("nearby")}
                className={cn("flex items-center gap-3 px-6 py-4 text-sm font-medium transition-colors hover:bg-muted/50 border-l-4", activeTab === "nearby" ? "border-primary bg-muted/20" : "border-transparent")}
              >
                <LuMapPin className="h-4 w-4" /> Nearby Issues ({nearbyReports.length})
              </button>
              <button
                className="flex items-center gap-3 px-6 py-4 text-sm font-medium transition-colors hover:bg-muted/50 border-l-4 border-transparent text-muted-foreground cursor-not-allowed"
              >
                <LuUser className="h-4 w-4" /> Profile (Coming Soon)
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Main Content List */}
        <Card className="md:col-span-3 min-h-[500px]">
          <CardHeader>
            <CardTitle>{activeTab === "my" ? "My Complaints" : "Nearby Issues"}</CardTitle>
            <CardDescription>
              {activeTab === "my" ? "Track the status of issues you have reported." : "See what's happening around you."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading && <p className="text-center py-8 text-muted-foreground">Loading reports...</p>}
            {!loading && displayedReports.length === 0 && (
              <div className="text-center py-12">
                <div className="bg-muted inline-flex p-4 rounded-full mb-4">
                  <LuList className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium">No complaints found</h3>
                <p className="text-muted-foreground mb-4">
                  {activeTab === "my" ? "You haven't reported any issues yet." : "No issues found nearby."}
                </p>
                {activeTab === "my" && (
                  <Link to="/create">
                    <Button variant="outline">Create your first complaint</Button>
                  </Link>
                )}
              </div>
            )}

            <div className="space-y-4">
              {displayedReports.map(report => (
                <div key={report.id} className="border rounded-lg overflow-hidden transition-all hover:shadow-md">
                  <div
                    className="p-4 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center cursor-pointer bg-card hover:bg-muted/20"
                    onClick={() => setSelectedReportId(selectedReportId === report.id ? null : report.id)}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-base">{report.title}</span>
                        <StatusBadge status={report.status} />
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {report.category || "General"} • {report.priority || "Medium"} • {new Date(report.createdAt || Date.now()).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-sm text-muted-foreground flex items-center gap-1">
                        <LuThumbsUp className="h-3 w-3" /> {report.upvoteCount || 0}
                      </div>
                      <Button variant="ghost" size="sm">
                        {selectedReportId === report.id ? "Close" : "Details"}
                      </Button>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {selectedReportId === report.id && (
                    <div className="p-4 bg-muted/30 border-t space-y-4 animate-in slide-in-from-top-2 duration-200">
                      <div>
                        <h4 className="font-semibold text-sm mb-1">Description</h4>
                        <p className="text-sm text-foreground/80">{report.description}</p>
                      </div>

                      <div>
                        <h4 className="font-semibold text-sm mb-2">Progress</h4>
                        <ProgressTimeline status={report.status} />
                      </div>

                      {/* Location & Image Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {(report.address || report.latitude) && (
                          <div className="p-3 bg-background rounded-md border text-sm space-y-1">
                            <h5 className="font-medium flex items-center gap-2"><LuMapPin className="h-3 w-3" /> Location</h5>
                            {report.address && <p>{report.address}</p>}
                            {report.latitude && <p className="text-xs text-muted-foreground">Coordinates: {report.latitude.toFixed(5)}, {report.longitude.toFixed(5)}</p>}
                          </div>
                        )}
                        {report.filePath && (
                          <div className="p-3 bg-background rounded-md border text-sm">
                            <h5 className="font-medium mb-2">Attachment</h5>
                            <img src={`http://localhost:8080${report.filePath}`} alt="Evidence" className="rounded-md max-h-40 object-cover" />
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 pt-2">
                        <Button
                          size="sm"
                          variant={report.isUpvoted ? "default" : "outline"}
                          onClick={() => handleUpvote(report.id, report.isUpvoted)}
                        >
                          <LuThumbsUp className="w-3 h-3 mr-2" /> {report.isUpvoted ? "Upvoted" : "Upvote"}
                        </Button>
                      </div>

                      <CommentSection reportId={report.id} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Debug Footer */}
      <div className="text-xs text-muted-foreground text-center p-4 border-t">
        <p>Debug Info: Logged in as: {username} | My Reports: {safeReports.length} | API Status: {loading ? "Loading..." : "Ready"}</p>
      </div>
    </div>
  );
}

export default UserDashboard;
