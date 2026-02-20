import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { LuPlus, LuMapPin, LuTrendingUp, LuActivity, LuThumbsUp, LuClock, LuCircleAlert } from "react-icons/lu";
import { Button } from "./ui/Button";
import { Card, CardContent } from "./ui/Card";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "./StatusBadge";
import { useState, useEffect } from "react";

function CityPulse() {
    const { user } = useAuth();
    const [nearbyIssues, setNearbyIssues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [locationError, setLocationError] = useState(null);
    const [userLocation, setUserLocation] = useState(null);

    useEffect(() => {
        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setUserLocation({
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    });
                    fetchNearbyReports(position.coords.latitude, position.coords.longitude);
                },
                (error) => {
                    console.error("Error getting location:", error);
                    setLocationError("Location access denied. Showing default view.");
                    setLoading(false);
                }
            );
        } else {
            setLocationError("Geolocation is not supported by your browser.");
            setLoading(false);
        }
    }, []);

    const fetchNearbyReports = (lat, lng) => {
        const authHeader = localStorage.getItem("auth") || "";

        // Default radius 10.0
        fetch(`http://localhost:8080/api/reports/nearby?lat=${lat}&lng=${lng}&radius=10.0`, {
            headers: {
                "Authorization": authHeader
            }
        })
            .then(res => {
                if (!res.ok) throw new Error("Failed to fetch nearby reports");
                return res.json();
            })
            .then(data => {
                // Backend sorts by distance. We take top 3.
                setNearbyIssues(data.slice(0, 3));
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    };

    const getDistance = (lat1, lon1, lat2, lon2) => {
        const R = 6371; // km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const d = R * c;
        return d < 1 ? `${(d * 1000).toFixed(0)}m` : `${d.toFixed(1)}km`;
    };

    // Keep mock stats for now
    const userStats = [
        { label: "My Reports", value: 12, icon: <LuActivity className="h-5 w-5 text-blue-500" /> },
        { label: "Resolved", value: 8, icon: <LuThumbsUp className="h-5 w-5 text-green-500" /> },
        { label: "Pending", value: 4, icon: <LuClock className="h-5 w-5 text-amber-500" /> },
    ];

    const cityProgress = [
        { label: "Issues Fixed This Week", value: "1,240", change: "+12%" },
        { label: "Active Contributors", value: "345", change: "+5%" },
    ];

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-500">
            {/* Hero Section */}
            <div className="relative overflow-hidden bg-gradient-to-b from-blue-50 to-slate-50 dark:from-slate-900 dark:to-slate-950 pb-12 pt-16 sm:pt-24 lg:pb-16">
                <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl pointer-events-none"></div>
                <div className="absolute top-0 left-0 -mt-20 -ml-20 w-72 h-72 bg-indigo-400/10 rounded-full blur-3xl pointer-events-none"></div>

                <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-4xl">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl mb-4">
                            Good Morning, <span className="text-blue-600 dark:text-blue-400">{user?.name ? user.name.split(" ")[0] : "Citizen"}</span>.
                        </h1>
                        <p className="mt-4 text-xl text-slate-600 dark:text-slate-300">
                            Welcome to your City Pulse. Here's what's happening around you today.
                        </p>
                        <div className="mt-8 flex justify-center gap-4">
                            <Link to="/create">
                                <Button size="lg" className="rounded-full shadow-lg hover:shadow-xl transition-all gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white border-0">
                                    <LuPlus className="h-5 w-5" /> Report New Issue
                                </Button>
                            </Link>
                            <Link to="/user">
                                <Button size="lg" variant="outline" className="rounded-full border-slate-300 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800">
                                    View My Dashboard
                                </Button>
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </div>

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <motion.div
                    variants={container}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-1 md:grid-cols-3 gap-8"
                >
                    {/* Main Content Column */}
                    <div className="md:col-span-2 space-y-8">

                        {/* Personal Stats */}
                        <motion.div variants={item} className="grid grid-cols-3 gap-4">
                            {userStats.map((stat, idx) => (
                                <Card key={idx} className="border-none shadow-sm bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm hover:shadow-md transition-shadow">
                                    <CardContent className="p-4 flex flex-col items-center justify-center text-center">
                                        <div className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 mb-2">
                                            {stat.icon}
                                        </div>
                                        <div className="text-2xl font-bold text-slate-900 dark:text-white">{stat.value}</div>
                                        <div className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide font-medium">{stat.label}</div>
                                    </CardContent>
                                </Card>
                            ))}
                        </motion.div>

                        {/* Nearby Issues Preview */}
                        <motion.div variants={item}>
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                                    <LuMapPin className="h-5 w-5 text-slate-500" /> Nearby Issues
                                </h3>
                                <Link to="/user" className="text-sm text-blue-600 hover:text-blue-500 font-medium">View All</Link>
                            </div>

                            {loading ? (
                                <div className="text-center py-8 text-slate-500 animate-pulse">Locating nearby issues...</div>
                            ) : locationError ? (
                                <div className="text-center py-8 text-red-500 flex flex-col items-center gap-2">
                                    <LuCircleAlert className="h-6 w-6" />
                                    {locationError}
                                </div>
                            ) : nearbyIssues.length === 0 ? (
                                <div className="text-center py-8 text-slate-500">No issues found nearby. Good news! 🎉</div>
                            ) : (
                                <div className="space-y-3">
                                    {nearbyIssues.map((issue) => (
                                        <Card key={issue.id} className="border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-all group cursor-pointer bg-white dark:bg-slate-900">
                                            <CardContent className="p-4 flex items-center justify-between">
                                                <div className="flex items-center gap-4">
                                                    <div className="h-10 w-10 shrink-0 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center group-hover:bg-blue-50 dark:group-hover:bg-blue-900/20 transition-colors">
                                                        <LuMapPin className="h-5 w-5 text-slate-500 group-hover:text-blue-500" />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <h4 className="font-medium text-slate-900 dark:text-white truncate">{issue.title}</h4>
                                                        <p className="text-sm text-slate-500 flex items-center gap-2">
                                                            {getDistance(userLocation.lat, userLocation.lng, issue.latitude, issue.longitude)} away
                                                            <span className="text-slate-300">•</span>
                                                            {issue.score > 0 ? `+${issue.score}` : issue.score} votes
                                                        </p>
                                                    </div>
                                                </div>
                                                <StatusBadge status={issue.status} />
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            )}
                        </motion.div>

                    </div>

                    {/* Sidebar / Right Column */}
                    <div className="space-y-8">
                        {/* City Progress */}
                        <motion.div variants={item}>
                            <h3 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
                                <LuTrendingUp className="h-5 w-5 text-slate-500" /> City Progress
                            </h3>
                            <Card className="bg-gradient-to-br from-indigo-500 to-blue-600 text-white border-none shadow-lg overflow-hidden relative">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
                                <CardContent className="p-6 space-y-6 relative z-10">
                                    {cityProgress.map((stat, idx) => (
                                        <div key={idx}>
                                            <p className="text-blue-100 text-sm font-medium">{stat.label}</p>
                                            <div className="flex items-baseline gap-2">
                                                <span className="text-3xl font-bold">{stat.value}</span>
                                                <span className="text-sm bg-white/20 px-2 py-0.5 rounded-full">{stat.change}</span>
                                            </div>
                                        </div>
                                    ))}
                                    <div className="pt-2">
                                        <div className="h-1 w-full bg-blue-800/30 rounded-full overflow-hidden">
                                            <div className="h-full bg-white/80 w-3/4 rounded-full"></div>
                                        </div>
                                        <p className="text-xs text-blue-100 mt-2 text-right">75% Monthly Goal Reached</p>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>

                        {/* Recent Activity Mini-Feed */}
                        <motion.div variants={item} className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm">
                            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Community Activity</h3>
                            <div className="space-y-4">
                                {[1, 2, 3].map((_, i) => (
                                    <div key={i} className="flex gap-3 text-sm">
                                        <div className="mt-0.5 h-2 w-2 rounded-full bg-blue-500 shrink-0"></div>
                                        <p className="text-slate-600 dark:text-slate-400">
                                            <span className="font-medium text-slate-900 dark:text-slate-200">Sarah M.</span> reported a broken streetlight in <span className="text-blue-600 dark:text-blue-400">Downtown</span>.
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    </div>
                </motion.div>
            </div>

            {/* Chill Footer */}
            <div className="mt-12 py-8 text-center text-slate-400 text-sm bg-slate-100 dark:bg-slate-950/50">
                <p>Thanks for being an active part of our community. 🌱</p>
            </div>
        </div>
    );
}

export default CityPulse;
