import React, { useState, useEffect } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Menu, X, ChevronDown, Heart, User, LogOut, Flower2, LayoutDashboard, Settings, Bell, Star } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Helper for tailwind class merging
function cn(...inputs) {
    return twMerge(clsx(inputs));
}

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [isOpen, setIsOpen] = useState(false);
    const [resourceOpen, setResourceOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    // Handle scroll for glass effect
    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navLinks = [
        { name: 'Home', path: '/' },
        { name: 'Courses', path: '/courses' },
    ];

    const resources = [
        { name: 'Books', path: '/books' },
        { name: 'Horoscope', path: '/horoscope' },
        { name: 'Menus & Guides', path: '/menus' },
        { name: 'Yagya', path: '/yagya' },
    ];

    const isAdmin = user?.is_admin || user?.email === 'rohit@gmail.com';

    return (
        <nav
            className={cn(
                "sticky top-0 z-50 transition-all duration-500 ease-in-out",
                scrolled
                    ? "bg-white/80 backdrop-blur-xl shadow-lg border-b border-pink-100/50 py-2"
                    : "bg-transparent py-4"
            )}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo Section */}
                    <Link to="/" className="flex items-center gap-4 group perspective">
                        <div className="relative transform-gpu transition-all duration-500 group-hover:rotate-12 group-hover:scale-110">
                            <div className="h-12 w-12 bg-gradient-to-br from-pink-600 via-purple-600 to-indigo-700 rounded-2xl flex items-center justify-center text-white shadow-xl group-hover:shadow-pink-500/30 transition-all">
                                <Flower2 className="h-7 w-7 fill-pink-100/30 animate-pulse-slow" />
                            </div>
                            <div className="absolute -bottom-1 -right-1 h-5 w-5 bg-white rounded-full flex items-center justify-center shadow-lg border-2 border-pink-50">
                                <Heart className="h-3 w-3 text-pink-600 fill-current animate-bounce-slow" />
                            </div>
                        </div>
                        <div className="flex flex-col">
                            <span className="font-wedding text-4xl text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-purple-800 drop-shadow-sm leading-none pt-1">Devotee</span>
                            <span className="font-elegant text-[10px] text-purple-900 font-black tracking-[0.4em] uppercase border-t border-pink-400/20 pt-0.5 mt-0.5 ml-1 opacity-80">Matrimony</span>
                        </div>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center space-x-1 lg:space-x-2">
                        {navLinks.map((link) => (
                            <NavLink
                                key={link.path}
                                to={link.path}
                                className={({ isActive }) => cn(
                                    "px-4 py-2 rounded-xl text-sm font-bold uppercase tracking-wider transition-all duration-300 relative group overflow-hidden",
                                    isActive
                                        ? "text-pink-600 bg-pink-50/50"
                                        : "text-gray-500 hover:text-pink-600"
                                )}
                            >
                                {link.name}
                                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-pink-500 transition-all duration-300 group-hover:w-1/2" />
                            </NavLink>
                        ))}

                        {/* Admin Console Link - Distinctive Style */}
                        {isAdmin && (
                            <NavLink
                                to="/admin"
                                className={({ isActive }) => cn(
                                    "px-4 py-2 rounded-xl text-sm font-black uppercase tracking-widest transition-all duration-300 flex items-center gap-2 border-2",
                                    isActive
                                        ? "bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-200"
                                        : "text-indigo-600 border-indigo-100 hover:bg-indigo-50 hover:border-indigo-200"
                                )}
                            >
                                {({ isActive }) => (
                                    <>
                                        <LayoutDashboard className="h-4 w-4" />
                                        <span>Admin Panel</span>
                                        {isActive && <Star className="h-3 w-3 fill-yellow-400 animate-spin-slow" />}
                                    </>
                                )}
                            </NavLink>
                        )}

                        {/* Resources Dropdown */}
                        <div className="relative group">
                            <button
                                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold text-gray-500 hover:text-pink-600 hover:bg-pink-50/50 transition-all focus:outline-none uppercase tracking-wider"
                                onMouseEnter={() => setResourceOpen(true)}
                                onMouseLeave={() => setResourceOpen(false)}
                            >
                                Resources <ChevronDown className={cn("h-4 w-4 transition-transform duration-300", resourceOpen && "rotate-180")} />
                            </button>

                            <div
                                className={cn(
                                    "absolute top-full left-0 w-56 bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl py-3 mt-1 transition-all duration-300 origin-top-left border border-pink-50/50 z-50",
                                    resourceOpen ? "opacity-100 visible translate-y-0" : "opacity-0 invisible -translate-y-2 pointer-events-none"
                                )}
                                onMouseEnter={() => setResourceOpen(true)}
                                onMouseLeave={() => setResourceOpen(false)}
                            >
                                {resources.map((item) => (
                                    <Link
                                        key={item.path}
                                        to={item.path}
                                        className="flex items-center justify-between px-5 py-2.5 text-xs font-bold text-gray-600 hover:bg-pink-50 hover:text-pink-600 transition-colors group"
                                    >
                                        <span className="uppercase tracking-widest">{item.name}</span>
                                        <ChevronDown className="h-3 w-3 -rotate-90 opacity-0 group-hover:opacity-100 transition-all transform group-hover:translate-x-1" />
                                    </Link>
                                ))}
                            </div>
                        </div>

                        {user && (
                            <div className="flex items-center space-x-1 lg:space-x-2 border-l border-gray-100 pl-4 ml-4">
                                <NavLink
                                    to="/matches"
                                    className={({ isActive }) => cn(
                                        "px-4 py-2 rounded-xl text-sm font-bold uppercase tracking-wider transition-all duration-300",
                                        isActive ? "text-pink-600 bg-pink-50/50" : "text-gray-500 hover:text-pink-600"
                                    )}
                                >
                                    Explore
                                </NavLink>
                                <NavLink
                                    to="/my-matches"
                                    className={({ isActive }) => cn(
                                        "px-5 py-2 rounded-xl text-[11px] font-black uppercase tracking-[2px] transition-all flex items-center gap-2",
                                        isActive
                                            ? "bg-pink-600 text-white shadow-xl shadow-pink-100"
                                            : "bg-pink-50 text-pink-700 hover:bg-pink-100"
                                    )}
                                >
                                    {({ isActive }) => (
                                        <>
                                            <Heart className={cn("h-3.5 w-3.5", isActive ? "fill-current" : "")} />
                                            <span>My Matches</span>
                                        </>
                                    )}
                                </NavLink>
                            </div>
                        )}

                        <Link
                            to="/contact"
                            className="text-gray-500 hover:text-pink-600 font-bold text-xs uppercase tracking-widest px-4 py-2 transition-colors ml-2"
                        >
                            Contact
                        </Link>
                    </div>

                    {/* Desktop Auth Actions */}
                    <div className="hidden md:flex items-center gap-4">
                        {user ? (
                            <div className="flex items-center gap-3">
                                {/* Profile Access */}
                                <Link
                                    to="/profile"
                                    className="flex items-center gap-3 p-1.5 pl-4 bg-gray-50 hover:bg-white rounded-full border border-gray-100 hover:border-pink-200 transition-all hover:shadow-md group"
                                >
                                    <div className="flex flex-col items-end">
                                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Devotee</span>
                                        <span className="text-xs font-bold text-gray-700 group-hover:text-pink-600 transition-colors truncate max-w-[100px]">
                                            {user.full_name?.split(' ')[0]}
                                        </span>
                                    </div>
                                    <div className="h-10 w-10 bg-gradient-to-br from-pink-100 to-purple-100 rounded-full flex items-center justify-center border-2 border-white shadow-inner group-hover:from-pink-600 group-hover:to-purple-700 transition-all duration-500">
                                        <User className="h-5 w-5 text-pink-700 group-hover:text-white transition-colors" />
                                    </div>
                                </Link>

                                {/* Logout Action */}
                                <button
                                    onClick={handleLogout}
                                    className="p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all"
                                    title="Logout"
                                >
                                    <LogOut className="h-5 w-5" />
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-3 bg-gray-50 p-1.5 rounded-full border border-gray-100">
                                <Link
                                    to="/login"
                                    className="px-6 py-2.5 text-gray-600 font-bold text-xs uppercase tracking-widest hover:text-pink-600 transition-colors"
                                >
                                    Login
                                </Link>
                                <Link
                                    to="/signup"
                                    className="px-7 py-2.5 bg-gradient-to-r from-pink-600 to-purple-700 text-white font-black text-xs uppercase tracking-[2px] rounded-full shadow-lg shadow-pink-200 hover:shadow-pink-300 hover:-translate-y-0.5 transition-all"
                                >
                                    Sign Up
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile Toggle */}
                    <div className="md:hidden flex items-center gap-4">
                        {user && (
                            <Link to="/profile" className="h-9 w-9 bg-pink-100 rounded-full flex items-center justify-center">
                                <User className="h-5 w-5 text-pink-600" />
                            </Link>
                        )}
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className="p-2 text-gray-600 hover:text-pink-600 hover:bg-gray-50 rounded-xl transition-all border border-transparent hover:border-pink-100"
                        >
                            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                        </button>
                    </div>
                </div >
            </div >

            {/* Mobile Navigation Menu */}
            <div
                className={cn(
                    "md:hidden fixed inset-0 top-[72px] z-40 bg-white/95 backdrop-blur-2xl transition-all duration-500 ease-in-out transform",
                    isOpen ? "translate-x-0 opacity-100" : "translate-x-full opacity-0"
                )}
            >
                <div className="px-6 py-8 space-y-6 overflow-y-auto h-full pb-24">
                    {/* Primary Links */}
                    <div className="space-y-1">
                        <MobileNavLink to="/" onClick={() => setIsOpen(false)}>Home</MobileNavLink>
                        {isAdmin && <MobileNavLink to="/admin" onClick={() => setIsOpen(false)} admin>Admin Console</MobileNavLink>}
                        <MobileNavLink to="/courses" onClick={() => setIsOpen(false)}>Courses</MobileNavLink>
                    </div>

                    {/* Feature Links */}
                    {user && (
                        <div className="pt-4 border-t border-gray-100">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 ml-4">Discover Matches</p>
                            <div className="space-y-1">
                                <MobileNavLink to="/matches" onClick={() => setIsOpen(false)}>Search Profiles</MobileNavLink>
                                <MobileNavLink to="/my-matches" onClick={() => setIsOpen(false)}>Interest Registry</MobileNavLink>
                            </div>
                        </div>
                    )}

                    {/* Resources */}
                    <div className="pt-4 border-t border-gray-100">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 ml-4">Faith Resources</p>
                        <div className="grid grid-cols-2 gap-4 px-4">
                            {resources.map(res => (
                                <Link
                                    key={res.path}
                                    to={res.path}
                                    onClick={() => setIsOpen(false)}
                                    className="text-xs font-bold text-gray-500 hover:text-pink-600"
                                >
                                    {res.name}
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Auth Actions Mobile */}
                    <div className="pt-8 space-y-4">
                        {user ? (
                            <button
                                onClick={handleLogout}
                                className="w-full py-4 bg-red-50 text-red-600 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2"
                            >
                                <LogOut className="h-4 w-4" /> Sign Out
                            </button>
                        ) : (
                            <div className="grid grid-cols-2 gap-4">
                                <Link to="/login" onClick={() => setIsOpen(false)} className="py-4 text-center text-pink-600 font-black text-xs uppercase tracking-widest bg-pink-50 rounded-2xl">Login</Link>
                                <Link to="/signup" onClick={() => setIsOpen(false)} className="py-4 text-center text-white font-black text-xs uppercase tracking-widest bg-gradient-to-r from-pink-600 to-purple-700 rounded-2xl shadow-lg">Sign Up</Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav >
    );
}

const MobileNavLink = ({ to, children, onClick, admin }) => (
    <NavLink
        to={to}
        onClick={onClick}
        className={({ isActive }) => cn(
            "block px-4 py-4 rounded-2xl text-base font-bold transition-all",
            isActive
                ? (admin ? "bg-indigo-600 text-white shadow-lg" : "bg-pink-600 text-white shadow-lg shadow-pink-100")
                : (admin ? "text-indigo-600 hover:bg-indigo-50" : "text-gray-700 hover:bg-pink-50 hover:text-pink-600")
        )}
    >
        {children}
    </NavLink>
);
