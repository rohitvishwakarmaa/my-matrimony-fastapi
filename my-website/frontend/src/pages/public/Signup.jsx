import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { userService } from '../../services/userService';
import {
    Mail, Lock, User, Phone, Loader, Camera,
    Calendar, MapPin, Award, GraduationCap,
    Briefcase, Heart, BookOpen, Users, Building, HelpCircle
} from 'lucide-react';

export default function Signup() {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        // Account
        email: '',
        phone: '',
        password: '',
        confirm_password: '',
        // Personal
        full_name: '',
        date_of_birth: '',
        gender: '',
        location: '',
        education: '',
        occupation: '',
        bio: '',
        // Spiritual
        is_initiated: false,
        initiated_name: '',
        chanting_round: 0,
        guru_name: '',
        counselor_name: '',
        center_name: '',
        center_manager_name: '',
        profile_photo_url: ''
    });

    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value
        });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const validateStep1 = () => {
        if (!formData.email || !formData.password) {
            setError('Email and Password are required.');
            return false;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            setError('Please enter a valid email address');
            return false;
        }
        if (formData.password !== formData.confirm_password) {
            setError('Passwords do not match');
            return false;
        }
        return true;
    };

    const validateStep2 = () => {
        // All fields in step 2 are optional
        return true;
    };

    const nextStep = () => {
        setError('');
        if (step === 1) {
            if (!validateStep1()) return;
        }
        if (step === 2) {
            if (!validateStep2()) return;
        }
        setStep(step + 1);
    };

    const prevStep = () => setStep(step - 1);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Final sanity check for required fields
        if (!validateStep1()) return;

        setIsSubmitting(true);

        try {
            let photoUrl = '';
            if (imageFile) {
                const uploadRes = await userService.uploadImage(imageFile);
                photoUrl = uploadRes.url;
            }

            // Construct a clean payload with only fields the backend expects
            // Construct a clean payload
            const rawPayload = {
                email: formData.email.toLowerCase().trim(),
                password: formData.password,
                phone_number: formData.phone.trim() || null,
                full_name: formData.full_name.trim() || null,
                profile_photo_url: photoUrl || null,
                bio: formData.bio.trim() || null,
                date_of_birth: formData.date_of_birth || null,
                gender: formData.gender || null,
                is_initiated: Boolean(formData.is_initiated),
                initiated_name: formData.initiated_name.trim() || null,
                chanting_round: parseInt(formData.chanting_round) || 0,
                guru_name: formData.guru_name.trim() || null,
                counselor_name: formData.counselor_name.trim() || null,
                center_name: formData.center_name.trim() || null,
                center_manager_name: formData.center_manager_name.trim() || null,
                education: formData.education.trim() || null,
                occupation: formData.occupation.trim() || null,
                location: formData.location.trim() || null
            };

            // Remove null values to be extra safe
            const payload = Object.fromEntries(
                Object.entries(rawPayload).filter(([_, v]) => v !== null)
            );

            console.log("Submitting Payload:", payload);
            await register(payload);
            navigate('/login', { state: { message: 'Registration successful! Awaiting admin approval.' } });
        } catch (err) {
            console.error("Registration Details:", err.response?.data);
            let errorMessage = 'Registration failed. Please try again.';

            if (err.response?.data?.detail) {
                const detail = err.response.data.detail;
                if (Array.isArray(detail)) {
                    errorMessage = "Validation Error: " + detail.map(d => `${d.loc.slice(1).join('.')}: ${d.msg}`).join(' | ');
                } else {
                    errorMessage = typeof detail === 'string' ? detail : JSON.stringify(detail);
                }
            } else if (err.message) {
                errorMessage = err.message;
            }

            setError(errorMessage);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto">
                <div className="bg-white/80 backdrop-blur-xl rounded-[2.5rem] shadow-2xl border border-white p-8 md:p-12">
                    <div className="text-center mb-10">
                        <div className="inline-flex items-center justify-center p-3 bg-pink-100 rounded-2xl mb-4">
                            <Users className="h-8 w-8 text-pink-600" />
                        </div>
                        <h2 className="text-4xl font-black text-gray-900 tracking-tight">Vibrant Devotee Community</h2>
                        <p className="mt-3 text-gray-500 font-medium italic">Create your spiritual profile & connect with others</p>

                        {/* Progress Stepper */}
                        <div className="flex items-center justify-center mt-8 gap-4">
                            {[1, 2, 3].map((s) => (
                                <div key={s} className="flex items-center">
                                    <div className={`h-10 w-10 rounded-full flex items-center justify-center font-black transition-all duration-500 ${step >= s ? 'bg-pink-600 text-white shadow-lg shadow-pink-200' : 'bg-gray-100 text-gray-400'
                                        }`}>
                                        {s}
                                    </div>
                                    {s < 3 && <div className={`h-1 w-12 rounded-full mx-2 ${step > s ? 'bg-pink-600' : 'bg-gray-100'}`} />}
                                </div>
                            ))}
                        </div>
                    </div>

                    <form className="space-y-8" onSubmit={handleSubmit}>
                        {error && (
                            <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded-xl flex items-center gap-3">
                                <HelpCircle className="h-5 w-5 text-red-500" />
                                <p className="text-sm font-bold text-red-800">{String(error)}</p>
                            </div>
                        )}

                        {/* STEP 1: ACCOUNT */}
                        {step === 1 && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                                <h3 className="text-xl font-black text-gray-800 flex items-center gap-2">
                                    <Lock className="h-5 w-5 text-pink-500" /> Account Security
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Email Identity</label>
                                        <div className="relative group">
                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-pink-500 transition-colors" />
                                            <input name="email" type="email" required className="input-field-premium pl-12" placeholder="name@example.com" value={formData.email} onChange={handleChange} />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Contact Phone</label>
                                        <div className="relative group">
                                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-pink-500 transition-colors" />
                                            <input name="phone" type="tel" className="input-field-premium pl-12" placeholder="+91 00000 00000" value={formData.phone} onChange={handleChange} />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Access Password</label>
                                        <div className="relative group">
                                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-pink-500 transition-colors" />
                                            <input name="password" type="password" required className="input-field-premium pl-12" placeholder="••••••••" value={formData.password} onChange={handleChange} />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Confirm Access</label>
                                        <div className="relative group">
                                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 group-focus-within:text-pink-500 transition-colors" />
                                            <input name="confirm_password" type="password" required className="input-field-premium pl-12" placeholder="••••••••" value={formData.confirm_password} onChange={handleChange} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* STEP 2: PERSONAL */}
                        {step === 2 && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                                <h3 className="text-xl font-black text-gray-800 flex items-center gap-2">
                                    <User className="h-5 w-5 text-pink-500" /> Devotee Identity
                                </h3>

                                {/* Photo Upload */}
                                <div className="flex flex-col items-center mb-8">
                                    <div className="relative group h-32 w-32 mb-4">
                                        <div className="h-full w-full rounded-3xl bg-pink-50 border-2 border-dashed border-pink-200 flex items-center justify-center overflow-hidden transition-all group-hover:border-pink-400 shadow-inner">
                                            {imagePreview ? (
                                                <img src={imagePreview} className="h-full w-full object-cover" alt="Preview" />
                                            ) : (
                                                <Camera className="h-10 w-10 text-pink-300" />
                                            )}
                                        </div>
                                        <input type="file" accept="image/*" onChange={handleImageChange} className="absolute inset-0 opacity-0 cursor-pointer" />
                                        <div className="absolute -bottom-2 -right-2 bg-pink-600 text-white p-2 rounded-xl shadow-lg group-hover:scale-110 transition-transform">
                                            <Camera className="h-4 w-4" />
                                        </div>
                                    </div>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Devotee Portrait</p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Full Legal Name</label>
                                        <div className="relative group">
                                            <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300" />
                                            <input name="full_name" type="text" className="input-field-premium pl-12" placeholder="Your Name" value={formData.full_name} onChange={handleChange} />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Gender</label>
                                        <div className="relative group">
                                            <Heart className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300" />
                                            <select name="gender" className="input-field-premium pl-12 appearance-none" value={formData.gender} onChange={handleChange}>
                                                <option value="">Select Gender</option>
                                                <option value="male">Male</option>
                                                <option value="female">Female</option>
                                                <option value="other">Other</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Date of Birth</label>
                                        <div className="relative group">
                                            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300" />
                                            <input name="date_of_birth" type="date" className="input-field-premium pl-12" value={formData.date_of_birth} onChange={handleChange} />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Living Location</label>
                                        <div className="relative group">
                                            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300" />
                                            <input name="location" type="text" className="input-field-premium pl-12" placeholder="City, State" value={formData.location} onChange={handleChange} />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Education</label>
                                        <div className="relative group">
                                            <GraduationCap className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300" />
                                            <input name="education" type="text" className="input-field-premium pl-12" placeholder="Degree/College" value={formData.education} onChange={handleChange} />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Occupation</label>
                                        <div className="relative group">
                                            <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300" />
                                            <input name="occupation" type="text" className="input-field-premium pl-12" placeholder="Your Job" value={formData.occupation} onChange={handleChange} />
                                        </div>
                                    </div>
                                    <div className="md:col-span-2 space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Devotional Bio</label>
                                        <textarea name="bio" className="input-field-premium min-h-[100px] py-4" placeholder="Briefly describe your spiritual journey..." value={formData.bio} onChange={handleChange} />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* STEP 3: SPIRITUAL */}
                        {step === 3 && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                                <h3 className="text-xl font-black text-gray-800 flex items-center gap-2">
                                    <Award className="h-5 w-5 text-pink-500" /> Spiritual Profile
                                </h3>

                                <div className="p-6 bg-pink-50/50 rounded-3xl border border-pink-100/50 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-bold text-gray-700">Are you an initiated devotee?</span>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" name="is_initiated" checked={formData.is_initiated} onChange={handleChange} className="sr-only peer" />
                                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-pink-600"></div>
                                        </label>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {formData.is_initiated && (
                                        <div className="space-y-2 animate-in slide-in-from-top-2">
                                            <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Initiated Name</label>
                                            <div className="relative group">
                                                <Award className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300" />
                                                <input name="initiated_name" type="text" className="input-field-premium pl-12" placeholder="Spiritual Name" value={formData.initiated_name} onChange={handleChange} />
                                            </div>
                                        </div>
                                    )}
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Chanting Rounds</label>
                                        <div className="relative group">
                                            <BookOpen className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300" />
                                            <input name="chanting_round" type="number" min="0" className="input-field-premium pl-12" placeholder="Rounds per day" value={formData.chanting_round} onChange={handleChange} />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Diksha/Siksha Guru</label>
                                        <div className="relative group">
                                            <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300" />
                                            <input name="guru_name" type="text" className="input-field-premium pl-12" placeholder="Guru Name" value={formData.guru_name} onChange={handleChange} />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Spiritual Counselor</label>
                                        <div className="relative group">
                                            <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300" />
                                            <input name="counselor_name" type="text" className="input-field-premium pl-12" placeholder="Counselor Name" value={formData.counselor_name} onChange={handleChange} />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Temple/Center Center</label>
                                        <div className="relative group">
                                            <Building className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300" />
                                            <input name="center_name" type="text" className="input-field-premium pl-12" placeholder="Iskcon Center" value={formData.center_name} onChange={handleChange} />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Center Manager</label>
                                        <div className="relative group">
                                            <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300" />
                                            <input name="center_manager_name" type="text" className="input-field-premium pl-12" placeholder="Name" value={formData.center_manager_name} onChange={handleChange} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ACTIONS */}
                        <div className="flex gap-4 pt-6">
                            {step > 1 && (
                                <button type="button" onClick={prevStep} className="flex-1 py-4 bg-gray-50 text-gray-500 font-black rounded-2xl hover:bg-gray-100 transition-all border border-gray-200 uppercase text-[10px] tracking-widest">
                                    Back
                                </button>
                            )}

                            {step < 3 ? (
                                <button type="button" onClick={nextStep} className="flex-[2] py-4 bg-pink-600 text-white font-black rounded-2xl hover:bg-pink-700 hover:-translate-y-1 transition-all shadow-xl shadow-pink-200 flex items-center justify-center gap-2 uppercase text-[10px] tracking-widest">
                                    Continue
                                </button>
                            ) : (
                                <button type="submit" disabled={isSubmitting} className="flex-[2] py-4 bg-pink-600 text-white font-black rounded-2xl hover:bg-pink-700 hover:-translate-y-1 transition-all shadow-xl shadow-pink-200 flex items-center justify-center gap-2 uppercase text-[10px] tracking-widest disabled:opacity-50">
                                    {isSubmitting ? <Loader className="animate-spin h-5 w-5" /> : "Complete Registration"}
                                </button>
                            )}
                        </div>
                    </form>

                    <div className="text-center mt-12 pt-8 border-t border-gray-50">
                        <p className="text-sm text-gray-500 font-medium">
                            Already have an account?{' '}
                            <Link to="/login" className="text-pink-600 font-black hover:underline underline-offset-4">
                                Log In here
                            </Link>
                        </p>
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .input-field-premium {
                    width: 100%;
                    background: #FDFCF9;
                    border: 1px solid #E5E7EB;
                    border-radius: 1rem;
                    padding-top: 0.875rem;
                    padding-bottom: 0.875rem;
                    padding-right: 1.5rem;
                    font-size: 0.875rem;
                    font-weight: 600;
                    color: #1F2937;
                    transition: all 0.2s;
                    outline: none;
                }
                .input-field-premium:focus {
                    border-color: #DB2777;
                    background: white;
                    box-shadow: 0 0 0 4px rgba(219, 39, 119, 0.05);
                }
                .input-field-premium::placeholder {
                    color: #9CA3AF;
                    font-weight: 500;
                }
            `}} />
        </div>
    );
}
