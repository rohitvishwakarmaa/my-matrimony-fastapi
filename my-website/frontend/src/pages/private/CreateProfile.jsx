import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { userService } from '../../services/userService';
import { MOCK_CENTERS } from '../../services/mockData';
import { User, Calendar, MapPin, Briefcase, GraduationCap, Heart, Loader } from 'lucide-react';

export default function CreateProfile() {
    const { user, updateUser } = useAuth();
    const navigate = useNavigate();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        profilePhoto: '',
        fullName: user?.full_name || '',
        dob: '',
        gender: 'male',
        bio: '',
        initiated: 'no',
        initiatedName: '',
        chantingRounds: '16',
        guruName: '',
        counselorName: '',
        center: '',
        centerManager: '',
        education: '',
        occupation: '',
        location: ''
    });

    // Redirect if already created
    if (user?.profile_created) {
        navigate('/profile');
    }

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            // Transform form data to match backend schema (snake_case)
            const profileData = {
                full_name: formData.fullName,
                profile_photo_url: formData.profilePhoto,
                bio: formData.bio,
                date_of_birth: formData.dob,
                gender: formData.gender,
                is_initiated: formData.initiated === 'yes',
                initiated_name: formData.initiatedName,
                chanting_round: parseInt(formData.chantingRounds.split('-')[0]) || 16, // approximate integer
                guru_name: formData.guruName,
                counselor_name: formData.counselorName,
                guru_name: formData.guruName,
                counselor_name: formData.counselorName,
                center_name: formData.center,
                center_manager_name: formData.centerManager,
                education: formData.education,
                occupation: formData.occupation,
                location: formData.location
            };

            await userService.createProfile(user.id, profileData);

            // Update local user state
            const updatedUser = { ...user, profile_created: true };
            // We might need to call authService to update storage
            localStorage.setItem('devotee_user', JSON.stringify(updatedUser)); // manual update or expose method
            // Ideally use method from context, but context might not expose raw set.
            // But we can reload the page or trigger a re-fetch.
            // For now, let's assume navigation causes a re-check or text update.
            // Actually, we should probably update the user via updateUser context method if it allowed merging generic props.
            // But context.updateUser calls authService.updateUser which hits API.

            // Let's manually reload window to refresh state from "CreateProfile" to "Approval" or just navigate.
            navigate('/approval-status');
        } catch (error) {
            console.error('Profile update failed', error);
            alert("Failed to create profile. Please check all fields.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-pink-50/50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border border-pink-100">
                <div className="bg-pink-600 px-8 py-6">
                    <h1 className="text-3xl font-display font-bold text-white">Create Your Devotee Profile</h1>
                    <p className="text-pink-100 mt-2">Please provide accurate details to help us find your spiritual match.</p>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-8">

                    {/* Basic Details */}
                    <section>
                        <h3 className="text-xl font-display font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <User className="h-5 w-5 text-pink-600" /> Basic Information
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                <input type="text" name="fullName" required className="input-field" value={formData.fullName} onChange={handleChange} />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Profile Photo</label>
                                <div className="flex items-start gap-4">
                                    {formData.profilePhoto && (
                                        <img
                                            src={formData.profilePhoto}
                                            alt="Preview"
                                            className="w-16 h-16 rounded-full object-cover border border-gray-200"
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
                                        <p className="text-xs text-gray-500 mt-1">Upload a photo to be displayed on your profile.</p>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
                                <input type="date" name="dob" required className="input-field" value={formData.dob} onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                                <select name="gender" required className="input-field" value={formData.gender} onChange={handleChange}>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                </select>
                            </div>
                        </div>
                    </section>

                    {/* Spiritual Details */}
                    <section className="border-t border-gray-100 pt-8">
                        <h3 className="text-xl font-display font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <Heart className="h-5 w-5 text-pink-600" /> Spiritual Life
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
                                        <input type="text" name="initiatedName" required className="input-field" value={formData.initiatedName} onChange={handleChange} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Guru Name</label>
                                        <input type="text" name="guruName" required className="input-field" value={formData.guruName} onChange={handleChange} />
                                    </div>
                                </>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Chanting Rounds (Daily)</label>
                                <select name="chantingRounds" required className="input-field" value={formData.chantingRounds} onChange={handleChange}>
                                    <option value="16">16 Rounds</option>
                                    <option value="12-15">12-15 Rounds</option>
                                    <option value="8-11">8-11 Rounds</option>
                                    <option value="4-7">4-7 Rounds</option>
                                    <option value="1-3">1-3 Rounds</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Current Center</label>
                                <select name="center" required className="input-field" value={formData.center} onChange={handleChange}>
                                    <option value="">Select Center</option>
                                    {MOCK_CENTERS.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Counselor Name</label>
                                <input type="text" name="counselorName" className="input-field" value={formData.counselorName} onChange={handleChange} />
                            </div>
                        </div>
                    </section>

                    {/* Professional Details */}
                    <section className="border-t border-gray-100 pt-8">
                        <h3 className="text-xl font-display font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <Briefcase className="h-5 w-5 text-pink-600" /> Education & Career
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Education</label>
                                <input type="text" name="education" required placeholder="e.g. B.Tech, MBA" className="input-field" value={formData.education} onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Occupation</label>
                                <input type="text" name="occupation" required className="input-field" value={formData.occupation} onChange={handleChange} />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Current Location</label>
                                <div className="relative">
                                    <MapPin className="absolute top-3 left-3 h-5 w-5 text-gray-400" />
                                    <input type="text" name="location" required placeholder="City, Country" className="input-field pl-10" value={formData.location} onChange={handleChange} />
                                </div>
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">About Me (Bio)</label>
                                <textarea name="bio" rows="4" className="input-field" placeholder="Share your journey, interests, and what you are looking for..." value={formData.bio} onChange={handleChange}></textarea>
                            </div>
                        </div>
                    </section>

                    <div className="pt-6">
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full btn-primary py-4 text-lg rounded-xl shadow-lg flex items-center justify-center gap-2"
                        >
                            {isSubmitting ? <Loader className="animate-spin h-6 w-6" /> : "Submit Profile for Approval"}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}
