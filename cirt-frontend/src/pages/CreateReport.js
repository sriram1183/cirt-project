import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import toast from "react-hot-toast";
import { LuMapPin, LuUpload, LuFileText, LuSend } from "react-icons/lu";

import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Label } from "../components/ui/Label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/Card";

// Fix for default marker icon
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

function LocationMarker({ position, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
      toast.success("Location set!");
    },
  });

  return position === null ? null : (
    <Marker position={position}></Marker>
  );
}

function CreateReport() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("OTHER");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  // Location State
  const [position, setPosition] = useState(null); // { lat, lng }
  const [address, setAddress] = useState("");
  const [landmark, setLandmark] = useState("");
  const [area, setArea] = useState("");

  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();

    const auth = localStorage.getItem("auth");
    if (!auth) {
      toast.error("You must be logged in to submit a complaint.");
      return;
    }

    if (!title || !description) {
      toast.error("Please fill in the title and description.");
      return;
    }

    setLoading(true);

    const formData = new FormData();
    const reportData = {
      title,
      description,
      category,
      latitude: position ? position.lat : null,
      longitude: position ? position.lng : null,
      address,
      landmark,
      area
    };

    formData.append("report", new Blob([JSON.stringify(reportData)], { type: "application/json" }));
    if (file) {
      formData.append("file", file);
    }

    fetch("http://localhost:8080/api/reports", {
      method: "POST",
      headers: {
        Authorization: auth.startsWith("Basic ") ? auth : "Basic " + auth
      },
      body: formData
    })
      .then(res => {
        if (res.ok) {
          toast.success("Complaint Submitted Successfully!");
          setTimeout(() => navigate("/user"), 1500); // Redirect to user dashboard
        } else {
          return res.text().then(text => { throw new Error(text) });
        }
      })
      .catch(err => {
        console.error(err);
        toast.error("Failed to submit: " + err.message);
        setLoading(false);
      });
  };

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-4xl">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <LuFileText className="h-6 w-6 text-primary" /> Report an Issue
          </CardTitle>
          <CardDescription>
            Fill out the form below to report a civic issue. We will assign it to the relevant department.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column: Basic Info */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Issue Title</Label>
                  <Input
                    id="title"
                    placeholder="e.g., Pothole on Main St"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <select
                    id="category"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="ROAD">Road Issue</option>
                    <option value="GARBAGE">Garbage / Sanitation</option>
                    <option value="STREETLIGHT">Streetlight</option>
                    <option value="WATER">Water Supply</option>
                    <option value="DRAINAGE">Drainage</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <textarea
                    id="description"
                    className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    placeholder="Describe the issue in detail..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="file">Attachment (Optional)</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="file"
                      type="file"
                      onChange={(e) => setFile(e.target.files[0])}
                      className="cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Right Column: Location */}
              <div className="space-y-4">
                <Label>Location</Label>
                <div className="h-[250px] w-full rounded-md border overflow-hidden relative z-0">
                  <MapContainer center={[17.3850, 78.4867]} zoom={13} style={{ height: "100%", width: "100%" }}>
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution='&copy; OpenStreetMap contributors'
                    />
                    <LocationMarker position={position} setPosition={setPosition} />
                  </MapContainer>
                  <div className="absolute bottom-2 right-2 bg-white/90 p-1 text-xs px-2 rounded z-[1000] pointer-events-none">
                    Tap map to pinpoint
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="area">Area</Label>
                    <Input
                      id="area"
                      placeholder="e.g., Ameerpet"
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      icon={<LuMapPin className="h-4 w-4" />}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Landmark</Label>
                    <Input
                      id="address"
                      placeholder="Near Metro"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />
                  </div>
                </div>

                {position && (
                  <p className="text-xs text-muted-foreground bg-muted p-2 rounded">
                    Selected Coordinates: {position.lat.toFixed(5)}, {position.lng.toFixed(5)}
                  </p>
                )}
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <Button type="submit" size="lg" disabled={loading} className="w-full md:w-auto">
                {loading ? "Submitting..." : <><LuSend className="mr-2 h-4 w-4" /> Submit Complaint</>}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default CreateReport;
