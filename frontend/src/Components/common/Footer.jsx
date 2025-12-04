
import React from "react";
import { Link } from "react-router-dom";

const Footer = () => {
    const currentYear = new Date().getFullYear();

    return (
        <footer
            role="contentinfo"
            aria-label="Site footer"
            className="bg-[#2E4A70] text-white border-t border-white/20"
        >
            <div className="mx-auto max-w-7xl px-6 py-4">
                {/* 3-column grid on md+, single column on mobile */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    {/* Quick Links */}
                    <nav aria-label="Quick links">
                        <h4 className="font-semibold mb-2">Quick Links</h4>
                        <ul className="space-y-1">
                            <li>
                                <Link to="/" className="hover:underline focus:underline">
                                    Home
                                </Link>
                            </li>
                            <li>
                                <Link to="/claims" className="hover:underline focus:underline">
                                    Claims
                                </Link>
                            </li>
                            <li>
                                <Link to="/profile" className="hover:underline focus:underline">
                                    Profile
                                </Link>
                            </li>
                        </ul>
                    </nav>

                    {/* Help & Contact */}
                    <section aria-label="Help and Contact">
                        <h4 className="font-semibold mb-2">Help &amp; Contact</h4>
                        <ul className="space-y-1">
                            <li>
                                <Link to="/help" className="hover:underline focus:underline">
                                    Help Center
                                </Link>
                            </li>
                            <li>
                                <a href="mailto:support@claimwise.com" className="hover:underline focus:underline">
                                    support@claimwise.com
                                </a>
                            </li>
                            <li>
                                <a href="tel:+91-90000-00000" className="hover:underline focus:underline">
                                    +91-90000-00000
                                </a>
                            </li>
                        </ul>
                    </section>

                    {/* Legal */}
                    <section aria-label="Legal">
                        <h4 className="font-semibold mb-2">Legal</h4>
                        <ul className="space-y-1">
                            <li>
                                <Link to="/privacy" className="hover:underline focus:underline">
                                    Privacy Policy
                                </Link>
                            </li>
                            <li>
                                <Link to="/terms" className="hover:underline focus:underline">
                                    Terms of Use
                                </Link>
                            </li>
                        </ul>
                    </section>
                </div>

                {/* Divider */}
                <div className="mt-4 border-t border-white/20" />

                {/* Meta row */}
                <div className="mt-3 flex flex-col md:flex-row items-start md:items-center justify-between text-sm text-white/80">
                    <div>© {currentYear} ClaimWise. All rights reserved.</div>
                    <div className="mt-1 md:mt-0">
                        Build: {import.meta?.env?.VITE_APP_VERSION || "v0.1.0"}
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
