import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, UserPlus, Eye, Clock, CheckCircle, XCircle, ChevronRight, MessageSquare, Trash2 } from 'lucide-react';
import { userService } from '../../services/userService';
import { useAuth } from '../../context/AuthContext';

const MyMatches = () => {
    const [activeTab, setActiveTab] = useState('interests_received');
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState([]);
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        setLoading(true);
        try {
            let res;
            if (activeTab === 'interests_received') {
                res = await userService.getReceivedInterests();
            } else if (activeTab === 'interests_sent') {
                res = await userService.getSentInterests();
            } else if (activeTab === 'shortlist') {
                res = await userService.getShortlist();
            }
            setData(res || []);
        } catch (error) {
            console.error("Failed to fetch matches data", error);
        } finally {
            setLoading(false);
        }
    };

    const handleRespond = async (id, status) => {
        try {
            await userService.respondToInterest(id, status);
            fetchData();
        } catch (error) {
            console.error("Failed to update interest status", error);
            alert("Failed to update interest status");
        }
    };

    const handleRemoveShortlist = async (id) => {
        try {
            await userService.removeFromShortlist(id);
            fetchData();
        } catch (error) {
            alert("Failed to remove from shortlist");
        }
    };

    const calculateAge = (dob) => {
        if (!dob) return "N/A";
        return new Date().getFullYear() - new Date(dob).getFullYear();
    };

    const ProfileCard = ({ item, type }) => {
        const profile = type === 'shortlist' ? item.target_profile : (activeTab === 'interests_received' ? item.from_profile : item.to_profile);

        if (!profile) return null;

        return (
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 hover:shadow-xl hover:border-pink-100 transition-all duration-500 group animate-pop-in">
                <div className="flex flex-col sm:flex-row gap-6">
                    {/* Avatar */}
                    <div className="relative shrink-0">
                        <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-3xl overflow-hidden border-4 border-white shadow-lg">
                            <img
                                src={profile.profile_photo_url || `https://placehold.co/400x500/orange/white?text=${profile.full_name[0]}`}
                                alt={profile.full_name}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                            />
                        </div>
                        {item.status && (
                            <div className={`absolute -bottom-2 -right-2 px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg border-2 border-white ${item.status === 'accepted' ? 'bg-green-500 text-white' :
                                item.status === 'rejected' ? 'bg-red-500 text-white' :
                                    'bg-amber-500 text-white'
                                }`}>
                                {item.status}
                            </div>
                        )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 space-y-3">
                        <div className="flex items-start justify-between">
                            <div>
                                <h3 className="text-xl font-black text-gray-900 group-hover:text-pink-600 transition-colors uppercase tracking-tight">
                                    {profile.full_name}
                                </h3>
                                <div className="flex items-center gap-3 text-xs font-bold text-gray-400 mt-1">
                                    <span>{calculateAge(profile.date_of_birth)} YRS</span>
                                    <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                                    <span className="capitalize">{profile.gender}</span>
                                </div>
                            </div>
                            <div className="text-[10px] font-black text-gray-300 uppercase tracking-widest bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                                {new Date(item.added_at || item.sent_at || item.created_at).toLocaleDateString()}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 pt-2">
                            <div className="space-y-1">
                                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Profession</p>
                                <p className="text-xs font-bold text-gray-600 truncate">{profile.occupation || 'Devotee'}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Location</p>
                                <p className="text-xs font-bold text-gray-600 truncate">{profile.district_city || 'Vrindavan'}, {profile.state || 'IN'}</p>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-gray-50 flex items-center gap-3 flex-wrap">
                            <button
                                onClick={() => navigate(`/profile/${profile.user_id}`)}
                                className="px-5 py-2.5 bg-gray-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-black transition-all shadow-lg shadow-gray-200"
                            >
                                <Eye className="h-3.5 w-3.5" /> View Full
                            </button>

                            {activeTab === 'interests_received' && item.status === 'sent' && (
                                <>
                                    <button
                                        onClick={() => handleRespond(item.id || item._id, 'accepted')}
                                        className="px-5 py-2.5 bg-pink-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-pink-700 transition-all shadow-lg shadow-pink-100"
                                    >
                                        <CheckCircle className="h-3.5 w-3.5" /> Accept
                                    </button>
                                    <button
                                        onClick={() => handleRespond(item.id || item._id, 'rejected')}
                                        className="px-5 py-2.5 bg-white text-gray-500 border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-gray-50 transition-all"
                                    >
                                        <XCircle className="h-3.5 w-3.5" /> Decline
                                    </button>
                                </>
                            )}

                            {activeTab === 'shortlist' && (
                                <button
                                    onClick={() => handleRemoveShortlist(item.id || item._id)}
                                    className="px-5 py-2.5 bg-red-50 text-red-600 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-red-600 hover:text-white transition-all ml-auto"
                                >
                                    <Trash2 className="h-3.5 w-3.5" /> Remove
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-[#FDF8F8] pb-20">
            {/* Header Area */}
            <div className="bg-white border-b border-gray-100 px-6 sm:px-10 lg:px-20 py-10">
                <div className="max-w-7xl mx-auto space-y-1">
                    <h1 className="text-4xl font-display font-black text-gray-900 tracking-tight flex items-center gap-4">
                        My Matches <span className="h-2 w-2 bg-pink-500 rounded-full animate-pulse"></span>
                    </h1>
                    <p className="text-gray-400 font-bold uppercase tracking-[4px] text-[10px]">Interests & Shortlisted Profiles</p>

                    {/* Tabs */}
                    <div className="flex items-center gap-2 overflow-x-auto pt-8 no-scrollbar">
                        {[
                            { id: 'interests_received', label: 'Received', icon: <Heart className="h-3.5 w-3.5" /> },
                            { id: 'interests_sent', label: 'Sent', icon: <MessageSquare className="h-3.5 w-3.5" /> },
                            { id: 'shortlist', label: 'Shortlist', icon: <UserPlus className="h-3.5 w-3.5" /> }
                        ].map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-3 transition-all shrink-0 ${activeTab === tab.id
                                    ? 'bg-pink-600 text-white shadow-xl shadow-pink-100'
                                    : 'bg-gray-50 text-gray-400 border border-gray-100 hover:bg-white hover:text-gray-600'
                                    }`}
                            >
                                {tab.icon} {tab.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Content Area */}
            <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-20 py-12">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <div className="animate-spin h-10 w-10 border-2 border-pink-500 border-t-transparent rounded-full"></div>
                        <p className="mt-4 text-[10px] font-black text-pink-600 uppercase tracking-widest">Loading Profiles...</p>
                    </div>
                ) : data.length > 0 ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {data.map(item => (
                            <ProfileCard key={item.id || item._id} item={item} type={activeTab} />
                        ))}
                    </div>
                ) : (
                    <div className="bg-white rounded-[3rem] p-20 text-center border-2 border-dashed border-gray-100 max-w-2xl mx-auto">
                        <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Clock className="h-8 w-8 text-gray-200" />
                        </div>
                        <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight mb-2">Nothing to show yet</h3>
                        <p className="text-gray-400 text-sm font-medium">Keep exploring profiles in matchmaking to find your perfect devotee match!</p>
                        <button
                            onClick={() => navigate('/matchmaking')}
                            className="mt-8 px-10 py-4 bg-pink-100 text-pink-600 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-pink-600 hover:text-white transition-all shadow-lg shadow-pink-50"
                        >
                            Explore Matchmaking
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyMatches;
