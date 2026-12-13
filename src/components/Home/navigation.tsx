// src/components/navigation-about.tsx
"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function Navigation() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const navItems = [
        { href: "/", label: "ABOUT" },
        { href: "/teams", label: "TEAM" },
        { href: "/events", label: "EVENTS" },
        { href: "/shop", label: "SHOP" },
        { href: "/packs", label: "PACK" },
        { href: "/careers", label: "Careers" },
        { href: "/players", label: "players" },
    ];

    return (
        <header className="bg-[#1a202c] backdrop-blur-sm sticky top-0 py-2 sm:py-3 md:py-4 lg:py-4 z-50 h-auto min-h-[70px] sm:min-h-[80px] md:min-h-[100px] lg:min-h-[112px]">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-between h-auto min-h-[60px] sm:min-h-[70px] md:min-h-[80px] lg:h-20">
                    {/* Logo */}
                    <Link href="/" className="flex items-center flex-shrink-0">
                        <Image
                            src="/logo.svg"
                            alt="Creator Splash Logo"
                            width={100}
                            height={100}
                            className="object-contain w-32 h-auto sm:w-40 md:w-48 lg:w-[150px]"
                            priority
                        />
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className="hidden lg:flex items-center space-x-10">
                        {navItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="text-gray-300 hover:text-white font-bold transition-colors duration-200 text-sm uppercase tracking-wider"
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="lg:hidden p-2 rounded-lg text-gray-300 hover:text-white hover:bg-slate-800 transition-colors flex-shrink-0"
                        aria-label="Toggle mobile menu"
                        aria-expanded={mobileMenuOpen}
                    >
                        {mobileMenuOpen ? (
                            <X className="h-5 w-5 sm:h-6 sm:w-6" />
                        ) : (
                            <Menu className="h-5 w-5 sm:h-6 sm:w-6" />
                        )}
                    </button>
                </div>

                {/* Mobile Navigation - FIXED */}
                <nav
                    className={`lg:hidden py-3 sm:py-4 border-t border-slate-700 transition-all duration-300 ${
                        mobileMenuOpen ? "block" : "hidden"
                    }`}
                >
                    <div className="flex flex-col space-y-1 sm:space-y-2">
                        {navItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="block px-3 py-2 sm:px-4 sm:py-3 text-gray-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors font-bold text-xs sm:text-sm uppercase tracking-wider"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </div>
                </nav>
            </div>
        </header>
    );
}
