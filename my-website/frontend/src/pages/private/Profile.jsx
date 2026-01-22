import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { userService } from '../../services/userService';
import { User, MapPin, Calendar, Heart, Share2, Briefcase, GraduationCap, Shield, Image } from 'lucide-react';

export default function Profile() {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            setLoading(true);
            try {
                const targetId = id || user.id || user._id;
                if (targetId) {
                    const data = await userService.getUserProfile(targetId);
                    setProfile(data);
                }
            } catch (error) {
                console.error("Failed to fetch profile", error);
                setProfile(null);
            } finally {
                setLoading(false);
            }
        };

        if (user) {
            fetchProfile();
        }
    }, [id, user]);

    if (loading) return <div className="p-8 text-center text-pink-600">Loading...</div>;
    if (!profile) return <div className="p-8 text-center text-red-500">Profile not found</div>;

    const calculateAge = (dob) => {
        if (!dob) return 28;
        const birthDate = new Date(dob);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
        return age;
    };

    const profileId = profile?.id || profile?._id;
    const loggedInId = user?.id || user?._id;
    const isOwnProfile = !id || id === loggedInId || profileId === loggedInId;

    return (
        <div className="bg-neutral-50 min-h-screen py-10 text-gray-800">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Profile Header */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
                    <div className="h-32 bg-gradient-to-r from-pink-600 to-orange-500 relative">
                        {profile.is_initiated && (
                            <div className="absolute top-4 right-4 bg-white/20 backdrop-blur text-white px-3 py-1 rounded-full text-xs font-bold uppercase flex items-center gap-1">
                                <Shield className="h-3 w-3" /> Initiated Devotee
                            </div>
                        )}
                    </div>
                    <div className="px-8 pb-8">
                        <div className="relative -mt-16 mb-4 flex justify-between items-end">
                            <div className="h-32 w-32 bg-white rounded-full p-2 shadow-lg">
                                <img
                                    src={profile.profile_photo_url || `https://placehold.co/400x400/orange/white?text=${profile.full_name?.[0] || 'U'}`}
                                    alt={profile.full_name}
                                    className="w-full h-full rounded-full object-cover"
                                />
                            </div>
                            <div className="flex gap-3 mb-2">
                                {!isOwnProfile && (
                                    <>
                                        <button className="btn-outline px-4 py-2 text-sm flex items-center gap-2 border-pink-200 text-pink-600 hover:bg-pink-50">
                                            <Heart className="h-4 w-4" /> Shortlist
                                        </button>
                                        <button className="btn-primary px-4 py-2 text-sm bg-pink-600 text-white hover:bg-pink-700 rounded-lg">
                                            Connect Now
                                        </button>
                                    </>
                                )}
                                {isOwnProfile ? (
                                    <button onClick={() => navigate('/profile/edit')} className="btn-outline px-4 py-2 text-sm border-gray-200 text-gray-600 hover:bg-gray-50 rounded-lg">Edit Profile</button>
                                ) : user?.is_admin ? (
                                    <button onClick={() => navigate(`/profile/edit/${profileId}`)} className="btn-outline px-4 py-2 text-sm border-blue-200 text-blue-600 hover:bg-blue-50 rounded-lg">Admin Edit</button>
                                ) : null}
                            </div>
                        </div>

                        <div>
                            <h1 className="text-3xl font-display font-bold text-gray-900">{profile.full_name || 'Anonymous Devotee'}</h1>
                            <div className="flex flex-wrap items-center gap-4 text-gray-600 mt-2">
                                <span className="flex items-center gap-1"><Calendar className="h-4 w-4 text-pink-500" /> {calculateAge(profile.date_of_birth)} Yrs</span>
                                <span className="flex items-center gap-1"><MapPin className="h-4 w-4 text-pink-500" /> {profile.location || 'Location N/A'}</span>
                                <span className="flex items-center gap-1"><Briefcase className="h-4 w-4 text-pink-500" /> {profile.occupation || 'Devotee'}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Left Column */}
                    <div className="md:col-span-2 space-y-6">
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                            <h2 className="font-display font-bold text-xl text-gray-800 mb-4">About Me</h2>
                            <p className="text-gray-600 leading-relaxed">
                                {profile.bio || "No bio added yet. Hare Krishna!"}
                            </p>
                        </div>

                        {/* Image Gallery */}
                        {(profile.gallery_photos || profile.galleryPhotos || []).length > 0 && (
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                                <h2 className="font-display font-bold text-xl text-gray-800 mb-6 flex items-center gap-2">
                                    <Image className="h-5 w-5 text-pink-600" /> Photo Gallery
                                </h2>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                    {(profile.gallery_photos || profile.galleryPhotos).map((url, index) => (
                                        <div key={index} className="aspect-square rounded-xl overflow-hidden border border-gray-100 cursor-pointer hover:scale-[1.02] transition-transform">
                                            <img
                                                src={url}
                                                alt={`Gallery ${index}`}
                                                className="w-full h-full object-cover"
                                                onClick={() => window.open(url, '_blank')}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                            <h2 className="font-display font-bold text-xl text-gray-800 mb-6">Spiritual Details</h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div>
                                    <span className="block text-xs uppercase text-gray-400 font-bold tracking-wider">Initiation Status</span>
                                    <span className="font-medium text-gray-800">{profile.is_initiated ? "Initiated" : "Aspiring"}</span>
                                </div>
                                {profile.is_initiated && (
                                    <>
                                        <div>
                                            <span className="block text-xs uppercase text-gray-400 font-bold tracking-wider">Initiated Name</span>
                                            <span className="font-medium text-gray-800">{profile.initiated_name || "N/A"}</span>
                                        </div>
                                        <div>
                                            <span className="block text-xs uppercase text-gray-400 font-bold tracking-wider">Guru Deva</span>
                                            <span className="font-medium text-gray-800">{profile.guru_name || "N/A"}</span>
                                        </div>
                                    </>
                                )}
                                <div>
                                    <span className="block text-xs uppercase text-gray-400 font-bold tracking-wider">Spiritual Counselor</span>
                                    <span className="font-medium text-gray-800">{profile.counselor_name || "Not Specified"}</span>
                                </div>
                                <div>
                                    <span className="block text-xs uppercase text-gray-400 font-bold tracking-wider">Chanting Rounds</span>
                                    <span className="font-medium text-gray-800">{profile.chanting_round || '0'} Rounds</span>
                                </div>
                                <div>
                                    <span className="block text-xs uppercase text-gray-400 font-bold tracking-wider">Iskcon Center</span>
                                    <span className="font-medium text-gray-800">{profile.center_name || "Not Specified"}</span>
                                </div>
                                <div>
                                    <span className="block text-xs uppercase text-gray-400 font-bold tracking-wider">Center Manager</span>
                                    <span className="font-medium text-gray-800">{profile.center_manager_name || "Not Specified"}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-6">
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                                <GraduationCap className="h-5 w-5 text-pink-600" /> Personal Info
                            </h3>
                            <div className="space-y-4">
                                <div>
                                    <span className="block text-xs uppercase text-gray-400 font-bold">Education</span>
                                    <div className="font-medium text-gray-800">{profile.education || "Not added"}</div>
                                </div>
                                <div>
                                    <span className="block text-xs uppercase text-gray-400 font-bold">Occupation</span>
                                    <div className="font-medium text-gray-800">{profile.occupation || "Not added"}</div>
                                </div>
                                <div>
                                    <span className="block text-xs uppercase text-gray-400 font-bold">Gender</span>
                                    <div className="font-medium text-gray-800 capitalize">{profile.gender || "Not specified"}</div>
                                </div>
                                <div>
                                    <span className="block text-xs uppercase text-gray-400 font-bold">Date of Birth</span>
                                    <div className="font-medium text-gray-800">
                                        {profile.date_of_birth ? new Date(profile.date_of_birth).toLocaleDateString() : "Not specified"}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {(isOwnProfile || user.is_admin) && (
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                                <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                                    <User className="h-5 w-5 text-pink-600" /> Account Security
                                </h3>
                                <div className="space-y-4">
                                    <div>
                                        <span className="block text-xs uppercase text-gray-400 font-bold">Email</span>
                                        <div className="font-medium text-gray-800 break-all">{profile.email || user.email}</div>
                                    </div>
                                    <div>
                                        <span className="block text-xs uppercase text-gray-400 font-bold">Phone Number</span>
                                        <div className="font-medium text-gray-800">{profile.phone_number || profile.phone || "Not added"}</div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
