import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { userService } from '../../services/userService';
import { MOCK_CENTERS } from '../../services/mockData';
import { User, MapPin, Briefcase, Heart, Loader, ArrowLeft, Image, X } from 'lucide-react';

export default function EditProfile() {
    const { id: paramId } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [loading, setLoading] = useState(true);

    const targetUserId = paramId || user?.id || user?._id;

    const [formData, setFormData] = useState({
        profilePhoto: '',
        fullName: '',
        dob: '',
        gender: '',
        bio: '',
        initiated: 'no',
        initiatedName: '',
        chantingRounds: '0',
        guruName: '',
        counselorName: '',
        centerName: '',
        centerManager: '',
        education: '',
        occupation: '',
        location: '',
        galleryPhotos: []
    });

    useEffect(() => {
        const fetchProfile = async () => {
            if (!targetUserId) {
                setLoading(false);
                return;
            }
            try {
                const profile = await userService.getUserProfile(targetUserId);
                setFormData({
                    profilePhoto: profile.profile_photo_url || '',
                    fullName: profile.full_name || '',
                    dob: profile.date_of_birth ? new Date(profile.date_of_birth).toISOString().split('T')[0] : '',
                    gender: profile.gender || '',
                    bio: profile.bio || '',
                    initiated: profile.is_initiated ? 'yes' : 'no',
                    initiatedName: profile.initiated_name || '',
                    chantingRounds: profile.chanting_round?.toString() || '0',
                    guruName: profile.guru_name || '',
                    counselorName: profile.counselor_name || '',
                    centerName: profile.center_name || '',
                    centerManager: profile.center_manager_name || '',
                    education: profile.education || '',
                    occupation: profile.occupation || '',
                    location: profile.location || '',
                    galleryPhotos: profile.gallery_photos || []
                });
            } catch (error) {
                console.error("Failed to fetch profile", error);
            } finally {
                setLoading(false);
            }
        };

        if (user) {
            fetchProfile();
        }
    }, [targetUserId, user]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const profileData = {
                full_name: formData.fullName || null,
                profile_photo_url: formData.profilePhoto || null,
                bio: formData.bio || null,
                date_of_birth: formData.dob || null,
                gender: formData.gender || null,
                is_initiated: formData.initiated === 'yes',
                initiated_name: formData.initiatedName || null,
                chanting_round: parseInt(formData.chantingRounds) || 0,
                guru_name: formData.guruName || null,
                counselor_name: formData.counselorName || null,
                center_name: formData.centerName || null,
                center_manager_name: formData.centerManager || null,
                education: formData.education || null,
                occupation: formData.occupation || null,
                location: formData.location || null,
                gallery_photos: formData.galleryPhotos || []
            };

            await userService.updateProfile(targetUserId, profileData);
            alert("✅ Profile updated successfully!");
            navigate(paramId ? `/profile/${paramId}` : '/profile');
        } catch (error) {
            console.error('Profile update failed', error);
            const detail = error.response?.data?.detail;
            const message = typeof detail === 'string' ? detail : JSON.stringify(detail);
            alert(`❌ Update failed: ${message || "Please check all fields."}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) return <div className="p-8 text-center">Loading profile...</div>;

    return (
        <div className="bg-neutral-50 min-h-screen py-10 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="bg-white px-8 py-6 border-b border-gray-100 flex items-center gap-4">
                    <button onClick={() => navigate('/profile')} className="text-gray-500 hover:text-gray-700">
                        <ArrowLeft className="h-5 w-5" />
                    </button>
                    <h1 className="text-2xl font-display font-bold text-gray-800">Edit Profile</h1>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-8">
                    {/* Basic Details */}
                    <section>
                        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <User className="h-4 w-4 text-pink-600" /> Basic Information
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Profile Photo</label>
                                <div className="flex items-start gap-4">
                                    {formData.profilePhoto && (
                                        <img
                                            src={formData.profilePhoto}
                                            alt="Preview"
                                            className="w-20 h-20 rounded-full object-cover border border-gray-200"
                                        />
                                    )}
                                    <div className="flex-1">
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="block w-full text-sm text-gray-500
                                                file:mr-4 file:py-2 file:px-4
                                                file:rounded-full file:border-0
                                                file:text-sm file:font-semibold
                                                file:bg-pink-50 file:text-pink-700
                                                hover:file:bg-pink-100
                                                cursor-pointer
                                            "
                                            onChange={async (e) => {
                                                const file = e.target.files[0];
                                                if (file) {
                                                    try {
                                                        const res = await userService.uploadImage(file);
                                                        setFormData(prev => ({ ...prev, profilePhoto: res.url }));
                                                    } catch (err) {
                                                        console.error("Upload failed", err);
                                                        alert("Failed to upload image. Please try again.");
                                                    }
                                                }
                                            }}
                                        />
                                        <p className="text-xs text-gray-500 mt-2">Upload a photo from your device. Supported formats: JPG, PNG, WEBP.</p>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                <input type="text" name="fullName" required className="input-field" value={formData.fullName} onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
                                <input type="date" name="dob" className="input-field" value={formData.dob} onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                                <select name="gender" className="input-field" value={formData.gender} onChange={handleChange}>
                                    <option value="">Select Gender</option>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                        </div>
                    </section>

                    {/* Spiritual Details */}
                    <section className="border-t border-gray-100 pt-8">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <Heart className="h-4 w-4 text-pink-600" /> Spiritual Life
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Are you initiated?</label>
                                <select name="initiated" required className="input-field" value={formData.initiated} onChange={handleChange}>
                                    <option value="no">No</option>
                                    <option value="yes">Yes</option>
                                </select>
                            </div>

                            {formData.initiated === 'yes' && (
                                <>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Initiated Name</label>
                                        <input type="text" name="initiatedName" className="input-field" value={formData.initiatedName} onChange={handleChange} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Guru Name</label>
                                        <input type="text" name="guruName" className="input-field" value={formData.guruName} onChange={handleChange} />
                                    </div>
                                </>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Spiritual Counselor</label>
                                <input type="text" name="counselorName" className="input-field" value={formData.counselorName} onChange={handleChange} />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Chanting Rounds</label>
                                <input type="number" min="0" name="chantingRounds" className="input-field" value={formData.chantingRounds} onChange={handleChange} />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Iskcon Center / Temple</label>
                                <input type="text" name="centerName" className="input-field" value={formData.centerName} onChange={handleChange} />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Center Manager</label>
                                <input type="text" name="centerManager" className="input-field" value={formData.centerManager} onChange={handleChange} />
                            </div>
                        </div>
                    </section>

                    {/* Photos Gallery */}
                    <section className="border-t border-gray-100 pt-8">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <Image className="h-4 w-4 text-pink-600" /> Photos Gallery
                            <span className="text-xs font-normal text-gray-500">(Max 5 photos)</span>
                        </h3>

                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                            {formData.galleryPhotos.map((url, index) => (
                                <div key={index} className="relative aspect-square rounded-xl overflow-hidden border border-gray-100 group">
                                    <img src={url} alt={`Gallery ${index}`} className="w-full h-full object-cover" />
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const newPhotos = formData.galleryPhotos.filter((_, i) => i !== index);
                                            setFormData(prev => ({ ...prev, galleryPhotos: newPhotos }));
                                        }}
                                        className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <X className="h-3 w-3" />
                                    </button>
                                </div>
                            ))}

                            {formData.galleryPhotos.length < 5 && (
                                <label className="aspect-square rounded-xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center cursor-pointer hover:border-pink-300 hover:bg-pink-50 transition-all">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={async (e) => {
                                            const file = e.target.files[0];
                                            if (file) {
                                                try {
                                                    const res = await userService.uploadImage(file);
                                                    setFormData(prev => ({
                                                        ...prev,
                                                        galleryPhotos: [...prev.galleryPhotos, res.url]
                                                    }));
                                                } catch (err) {
                                                    alert("Upload failed");
                                                }
                                            }
                                        }}
                                    />
                                    <User className="h-6 w-6 text-gray-400" />
                                    <span className="text-[10px] text-gray-500 mt-1">Add Photo</span>
                                </label>
                            )}
                        </div>
                    </section>

                    {/* Professional Details */}
                    <section className="border-t border-gray-100 pt-8">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <Briefcase className="h-4 w-4 text-pink-600" /> Education & Career
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Education</label>
                                <input type="text" name="education" className="input-field" value={formData.education} onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Occupation</label>
                                <input type="text" name="occupation" className="input-field" value={formData.occupation} onChange={handleChange} />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Current Location</label>
                                <div className="relative">
                                    <MapPin className="absolute top-3 left-3 h-5 w-5 text-gray-400" />
                                    <input type="text" name="location" className="input-field pl-10" value={formData.location} onChange={handleChange} />
                                </div>
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">About Me</label>
                                <textarea name="bio" rows="4" className="input-field" value={formData.bio} onChange={handleChange}></textarea>
                            </div>
                        </div>
                    </section>

                    <div className="pt-4 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => navigate('/profile')}
                            className="btn-outline px-6 py-3"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="btn-primary px-8 py-3 flex items-center gap-2"
                        >
                            {isSubmitting ? <Loader className="animate-spin h-5 w-5" /> : "Save Changes"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
