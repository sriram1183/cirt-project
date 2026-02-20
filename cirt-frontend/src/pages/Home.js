import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { LuBuilding2, LuUsers, LuArrowRight } from "react-icons/lu";
import { Button } from "../components/ui/Button";
import { useAuth } from "../context/AuthContext";
import CityPulse from "../components/CityPulse";

function Home() {
  const { user } = useAuth();

  if (user) {
    return <CityPulse />;
  }

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] md:flex-row">
      {/* Left Side: Professional Portal */}
      <div className="flex-1 bg-slate-50 p-8 md:p-16 flex flex-col justify-center items-center text-center border-b md:border-b-0 md:border-r relative">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-md space-y-6"
        >
          <div className="bg-white p-4 rounded-full shadow-md inline-block mb-4">
            <LuBuilding2 className="h-10 w-10 text-slate-700" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900">Professional Portal</h1>
          <h2 className="text-xl font-medium text-slate-700">Admin / Employee Login</h2>
          <p className="text-slate-500">
            Secure access for city officials and employees. Manage assignments, update status, and resolve issues efficiently.
          </p>
          <div className="pt-4">
            <Link to="/login/professional">
              <Button size="lg" variant="outline" className="border-slate-300 text-slate-700 hover:bg-slate-50">
                Log In
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Right Side - Citizen Portal */}
      <div className="flex-1 flex flex-col justify-center items-center bg-gradient-to-br from-blue-600 to-indigo-700 p-8 sm:p-16 text-center text-white relative overflow-hidden">
        {/* Abstract Shapes */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/30 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-md space-y-6 relative z-10"
        >
          <div className="bg-white/20 p-4 rounded-full backdrop-blur-sm inline-block mb-4">
            <LuUsers className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight">Citizen Portal</h1>
          <h2 className="text-xl font-medium text-blue-100">Report issues. Improve your city.</h2>
          <p className="text-blue-50">
            Join thousands of citizens making a difference. Report potholes, garbage issues, and more directly to the authorities.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link to="/login/user" className="w-full sm:w-auto">
              <Button size="lg" className="bg-white text-blue-700 hover:bg-blue-50 w-full font-semibold">
                Login
              </Button>
            </Link>
            <Link to="/register" className="w-full sm:w-auto">
              <Button size="lg" className="bg-blue-800/50 text-white hover:bg-blue-900 border border-white/20 backdrop-blur-sm w-full">
                Register Now <LuArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default Home;
