import { Link } from "react-router-dom";
import { LuGithub, LuTwitter, LuLinkedin } from "react-icons/lu";

function Footer() {
    return (
        <footer className="w-full border-t bg-slate-950 text-slate-200 py-12">
            <div className="container px-4 md:px-6 mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    <div className="space-y-4">
                        <h4 className="text-xl font-bold text-white">CIRT</h4>
                        <p className="text-sm text-slate-400">
                            City Issue Resolution Tracker. Built for civic transparency and accountability.
                        </p>
                    </div>

                    <div className="space-y-4">
                        <h4 className="font-semibold text-white">Quick Links</h4>
                        <ul className="space-y-2 text-sm">
                            <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
                            <li><Link to="/login" className="hover:text-white transition-colors">Login</Link></li>
                            <li><Link to="/register" className="hover:text-white transition-colors">Register</Link></li>
                        </ul>
                    </div>

                    <div className="space-y-4">
                        <h4 className="font-semibold text-white">Legal</h4>
                        <ul className="space-y-2 text-sm">
                            <li><Link to="#" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                            <li><Link to="#" className="hover:text-white transition-colors">Terms of Service</Link></li>
                        </ul>
                    </div>

                    <div className="space-y-4">
                        <h4 className="font-semibold text-white">Connect</h4>
                        <div className="flex space-x-4">
                            <LuGithub className="h-5 w-5 hover:text-white cursor-pointer transition-colors" />
                            <LuTwitter className="h-5 w-5 hover:text-white cursor-pointer transition-colors" />
                            <LuLinkedin className="h-5 w-5 hover:text-white cursor-pointer transition-colors" />
                        </div>
                    </div>
                </div>

                <div className="mt-8 border-t border-slate-800 pt-8 text-center text-sm text-slate-500">
                    © 2026 City Issue Resolution Tracker. All rights reserved.
                </div>
            </div>
        </footer>
    );
}

export default Footer;
