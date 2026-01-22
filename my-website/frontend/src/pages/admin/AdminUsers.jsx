import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminService } from '../../services/adminService';
import { userService } from '../../services/userService';
import {
    Trash2,
    Ban,
    CheckCircle,
    Search,
    Eye,
    X,
    Check,
    Edit2,
    User,
    Users,
    Shield,
    ShieldAlert,
    Clock,
    MoreHorizontal,
    Mail,
    Phone,
    Calendar,
    Award,
    MapPin,
    Briefcase,
    GraduationCap,
    Heart,
    MessageSquare
} from 'lucide-react';

export default function AdminUsers() {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedUser, setSelectedUser] = useState(null);
    const [selectedProfile, setSelectedProfile] = useState(null);
    const [profileLoading, setProfileLoading] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const data = await adminService.getAllUsers(0, 100);
            setUsers(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error("Failed to fetch users", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleStatusUpdate = async (userId, currentStatus) => {
        const action = currentStatus === 'active' ? 'deactivate' : 'activate';
        if (!window.confirm(`Force ${action} this user?`)) return;

        try {
            await adminService.updateUserStatus(userId, action);
            fetchUsers();
        } catch (error) {
            alert("Failed to update status");
        }
    };

    const handleDelete = async (userId) => {
        if (!window.confirm("Permanent Delete? This cannot be undone.")) return;
        try {
            await adminService.deleteUser(userId);
            fetchUsers();
        } catch (error) {
            alert("Failed to delete user");
        }
    };

    const openReview = async (user) => {
        setSelectedUser(user);
        setSelectedProfile(null);
        setRejectionReason('');
        setProfileLoading(true);
        try {
            const profile = await userService.getUserProfile(user.id || user._id);
            setSelectedProfile(profile);
        } catch (error) {
            console.warn("No profile found for this user");
        } finally {
            setProfileLoading(false);
        }
    };

    const closeReview = () => {
        setSelectedUser(null);
        setSelectedProfile(null);
        setRejectionReason('');
    };

    const handleReviewAction = async (action) => {
        if (!selectedUser) return;

        // Map to ApprovalStatus: 'approved' | 'rejected'
        const status = action === 'approve' ? 'approved' : 'rejected';

        if (status === 'rejected' && !rejectionReason.trim()) {
            if (!window.confirm("No rejection reason provided. Are you sure you want to reject without notifying the user?")) {
                return;
            }
        }

        try {
            // Using the synchronized service that updates both AdminApproval and User status
            await adminService.decideApprovalByUser(selectedUser.id || selectedUser._id, status, rejectionReason);
            closeReview();
            fetchUsers();
        } catch (error) {
            alert("Action failed: " + error.message);
        }
    };

    const filteredUsers = (users || []).filter(user =>
        (user.email || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return (
        <div className="flex flex-col items-center justify-center p-20 space-y-4">
            <div className="animate-spin h-10 w-10 border-4 border-pink-500 border-t-transparent rounded-full"></div>
            <p className="text-gray-400 font-bold animate-pulse uppercase tracking-widest text-xs">Accessing Records...</p>
        </div>
    );

    return (
        <div className="p-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 mb-2">Devotee Directory</h1>
                    <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1.5 text-xs font-bold text-gray-400 uppercase">
                            <Users className="h-3 w-3" /> {users.length} Total Registered
                        </span>
                        <span className="h-1 w-1 bg-gray-300 rounded-full"></span>
                        <span className="flex items-center gap-1.5 text-xs font-bold text-yellow-600 uppercase">
                            <Clock className="h-3 w-3" /> {users.filter(u => u?.status === 'pending_approval').length} Awaiting Action
                        </span>
                    </div>
                </div>
                <div className="relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-pink-500 transition-colors" />
                    <input
                        type="text"
                        placeholder="Search by email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-12 pr-6 py-4 bg-white border border-gray-100 rounded-2xl focus:ring-4 focus:ring-pink-500/5 focus:border-pink-500/30 outline-none w-full md:w-80 shadow-sm transition-all font-medium"
                    />
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50/50 text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] border-b border-gray-50">
                                <th className="px-8 py-6">Identity</th>
                                <th className="px-8 py-6">Security Access</th>
                                <th className="px-8 py-6">Current Status</th>
                                <th className="px-8 py-6 text-right">Administrative Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filteredUsers.map((user) => (
                                <tr key={user.id || user._id} className="group hover:bg-pink-50/30 transition-colors">
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-4">
                                            <div className={`h-12 w-12 rounded-2xl flex items-center justify-center text-lg font-black ${user.is_admin ? 'bg-purple-100 text-purple-600' : 'bg-pink-100 text-pink-600'
                                                }`}>
                                                {(user.email || '?')[0].toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900 text-sm">{user.email}</p>
                                                <p className="text-[10px] text-gray-400 font-bold uppercase mt-0.5 tracking-tight">ID: {user.id || user._id}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        {user.is_admin ? (
                                            <div className="flex items-center gap-2 text-purple-600 font-black text-xs uppercase bg-purple-50 px-3 py-1.5 rounded-xl border border-purple-100 w-fit">
                                                <Shield className="h-3.5 w-3.5" /> High Access
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-2 text-gray-500 font-black text-xs uppercase bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-100 w-fit">
                                                <User className="h-3.5 w-3.5" /> Devotee
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-8 py-5">
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase border ${user.status === 'active' ? 'bg-green-50 text-green-700 border-green-100' :
                                            user.status === 'pending_approval' ? 'bg-amber-50 text-amber-700 border-amber-100 animate-pulse' :
                                                'bg-red-50 text-red-700 border-red-100'
                                            }`}>
                                            <div className={`h-1.5 w-1.5 rounded-full ${user.status === 'active' ? 'bg-green-500' :
                                                user.status === 'pending_approval' ? 'bg-amber-500' : 'bg-red-500'
                                                }`}></div>
                                            {user.status?.replace('_', ' ') || 'unassigned'}
                                        </span>
                                    </td>
                                    <td className="px-8 py-5 text-right">
                                        <div className="flex justify-end gap-2">
                                            {!user.is_admin && (
                                                <>
                                                    <button
                                                        onClick={() => openReview(user)}
                                                        className="p-3 bg-white border border-gray-100 text-pink-600 hover:bg-pink-600 hover:text-white rounded-2xl shadow-sm transition-all"
                                                        title="Review Records"
                                                    >
                                                        <Eye className="h-4.5 w-4.5" />
                                                    </button>
                                                    <button
                                                        onClick={() => navigate(`/profile/edit/${user.id || user._id}`)}
                                                        className="p-3 bg-white border border-gray-100 text-blue-600 hover:bg-blue-600 hover:text-white rounded-2xl shadow-sm transition-all"
                                                        title="Correct/Edit Profile"
                                                    >
                                                        <Edit2 className="h-4.5 w-4.5" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleStatusUpdate(user.id || user._id, user.status)}
                                                        className={`p-3 bg-white border border-gray-100 rounded-2xl shadow-sm transition-all ${user.status === 'active' ? 'text-amber-500 hover:bg-amber-500' : 'text-green-500 hover:bg-green-500'
                                                            } hover:text-white`}
                                                        title={user.status === 'active' ? 'Revoke Access' : 'Restore Access'}
                                                    >
                                                        {user.status === 'active' ? <Ban className="h-4.5 w-4.5" /> : <CheckCircle className="h-4.5 w-4.5" />}
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(user.id || user._id)}
                                                        className="p-3 bg-white border border-gray-100 text-red-600 hover:bg-red-600 hover:text-white rounded-2xl shadow-sm transition-all"
                                                        title="Purge Record"
                                                    >
                                                        <Trash2 className="h-4.5 w-4.5" />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Profile Review Modal */}
            {selectedUser && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-md">
                    <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-300 h-full max-h-[90vh] flex flex-col">
                        <div className="bg-gradient-to-r from-pink-600 to-purple-600 px-10 py-12 text-white relative">
                            <button onClick={closeReview} className="absolute top-6 right-8 p-3 bg-white/20 hover:bg-white/30 rounded-full transition-colors">
                                <X className="h-6 w-6" />
                            </button>
                            <div className="flex items-end gap-6">
                                <div className="h-28 w-28 bg-white/20 backdrop-blur-md border-4 border-white/30 rounded-[2rem] flex items-center justify-center text-4xl font-black shadow-2xl overflow-hidden">
                                    {(selectedProfile?.profile_photo_url) ? (
                                        <img src={selectedProfile.profile_photo_url} className="h-full w-full object-cover" alt="profile" />
                                    ) : (
                                        (selectedUser.email || '?')[0].toUpperCase()
                                    )}
                                </div>
                                <div className="mb-2">
                                    <h3 className="text-3xl font-black tracking-tight">{selectedProfile?.full_name || 'Anonymous Devotee'}</h3>
                                    <div className="flex items-center gap-3 mt-2">
                                        <span className="bg-white/20 px-3 py-1 rounded-full text-[10px] font-black uppercase border border-white/20 tracking-wider">
                                            {selectedUser.status}
                                        </span>
                                        <span className="h-1.5 w-1.5 bg-white/60 rounded-full"></span>
                                        <span className="text-xs font-bold text-white/80">{selectedUser.email}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-10 bg-[#FDFCF9] space-y-10">
                            {profileLoading ? (
                                <div className="flex flex-col items-center justify-center py-20 space-y-4">
                                    <div className="animate-spin h-8 w-8 border-4 border-pink-500 border-t-transparent rounded-full"></div>
                                    <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Retrieving spiritual profile...</p>
                                </div>
                            ) : (
                                <>
                                    {/* Account Details - ALWAYS VISIBLE */}
                                    <div className="space-y-6">
                                        <h4 className="text-sm font-black text-gray-300 uppercase tracking-[0.2em] ml-1">Account Particulars</h4>
                                        <div className="grid grid-cols-2 gap-4">
                                            {[
                                                { icon: Mail, label: 'Verified Email', value: selectedUser.email },
                                                { icon: Phone, label: 'Contact Phone', value: selectedUser.phone_number || 'None' },
                                                { icon: Shield, label: 'Auth Level', value: selectedUser.is_admin ? 'Systems Admin' : 'Devotee' },
                                                { icon: Clock, label: 'Account Status', value: selectedUser.status }
                                            ].map((item, i) => (
                                                <div key={i} className="flex items-center gap-4 bg-gray-50/80 p-5 rounded-2xl border border-gray-100">
                                                    <div className="h-10 w-10 bg-white rounded-xl flex items-center justify-center text-gray-300 shadow-sm">
                                                        <item.icon className="h-5 w-5" />
                                                    </div>
                                                    <div className="overflow-hidden">
                                                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-wider">{item.label}</p>
                                                        <p className="text-xs font-bold text-gray-800 truncate">{item.value}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Profile Details - if available */}
                                    {selectedProfile ? (
                                        <>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                                                    <div className="flex items-center gap-3 text-pink-600 mb-4">
                                                        <Award className="h-5 w-5" />
                                                        <p className="text-xs font-black uppercase tracking-widest">Initiation Status</p>
                                                    </div>
                                                    <p className="text-sm font-bold text-gray-800">{selectedProfile.initiated_name || 'Not Initiated'}</p>
                                                    <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Spiritual Name</p>
                                                </div>
                                                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                                                    <div className="flex items-center gap-3 text-purple-600 mb-4">
                                                        <ShieldAlert className="h-5 w-5" />
                                                        <p className="text-xs font-black uppercase tracking-widest">Chanting Rounds</p>
                                                    </div>
                                                    <p className="text-sm font-bold text-gray-800">{selectedProfile.chanting_round || 0} Rounds / Day</p>
                                                    <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Daily Practice</p>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                {[
                                                    { icon: MapPin, label: 'Location', value: selectedProfile.location || 'N/A' },
                                                    { icon: Heart, label: 'Gender', value: selectedProfile.gender || 'N/A' },
                                                    { icon: Briefcase, label: 'Occupation', value: selectedProfile.occupation || 'N/A' },
                                                    { icon: GraduationCap, label: 'Education', value: selectedProfile.education || 'N/A' },
                                                    { icon: Calendar, label: 'Birth Date', value: selectedProfile.date_of_birth ? new Date(selectedProfile.date_of_birth).toLocaleDateString() : 'N/A' },
                                                ].map((item, i) => (
                                                    <div key={i} className="flex items-center gap-4 bg-gray-50/80 p-5 rounded-2xl border border-gray-100">
                                                        <div className="h-10 w-10 bg-white rounded-xl flex items-center justify-center text-gray-300 shadow-sm">
                                                            <item.icon className="h-5 w-5" />
                                                        </div>
                                                        <div className="overflow-hidden">
                                                            <p className="text-[10px] text-gray-400 font-black uppercase tracking-wider">{item.label}</p>
                                                            <p className="text-xs font-bold text-gray-800 truncate">{item.value}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="bg-white p-8 rounded-[2rem] border border-gray-200">
                                                <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-3">Spiritual Statement (Bio)</p>
                                                <p className="text-sm text-gray-600 leading-relaxed italic">"{selectedProfile.bio || 'This devotee has not provided a spiritual bio yet.'}"</p>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="text-center py-10 bg-red-50 rounded-3xl border border-red-100">
                                            <ShieldAlert className="h-8 w-8 text-red-400 mx-auto mb-2" />
                                            <h3 className="font-bold text-red-900 text-sm">No Profile Found</h3>
                                            <p className="text-[10px] text-red-600 mt-1 uppercase font-bold tracking-tighter">Information limited to account basics</p>
                                        </div>
                                    )}

                                    {/* Action Notes - Always show if allowed to move state */}
                                    <div className="bg-amber-50 p-8 rounded-[2rem] border border-amber-100 space-y-4">
                                        <div className="flex items-center gap-3 text-amber-600">
                                            <MessageSquare className="h-5 w-5" />
                                            <p className="text-xs font-black uppercase tracking-widest">Decision Notes</p>
                                        </div>
                                        <textarea
                                            placeholder="Provide a reason if rejecting or special notes..."
                                            className="w-full bg-white border border-amber-200 p-4 rounded-2xl outline-none focus:ring-2 focus:ring-amber-300 font-medium text-sm transition-all"
                                            value={rejectionReason}
                                            onChange={(e) => setRejectionReason(e.target.value)}
                                        />
                                        <p className="text-[10px] text-amber-500 font-medium italic">Reason is visible as feedback if rejected.</p>
                                    </div>
                                </>
                            )}
                        </div>

                        <div className="p-8 bg-white border-t border-gray-100 flex gap-4">
                            <button
                                onClick={() => handleReviewAction('reject')}
                                className="flex-1 py-4 bg-gray-50 text-gray-500 font-black rounded-2xl hover:bg-gray-100 transition-all border border-gray-200 uppercase text-[10px] tracking-widest shadow-inner"
                            >
                                Mark as Rejected
                            </button>
                            <button
                                onClick={() => handleReviewAction('approve')}
                                className="flex-[1.5] py-4 bg-pink-600 text-white font-black rounded-2xl hover:bg-pink-700 hover:-translate-y-1 transition-all shadow-xl shadow-pink-200 flex items-center justify-center gap-2 uppercase text-[10px] tracking-widest"
                            >
                                <CheckCircle className="h-5 w-5" /> Authorize Registration
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
