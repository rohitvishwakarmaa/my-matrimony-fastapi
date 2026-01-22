import React, { useState } from 'react';
import {
    Users,
    BookOpen,
    Video,
    LayoutDashboard,
    Home,
    Building2,
    ShieldCheck,
    LogOut,
    ChevronRight,
    Search,
    Bell
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AdminUsers from './AdminUsers';
import AdminBooks from './AdminBooks';
import AdminCourses from './AdminCourses';
import AdminCenters from './AdminCenters';

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState('users');
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'users':
                return <AdminUsers />;
            case 'books':
                return <AdminBooks />;
            case 'courses':
                return <AdminCourses />;
            case 'centers':
                return <AdminCenters />;
            default:
                return <AdminUsers />;
        }
    };

    const menuItems = [
        { id: 'users', label: 'Users & Approvals', icon: Users },
        { id: 'books', label: 'Books Library', icon: BookOpen },
        { id: 'courses', label: 'Course Catalog', icon: Video },
        { id: 'centers', label: 'Centers Registry', icon: Building2 },
    ];

    return (
        <div className="flex min-h-screen bg-[#FDFCF9] font-sans overflow-hidden">
            {/* Sidebar */}
            <aside className="w-72 bg-white border-r border-gray-100 flex flex-col h-screen sticky top-0 shadow-sm z-20">
                <div className="p-8 border-b border-gray-50 bg-gradient-to-br from-white to-pink-50/20">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="h-10 w-10 bg-pink-600 rounded-xl flex items-center justify-center shadow-lg shadow-pink-200">
                            <ShieldCheck className="h-6 w-6 text-white" />
                        </div>
                        <h2 className="text-xl font-bold text-gray-900 tracking-tight">Admin Console</h2>
                    </div>
                </div>

                <nav className="mt-8 flex-1 px-4 space-y-2 overflow-y-auto">
                    {menuItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl text-sm font-semibold transition-all duration-200 group ${activeTab === item.id
                                    ? 'bg-pink-600 text-white shadow-xl shadow-pink-100 scale-[1.02]'
                                    : 'text-gray-500 hover:bg-pink-50 hover:text-pink-600'
                                }`}
                        >
                            <span className="flex items-center gap-3">
                                <item.icon className={`h-5 w-5 ${activeTab === item.id ? 'text-white' : 'text-gray-400 group-hover:text-pink-500'}`} />
                                {item.label}
                            </span>
                            {activeTab === item.id && <ChevronRight className="h-4 w-4" />}
                        </button>
                    ))}
                </nav>

                <div className="p-6 border-t border-gray-50 bg-gray-50/50">
                    <Link
                        to="/"
                        className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-gray-600 hover:text-pink-600 hover:bg-white rounded-2xl transition-all border border-transparent hover:border-pink-100 mb-2"
                    >
                        <Home className="h-5 w-5" />
                        View Website
                    </Link>
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-red-500 hover:bg-red-50 rounded-2xl transition-all"
                    >
                        <LogOut className="h-5 w-5" />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 h-screen overflow-y-auto bg-[#FDFCF9]">
                {/* Header Navbar */}
                <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 px-10 py-5 sticky top-0 z-10 flex justify-between items-center shadow-sm">
                    <div>
                        <h1 className="text-sm font-bold text-pink-600 uppercase tracking-[0.2em] mb-1">
                            {menuItems.find(m => m.id === activeTab)?.label}
                        </h1>
                        <p className="text-2xl font-black text-gray-900 capitalize">
                            Manage {activeTab} Systems
                        </p>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="hidden md:flex items-center gap-3 px-4 py-2 bg-gray-50 rounded-full border border-gray-100 ring-4 ring-gray-50/50">
                            <img
                                src={`https://ui-avatars.com/api/?name=${user?.full_name || 'Admin'}&background=db2777&color=fff`}
                                className="h-7 w-7 rounded-full"
                                alt="avatar"
                            />
                            <span className="text-xs font-bold text-gray-700">{user?.email}</span>
                        </div>
                        <button className="h-10 w-10 bg-white border border-gray-100 rounded-full flex items-center justify-center text-gray-400 hover:text-pink-600 hover:border-pink-200 transition-all shadow-sm">
                            <Bell className="h-5 w-5" />
                        </button>
                    </div>
                </header>

                <div className="p-10 max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {/* Module Content */}
                    <div className="bg-white rounded-[2rem] shadow-2xl shadow-pink-100/20 border border-gray-100 overflow-hidden">
                        {renderContent()}
                    </div>
                </div>

                {/* Footer Diagnosis for Rohit */}
                {user?.email === 'rohit@gmail.com' && (
                    <div className="px-10 pb-10">
                        <div className="bg-gray-900 rounded-2xl p-4 font-mono text-[10px] text-green-400 border border-gray-800 shadow-2xl">
                            <span className="text-gray-500">SYSTEM_INFO // </span>
                            ADMIN_MODE: <span className="text-white font-bold">ACTIVE</span> |
                            COLLECTION: <span className="text-pink-400">{activeTab}</span> |
                            SYNC: <span className="text-blue-400">WS_CONNECTED</span>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
