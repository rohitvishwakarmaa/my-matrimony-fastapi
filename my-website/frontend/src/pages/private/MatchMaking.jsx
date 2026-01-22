import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { userService } from '../../services/userService';
import { centerService } from '../../services/centerService';
import { useAuth } from '../../context/AuthContext';
import {
    Search, Filter, Heart, UserPlus, MapPin, User, Eye,
    X, Lock, CheckCircle, Info, Calendar, Ruler, Users,
    Briefcase, GraduationCap, Globe, Compass
} from 'lucide-react';

const LoginPromptModal = ({ isOpen, onClose }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
            <div className="bg-white rounded-3xl p-8 max-w-sm w-full relative z-10 shadow-2xl animate-pop-in text-center">
                <div className="w-20 h-20 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Info className="h-10 w-10 text-pink-600" />
                </div>
                <h3 className="text-2xl font-display font-bold text-gray-900 mb-2">Please Login</h3>
                <p className="text-gray-600 mb-8">You need to login to send interest or view full profile details.</p>
                <div className="space-y-3">
                    <Link
                        to="/login"
                        className="block w-full py-4 bg-pink-600 text-white font-bold rounded-2xl hover:bg-pink-700 transition-colors"
                    >
                        Login
                    </Link>
                    <button
                        onClick={onClose}
                        className="block w-full py-4 text-gray-500 font-bold hover:bg-gray-50 rounded-2xl transition-colors"
                    >
                        Maybe Later
                    </button>
                </div>
            </div>
        </div>
    );
};

const Navigation2 = (props) => (
    <svg
        {...props}
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <polygon points="3 11 22 2 13 21 11 13 3 11" />
    </svg>
);

export default function MatchMaking() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuth();

    const [profiles, setProfiles] = useState([]);
    const [centers, setCenters] = useState([]);
    const [shortlistIds, setShortlistIds] = useState(new Set());
    const [interestSentIds, setInterestSentIds] = useState(new Set());
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

    const [filters, setFilters] = useState({
        gender: searchParams.get('gender') || '',
        min_age: searchParams.get('min_age') || '18',
        max_age: searchParams.get('max_age') || '70',
        min_height: searchParams.get('min_height') || '',
        max_height: searchParams.get('max_height') || '',
        marital_status: searchParams.get('marital_status') || '',
        religion: searchParams.get('religion') || '',
        caste: searchParams.get('caste') || '',
        country: searchParams.get('country') || '',
        state: searchParams.get('state') || '',
        district_city: searchParams.get('district_city') || '',
        education: searchParams.get('education') || '',
        occupation: searchParams.get('occupation') || '',
        manglik_status: searchParams.get('manglik_status') || '',
        is_initiated: searchParams.get('is_initiated') === null ? null : searchParams.get('is_initiated') === 'true',
        is_connected_with_iskcon: searchParams.get('is_connected_with_iskcon') === null ? null : searchParams.get('is_connected_with_iskcon') === 'true',
        center_name: searchParams.get('center_name') || '',
    });

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError(null);
            try {
                const cleanParams = {};
                Object.entries(filters).forEach(([key, value]) => {
                    if (value !== '' && value !== null) {
                        cleanParams[key] = value;
                    }
                });

                let profilesData = [];
                let centersData = [];
                let shortlistData = [];
                let interestsData = [];

                try {
                    const results = await Promise.allSettled([
                        userService.searchProfiles(cleanParams),
                        centerService.getAllCenters(),
                        isAuthenticated ? userService.getShortlist() : Promise.resolve([]),
                        isAuthenticated ? userService.getSentInterests() : Promise.resolve([])
                    ]);

                    if (results[0].status === 'fulfilled') profilesData = results[0].value;
                    else throw results[0].reason;

                    if (results[1].status === 'fulfilled') centersData = results[1].value;
                    if (results[2].status === 'fulfilled') shortlistData = results[2].value;
                    if (results[3].status === 'fulfilled') interestsData = results[3].value;

                } catch (err) {
                    console.error("Critical fetch failed", err);
                    throw err;
                }

                setProfiles(profilesData);
                setCenters(centersData.map(c => c.name));
                if (isAuthenticated) {
                    // Use target_user_id from backend response
                    setShortlistIds(new Set(shortlistData.map(item => item.target_user_id)));
                    setInterestSentIds(new Set(interestsData.map(item => item.to_user_id)));
                }
            } catch (error) {
                console.error("Failed to fetch matches", error);
                if (error.response?.status === 403) {
                    setError('PENDING_APPROVAL');
                } else {
                    setError('FETCH_ERROR');
                }
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [filters]);

    const handleAction = (cb, id) => {
        if (!isAuthenticated) {
            setShowLoginModal(true);
            return;
        }
        cb(id);
    };

    const handleInterest = async (id) => {
        try {
            if (interestSentIds.has(id)) {
                alert("Interest already expressed");
                return;
            }
            await userService.sendInterest({ to_user_id: id, message: "Interested in your profile" });
            setInterestSentIds(prev => new Set([...prev, id]));
            alert(`Interest sent successfully!`);
        } catch (error) {
            alert(error.response?.data?.detail || "Failed to send interest");
        }
    };

    const handleShortlist = async (id) => {
        try {
            if (shortlistIds.has(id)) {
                // Should we remove? User just said "button does not save", implying they want it to toggle or just save.
                // Let's implement toggle for better UX.
                // But the backend remove needs the SHORTLIST ID, not target user ID.
                // So let's just keep "Add" for now to fix the core issue, or fetch full shortlist objects.
                alert("Already in shortlist");
                return;
            }
            await userService.addToShortlist({ target_user_id: id });
            setShortlistIds(prev => new Set([...prev, id]));
            alert(`Profile added to shortlist.`);
        } catch (error) {
            alert(error.response?.data?.detail || "Failed to add to shortlist");
        }
    };

    const calculateAge = (dob) => {
        if (!dob) return "N/A";
        return new Date().getFullYear() - new Date(dob).getFullYear();
    };

    return (
        <div className="min-h-screen bg-[#FDF8F8] flex flex-col lg:flex-row relative">
            <LoginPromptModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />

            {/* Mobile Filter Toggle */}
            <div className="lg:hidden sticky top-16 z-30 bg-white/80 backdrop-blur-md border-b border-gray-100 p-4 flex justify-between items-center px-6">
                <div className="flex items-center gap-2">
                    <div className="bg-pink-100 p-2 rounded-lg">
                        <Filter className="h-5 w-5 text-pink-600" />
                    </div>
                    <span className="font-display font-bold text-gray-900">Filters</span>
                </div>
                <button
                    onClick={() => setMobileFiltersOpen(true)}
                    className="flex items-center gap-2 bg-pink-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-lg shadow-pink-200"
                >
                    <Search className="h-4 w-4" /> Refine
                </button>
            </div>

            {/* Overlay for mobile filters */}
            {mobileFiltersOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setMobileFiltersOpen(false)}></div>
                    <div className="absolute left-0 top-0 bottom-0 w-[300px] bg-white shadow-2xl animate-slide-right flex flex-col">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-pink-600 text-white">
                            <div className="flex items-center gap-2">
                                <Filter className="h-5 w-5" />
                                <span className="font-bold tracking-widest uppercase text-sm">Refine Results</span>
                            </div>
                            <button onClick={() => setMobileFiltersOpen(false)} className="p-1 hover:bg-white/20 rounded-lg">
                                <X className="h-6 w-6" />
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-6">
                            <SidebarContent filters={filters} setFilters={setFilters} />
                        </div>
                    </div>
                </div>
            )}

            {/* Desktop Sidebar Filters */}
            <aside className="hidden lg:block w-[320px] bg-white p-6 border-r border-gray-100 overflow-y-auto h-screen sticky top-0 md:top-20">
                <div className="bg-pink-600 text-white p-4 rounded-t-2xl flex items-center gap-2 shadow-lg shadow-pink-100">
                    <Filter className="h-4 w-4" />
                    <span className="font-bold text-xs tracking-widest uppercase">Search Filters</span>
                </div>
                <div className="border border-gray-100 p-6 rounded-b-2xl bg-white shadow-sm">
                    <SidebarContent filters={filters} setFilters={setFilters} />
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto w-full">
                <div className="mb-8 lg:mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <span className="bg-pink-100 text-pink-600 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">Discover</span>
                            <div className="h-1 w-12 bg-pink-200 rounded-full"></div>
                        </div>
                        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-black text-gray-900 leading-tight">
                            Perfect <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-orange-500">Matches</span>
                        </h1>
                        <p className="text-sm sm:text-base text-gray-500 font-medium mt-2">Showing <span className="text-pink-600 font-bold">{profiles.length}</span> verified profiles for you</p>
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <div className="flex-1 md:flex-none flex items-center gap-3 bg-white px-5 py-3 rounded-2xl border border-gray-100 shadow-sm group hover:border-pink-200 transition-all">
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Sort:</span>
                            <select className="text-xs font-bold text-gray-700 bg-transparent outline-none cursor-pointer">
                                <option>Most Recent</option>
                                <option>Age (Low to High)</option>
                                <option>Initiated First</option>
                            </select>
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-32">
                        <div className="relative">
                            <div className="animate-spin h-20 w-20 border-[3px] border-pink-500 border-t-transparent rounded-full shadow-xl"></div>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <Heart className="h-6 w-6 text-pink-500 animate-pulse" />
                            </div>
                        </div>
                        <p className="text-pink-600 font-black mt-8 text-sm tracking-[4px] uppercase animate-pulse">Scanning the universe...</p>
                    </div>
                ) : error === 'PENDING_APPROVAL' ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center animate-pop-in">
                        <div className="bg-gradient-to-br from-amber-50 to-orange-50 w-24 h-24 rounded-full flex items-center justify-center mb-6 shadow-xl">
                            <Lock className="h-10 w-10 text-amber-500" />
                        </div>
                        <h3 className="text-2xl font-display font-black text-gray-900 mb-3">Approval Required</h3>
                        <p className="text-gray-500 max-w-sm mx-auto font-medium">
                            Your profile is currently under review. Once approved by our team, you'll be able to explore and connect with other devotees.
                        </p>
                        <Link to="/profile" className="mt-8 px-10 py-4 bg-amber-600 text-white rounded-2xl font-black text-xs uppercase tracking-[3px] hover:bg-amber-700 transition-all duration-300 shadow-lg shadow-amber-200">
                            Complete Your Profile
                        </Link>
                    </div>
                ) : error === 'FETCH_ERROR' ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <div className="bg-red-50 w-24 h-24 rounded-full flex items-center justify-center mb-6">
                            <X className="h-10 w-10 text-red-500" />
                        </div>
                        <h3 className="text-2xl font-display font-black text-gray-900 mb-3">Oops! Something went wrong</h3>
                        <p className="text-gray-500 max-w-sm mx-auto font-medium">We encountered an error while fetching profiles. Please try again later.</p>
                    </div>
                ) : profiles.length > 0 ? (
                    <div className="grid gap-8">
                        {profiles.map(profile => (
                            <div key={profile.id || profile._id} className="bg-white rounded-[2rem] sm:rounded-[3rem] shadow-xl shadow-gray-200/40 border border-white/50 overflow-hidden hover:shadow-2xl transition-all duration-700 group relative">
                                <div className="flex flex-col md:flex-row">
                                    {/* Profile Image */}
                                    <div className="w-full md:w-[320px] lg:w-[380px] h-[350px] sm:h-[400px] md:h-auto relative overflow-hidden shrink-0">
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent z-10 opacity-60 group-hover:opacity-40 transition-opacity"></div>
                                        <img
                                            src={profile.profile_photo_url || `https://placehold.co/400x500/orange/white?text=${profile.full_name ? profile.full_name[0] : 'U'}`}
                                            alt={profile.full_name}
                                            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                                            onError={(e) => { e.target.src = `https://placehold.co/400x500/orange/white?text=${profile.full_name ? profile.full_name[0] : 'U'}` }}
                                        />

                                        {!isAuthenticated && (
                                            <div className="absolute inset-0 bg-white/5 backdrop-blur-[6px] z-20 flex flex-col items-center justify-center p-6 text-center">
                                                <div className="bg-white/20 backdrop-blur-md p-4 rounded-full mb-3 border border-white/30">
                                                    <Lock className="h-6 w-6 text-white" />
                                                </div>
                                                <p className="text-white text-xs font-black uppercase tracking-[2px] drop-shadow-lg">Login to See Full Face</p>
                                            </div>
                                        )}

                                        {profile.is_initiated && (
                                            <div className="absolute top-6 left-6 z-30 bg-pink-600/90 backdrop-blur-md text-white text-[9px] px-4 py-2 rounded-full font-black uppercase tracking-[2px] shadow-2xl flex items-center gap-1.5 border border-white/20">
                                                <CheckCircle className="h-3 w-3" /> Initiated
                                            </div>
                                        )}

                                        <div className="absolute bottom-6 left-8 z-30 md:hidden">
                                            <h3 className="text-3xl font-display font-black text-white drop-shadow-2xl flex items-center gap-2">
                                                {profile.full_name}
                                                <span className="text-lg bg-white/20 backdrop-blur-md px-3 py-1 rounded-xl border border-white/30">{calculateAge(profile.date_of_birth)}</span>
                                            </h3>
                                        </div>
                                    </div>

                                    {/* Profile Details */}
                                    <div className="flex-1 p-6 sm:p-10 lg:p-12 flex flex-col justify-between bg-gradient-to-br from-white to-[#FFF9F9]">
                                        <div className="relative">
                                            <div className="hidden md:flex flex-col mb-8">
                                                <div className="flex items-center gap-4 mb-1">
                                                    <h3 className="text-2xl sm:text-3xl lg:text-4xl font-display font-black text-gray-900 group-hover:text-pink-600 transition-colors duration-500">
                                                        {profile.gender === 'female' ? 'Ms.' : 'Mr.'} {profile.full_name}
                                                    </h3>
                                                    <span className="bg-pink-50 text-pink-600 font-black text-sm px-4 py-1.5 rounded-2xl border border-pink-100/50">
                                                        {calculateAge(profile.date_of_birth)} Years
                                                    </span>
                                                </div>
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-[4px]">ID: {profile.id?.slice(-8).toUpperCase() || profile._id?.slice(-8).toUpperCase()}</p>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                                                <DetailItem icon={<Users className="h-4 w-4" />} label="Age / Height" value={`${calculateAge(profile.date_of_birth)} Yrs, ${profile.height || 'N/A'}`} isAuth={true} />
                                                <DetailItem icon={<Globe className="h-4 w-4" />} label="Religion" value={profile.religion || 'Hindu'} isAuth={true} />
                                                <DetailItem icon={<Briefcase className="h-4 w-4" />} label="Profession" value={profile.occupation} isAuth={isAuthenticated} />
                                                <DetailItem icon={<MapPin className="h-4 w-4" />} label="Location" value={profile.location || `${profile.district_city || ''}, ${profile.state || ''}`} isAuth={isAuthenticated} />
                                                <DetailItem icon={<GraduationCap className="h-4 w-4" />} label="Education" value={profile.education} isAuth={isAuthenticated} />
                                                <DetailItem icon={<Compass className="h-4 w-4" />} label="Income" value={profile.annual_income} isAuth={isAuthenticated} />
                                            </div>

                                            <div className="mt-8 p-5 bg-pink-50/50 rounded-[2rem] border border-pink-100/30 flex items-center justify-between">
                                                <div className="flex items-center gap-4">
                                                    <div className="p-2.5 bg-white rounded-2xl shadow-sm border border-pink-100/50">
                                                        <Compass className="h-5 w-5 text-pink-500" />
                                                    </div>
                                                    <div>
                                                        <p className="text-[9px] font-black text-pink-400 uppercase tracking-widest">Astro Sign</p>
                                                        <p className="text-xs font-bold text-gray-700">{profile.manglik_status || 'Not Specified'}</p>
                                                    </div>
                                                </div>
                                                <div className="w-px h-10 bg-pink-100 mx-4 hidden sm:block"></div>
                                                <div className="flex items-center gap-4">
                                                    <div className="p-2.5 bg-white rounded-2xl shadow-sm border border-pink-100/50">
                                                        <Globe className="h-5 w-5 text-pink-500" />
                                                    </div>
                                                    <div>
                                                        <p className="text-[9px] font-black text-pink-400 uppercase tracking-widest">Hometown</p>
                                                        <p className="text-xs font-bold text-gray-700">{profile.district_city || 'Vrindavan'}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="flex flex-col sm:flex-row gap-4 mt-10">
                                            <button
                                                onClick={() => handleAction(handleInterest, profile.user_id)}
                                                disabled={interestSentIds.has(profile.user_id)}
                                                className={`flex-1 px-8 py-4 text-white rounded-2xl font-black text-xs uppercase tracking-[2px] flex items-center justify-center gap-3 transition-all duration-300 shadow-xl ${interestSentIds.has(profile.user_id)
                                                    ? 'bg-gray-400 cursor-not-allowed shadow-none'
                                                    : 'bg-pink-600 hover:bg-pink-700 hover:-translate-y-1 shadow-pink-200'}`}
                                            >
                                                <Heart className={`h-5 w-5 ${interestSentIds.has(profile.user_id) ? 'fill-white' : 'fill-current'}`} />
                                                {interestSentIds.has(profile.user_id) ? 'Interest Sent' : 'Express Interest'}
                                            </button>
                                            <div className="flex gap-4 flex-1">
                                                <button
                                                    onClick={() => handleAction(handleShortlist, profile.user_id)}
                                                    className={`flex-1 px-6 py-4 border-2 rounded-2xl font-black text-xs uppercase tracking-[2px] flex items-center justify-center gap-3 transition-all duration-300 ${shortlistIds.has(profile.user_id)
                                                        ? 'bg-pink-600 border-pink-600 text-white shadow-lg shadow-pink-100'
                                                        : 'bg-white border-pink-50 text-pink-600 hover:bg-pink-50 hover:border-pink-100'}`}
                                                >
                                                    {shortlistIds.has(profile.user_id) ? <CheckCircle className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
                                                    {shortlistIds.has(profile.user_id) ? 'Saved' : 'Save'}
                                                </button>
                                                <button
                                                    onClick={() => handleAction((uid) => navigate(`/profile/${uid}`), profile.user_id)}
                                                    className="flex-1 px-6 py-4 bg-white border-2 border-gray-100 text-gray-700 rounded-2xl font-black text-xs uppercase tracking-[2px] flex items-center justify-center gap-3 hover:border-pink-200 hover:text-pink-600 transition-all duration-300 shadow-sm"
                                                >
                                                    <Eye className="h-4 w-4" /> View Full
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    /* Empty State */
                    <div className="text-center py-32 bg-white rounded-[3rem] border-2 border-dashed border-pink-100 flex flex-col items-center animate-pop-in">
                        <div className="bg-gradient-to-br from-pink-50 to-orange-50 w-24 h-24 rounded-full flex items-center justify-center mb-6 shadow-inner">
                            <Search className="h-10 w-10 text-pink-200" />
                        </div>
                        <h3 className="text-2xl font-display font-black text-gray-900 mb-3">No Profiles Found</h3>
                        <p className="text-gray-500 max-w-sm mx-auto font-medium">We couldn't find any profiles matching your search criteria. Try loosening your filters!</p>
                        <button
                            onClick={() => setFilters({ ...filters, gender: '' })}
                            className="mt-8 px-10 py-4 bg-pink-100 text-pink-600 rounded-2xl font-black text-xs uppercase tracking-[3px] hover:bg-pink-600 hover:text-white transition-all duration-300"
                        >
                            Reset Explore
                        </button>
                    </div>
                )}
            </main>
        </div>
    );
}

const DetailItem = ({ icon, label, value, isAuth, capitalize }) => (
    <div className="flex flex-col gap-2 relative">
        <div className="flex items-center gap-2 text-gray-400">
            <div className="text-pink-400">{icon}</div>
            <span className="font-black uppercase tracking-[2px] text-[10px]">{label}</span>
        </div>
        <div className="pl-6">
            <span className={`text-sm font-bold block ${!isAuth ? 'text-pink-200 italic' : 'text-gray-700'} ${capitalize ? 'capitalize' : ''}`}>
                {isAuth ? (value || 'N/A') : 'Login to view'}
            </span>
        </div>
    </div>
);

const SidebarContent = ({ filters, setFilters }) => (
    <div className="space-y-4">
        {/* Gender Selection */}
        <div className="space-y-2">
            <label className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-[2px]">
                <Users className="h-3.5 w-3.5 text-pink-500" /> Looking For
            </label>
            <div className="grid grid-cols-2 gap-2 p-1 bg-gray-50 rounded-2xl border border-gray-100 shadow-inner">
                <button
                    onClick={() => setFilters({ ...filters, gender: 'female' })}
                    className={`py-2 text-[10px] font-black uppercase rounded-xl transition-all duration-300 ${filters.gender === 'female' ? 'bg-white text-pink-600 shadow-md border border-pink-100' : 'text-gray-400 hover:text-gray-600'}`}
                >
                    Bride
                </button>
                <button
                    onClick={() => setFilters({ ...filters, gender: 'male' })}
                    className={`py-2 text-[10px] font-black uppercase rounded-xl transition-all duration-300 ${filters.gender === 'male' ? 'bg-white text-pink-600 shadow-md border border-pink-100' : 'text-gray-400 hover:text-gray-600'}`}
                >
                    Groom
                </button>
            </div>
        </div>

        {/* Age Range */}
        <div className="space-y-2">
            <label className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-[2px]">
                <Calendar className="h-3.5 w-3.5 text-pink-500" /> Age Range
            </label>
            <div className="flex items-center gap-2">
                <select
                    className="flex-1 text-[11px] font-bold border-gray-100 bg-white rounded-xl p-3 focus:ring-1 focus:ring-pink-200 outline-none shadow-sm transition-all"
                    value={filters.min_age}
                    onChange={e => setFilters({ ...filters, min_age: e.target.value })}
                >
                    {[...Array(53)].map((_, i) => <option key={i} value={i + 18}>{i + 18} Yrs</option>)}
                </select>
                <span className="text-gray-300 font-bold">-</span>
                <select
                    className="flex-1 text-[11px] font-bold border-gray-100 bg-white rounded-xl p-3 focus:ring-1 focus:ring-pink-200 outline-none shadow-sm transition-all"
                    value={filters.max_age}
                    onChange={e => setFilters({ ...filters, max_age: e.target.value })}
                >
                    {[...Array(53)].map((_, i) => <option key={i} value={i + 18}>{i + 18} Yrs</option>)}
                </select>
            </div>
        </div>

        {/* Height */}
        <div className="space-y-2">
            <label className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-[2px]">
                <Ruler className="h-3.5 w-3.5 text-pink-500" /> Height
            </label>
            <div className="flex items-center gap-2">
                <select className="flex-1 text-[11px] font-bold border-gray-100 bg-white rounded-xl p-3 shadow-sm outline-none focus:border-pink-200" value={filters.min_height} onChange={e => setFilters({ ...filters, min_height: e.target.value })}>
                    <option value="">Min</option>
                    {[...Array(30)].map((_, i) => {
                        const feet = Math.floor((i + 48) / 12);
                        const inches = (i + 48) % 12;
                        return <option key={i} value={`${feet}ft ${inches}in`}>{feet}' {inches}"</option>
                    })}
                </select>
                <select className="flex-1 text-[11px] font-bold border-gray-100 bg-white rounded-xl p-3 shadow-sm outline-none focus:border-pink-200" value={filters.max_height} onChange={e => setFilters({ ...filters, max_height: e.target.value })}>
                    <option value="">Max</option>
                    {[...Array(30)].map((_, i) => {
                        const feet = Math.floor((i + 48) / 12);
                        const inches = (i + 48) % 12;
                        return <option key={i} value={`${feet}ft ${inches}in`}>{feet}' {inches}"</option>
                    })}
                </select>
            </div>
        </div>

        {/* Marital Status */}
        <SelectFilter
            label="Marital Status"
            icon={<Users className="h-3.5 w-3.5 text-pink-500" />}
            value={filters.marital_status}
            onChange={v => setFilters({ ...filters, marital_status: v })}
            options={[
                { label: 'Never Married', value: 'never_married' },
                { label: 'Divorced', value: 'divorced' },
                { label: 'Widowed', value: 'widowed' },
                { label: 'Awaiting Divorce', value: 'awaiting_divorce' }
            ]}
        />

        {/* Religion & Caste */}
        <div className="grid grid-cols-2 gap-3">
            <SelectFilter
                label="Religion"
                icon={<Globe className="h-3.5 w-3.5 text-pink-500" />}
                value={filters.religion}
                onChange={v => setFilters({ ...filters, religion: v })}
                options={[{ label: 'Hindu', value: 'hindu' }]}
            />
            <SelectFilter
                label="Caste"
                icon={<Compass className="h-3.5 w-3.5 text-pink-500" />}
                value={filters.caste}
                onChange={v => setFilters({ ...filters, caste: v })}
                options={[
                    { label: 'Brahmin', value: 'brahmin' },
                    { label: 'Kshatriya', value: 'kshatriya' },
                    { label: 'Vaishya', value: 'vaishya' },
                    { label: 'Others', value: 'others' }
                ]}
            />
        </div>

        {/* Geography */}
        <div className="space-y-4 pt-2 border-t border-gray-50">
            <FilterInput icon={<Globe className="h-3 w-3" />} label="Country" placeholder="India" value={filters.country} onChange={v => setFilters({ ...filters, country: v })} />
            <FilterInput icon={<MapPin className="h-3 w-3" />} label="State" placeholder="Madhya Pradesh" value={filters.state} onChange={v => setFilters({ ...filters, state: v })} />
            <FilterInput icon={<Navigation2 className="h-3 w-3" />} label="District/City" placeholder="Indore" value={filters.district_city} onChange={v => setFilters({ ...filters, district_city: v })} />
            <FilterInput icon={<MapPin className="h-3 w-3" />} label="Center Name" placeholder="ISKCON Indore" value={filters.center_name} onChange={v => setFilters({ ...filters, center_name: v })} />
        </div>

        {/* Professional Details */}
        <div className="grid grid-cols-1 gap-3 pt-2 border-t border-gray-50">
            <SelectFilter
                label="Education"
                icon={<GraduationCap className="h-3.5 w-3.5 text-pink-500" />}
                value={filters.education}
                onChange={v => setFilters({ ...filters, education: v })}
                options={[
                    { label: 'Bachelors', value: 'Bachelors' },
                    { label: 'Masters', value: 'Masters' },
                    { label: 'Doctorate', value: 'Doctorate' },
                    { label: 'Others', value: 'Others' }
                ]}
            />
            <SelectFilter
                label="Profession"
                icon={<Briefcase className="h-3.5 w-3.5 text-pink-500" />}
                value={filters.occupation}
                onChange={v => setFilters({ ...filters, occupation: v })}
                options={[
                    { label: 'Software Professional', value: 'Software Engineer' },
                    { label: 'Medical Professional', value: 'Doctor' },
                    { label: 'Education Professional', value: 'Teacher' },
                    { label: 'Business', value: 'Business' }
                ]}
            />
        </div>

        {/* Misc Filters */}
        <div className="space-y-3 pt-2 border-t border-gray-50">
            <SelectFilter
                label="Profile Percentage"
                icon={<Info className="h-3.5 w-3.5 text-pink-500" />}
                value={""}
                onChange={() => { }}
                options={[
                    { label: 'All', value: 'all' },
                    { label: 'Above 80%', value: '80' },
                    { label: 'Above 50%', value: '50' }
                ]}
            />
            <SelectFilter
                label="Is Initiated"
                icon={<CheckCircle className="h-3.5 w-3.5 text-pink-500" />}
                value={filters.is_initiated === null ? '' : filters.is_initiated.toString()}
                onChange={v => setFilters({ ...filters, is_initiated: v === '' ? null : v === 'true' })}
                options={[
                    { label: 'Yes', value: 'true' },
                    { label: 'No', value: 'false' }
                ]}
            />
            <SelectFilter
                label="Manglik Status"
                icon={<Compass className="h-3.5 w-3.5 text-pink-500" />}
                value={filters.manglik_status}
                onChange={v => setFilters({ ...filters, manglik_status: v })}
                options={[
                    { label: 'Manglik', value: 'manglik' },
                    { label: 'Non-Manglik', value: 'non_manglik' },
                    { label: 'Anshik Manglik', value: 'anshik' }
                ]}
            />
            <SelectFilter
                label="Already Connected with ISKCON"
                icon={<CheckCircle className="h-3.5 w-3.5 text-pink-500" />}
                value={filters.is_connected_with_iskcon === null ? '' : filters.is_connected_with_iskcon.toString()}
                onChange={v => setFilters({ ...filters, is_connected_with_iskcon: v === '' ? null : v === 'true' })}
                options={[
                    { label: 'Yes', value: 'true' },
                    { label: 'No', value: 'false' }
                ]}
            />
        </div>

        <button
            onClick={() => setFilters({
                gender: '',
                min_age: '18',
                max_age: '70',
                min_height: '',
                max_height: '',
                marital_status: '',
                religion: '',
                caste: '',
                country: '',
                state: '',
                district_city: '',
                education: '',
                occupation: '',
                manglik_status: '',
                is_initiated: null,
                is_connected_with_iskcon: null,
                center_name: '',
            })}
            className="w-full py-4 text-[11px] font-black text-pink-600 uppercase tracking-[3px] bg-pink-50 hover:bg-pink-600 hover:text-white rounded-2xl transition-all duration-500 mt-6 shadow-sm border border-pink-100/50"
        >
            Clear All Filters
        </button>
    </div>
);

const SelectFilter = ({ label, icon, value, onChange, options }) => (
    <div className="space-y-1.5">
        <label className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-[2px] ml-1">
            {icon} {label}
        </label>
        <select
            className="w-full text-[11px] font-bold text-gray-700 bg-white border border-gray-100 rounded-xl p-3 outline-none focus:border-pink-200 shadow-sm transition-all"
            value={value}
            onChange={e => onChange(e.target.value)}
        >
            <option value="">-- select --</option>
            {options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
    </div>
);

const FilterInput = ({ icon, label, placeholder, value, onChange }) => (
    <div className="space-y-1.5 focus-within:transform focus-within:translate-x-1 transition-all">
        <label className="text-[10px] font-black text-gray-400 uppercase tracking-[2px] ml-1 flex items-center gap-2">
            {icon} {label}
        </label>
        <div className="relative">
            <input
                type="text"
                placeholder={placeholder}
                className="w-full text-[11px] bg-gray-50 border border-gray-100 rounded-xl p-3 outline-none focus:bg-white focus:border-pink-200 transition-all font-bold text-gray-700 shadow-sm"
                value={value}
                onChange={e => onChange(e.target.value)}
            />
        </div>
    </div>
);



