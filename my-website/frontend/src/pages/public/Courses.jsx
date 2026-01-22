import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { courseService } from '../../services/courseService';
import { purchaseService } from '../../services/purchaseService';
import { useAuth } from '../../context/AuthContext';
import { Clock, BarChart, User, CheckCircle, Lock, Play, X, ShieldCheck } from 'lucide-react';

const EnrollmentModal = ({ course, isOpen, onClose, onSuccess }) => {
    const [loading, setLoading] = useState(false);

    if (!isOpen || !course) return null;

    const handleEnroll = async () => {
        setLoading(true);
        try {
            await purchaseService.createPurchase({
                item_type: 'course',
                item_id: course.id || course._id,
                amount_paid: course.price,
                transaction_id: `TXN-CRSE-${Date.now()}`,
                notes: `Enrollment in ${course.title}`
            });
            onSuccess();
        } catch (error) {
            alert(error.response?.data?.detail || "Enrollment failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
            <div className="bg-white rounded-[2.5rem] p-10 max-w-lg w-full relative z-10 shadow-2xl animate-pop-in">
                <button onClick={onClose} className="absolute top-8 right-8 text-gray-400 hover:text-gray-600 transition-colors">
                    <X className="h-6 w-6" />
                </button>

                <div className="text-center mb-8">
                    <div className="w-20 h-20 bg-blue-50 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm">
                        <ShieldCheck className="h-10 w-10 text-blue-600" />
                    </div>
                    <h3 className="text-3xl font-display font-black text-gray-900 leading-tight">Begin Your Journey</h3>
                    <p className="text-gray-500 mt-2 font-medium">Step into a world of spiritual wisdom with <br /><span className="text-blue-600 font-bold">"{course.title}"</span></p>
                </div>

                <div className="space-y-4 mb-8">
                    <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm">
                            <Clock className="h-5 w-5 text-blue-500" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Duration</p>
                            <p className="text-sm font-bold text-gray-700">{course.duration || 'Flexible'}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm">
                            <Lock className="h-5 w-5 text-blue-500" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Access</p>
                            <p className="text-sm font-bold text-gray-700">Lifetime Access to All Content</p>
                        </div>
                    </div>
                </div>

                <div className="bg-blue-600 text-white rounded-3xl p-8 mb-8 shadow-xl shadow-blue-100 flex items-center justify-between">
                    <div>
                        <p className="text-[10px] font-black text-blue-200 uppercase tracking-[3px] mb-1">One-time Investment</p>
                        <p className="text-3xl font-black">₹{course.price}</p>
                    </div>
                    <button
                        onClick={handleEnroll}
                        disabled={loading}
                        className="bg-white text-blue-600 px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-50 transition-all shadow-lg active:scale-95 disabled:opacity-50"
                    >
                        {loading ? 'Processing...' : 'Enroll Now'}
                    </button>
                </div>

                <p className="text-center text-[10px] text-gray-400 font-bold uppercase tracking-widest">Secure Payment Processing</p>
            </div>
        </div>
    );
};

export default function Courses() {
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuth();
    const [courses, setCourses] = useState([]);
    const [purchasedCourseIds, setPurchasedCourseIds] = useState(new Set());
    const [loading, setLoading] = useState(true);
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [coursesData, historyData] = await Promise.all([
                    courseService.getAllCourses(),
                    isAuthenticated ? purchaseService.getPurchaseHistory() : Promise.resolve([])
                ]);
                setCourses(coursesData);
                if (isAuthenticated) {
                    const ids = new Set(historyData
                        .filter(p => p.item_type === 'course')
                        .map(p => p.course_id || p.item_id));
                    setPurchasedCourseIds(ids);
                }
            } catch (error) {
                console.error("Failed to fetch courses data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [isAuthenticated]);

    const handleEnroll = (course) => {
        if (!isAuthenticated) {
            alert("Please login to enroll in courses.");
            return;
        }
        setSelectedCourse(course);
        setIsModalOpen(true);
    };

    const handleSuccess = () => {
        setIsModalOpen(false);
        setShowSuccess(true);
        // Refresh purchased IDs
        purchaseService.getPurchaseHistory().then(historyData => {
            const ids = new Set(historyData
                .filter(p => p.item_type === 'course')
                .map(p => p.course_id || p.item_id));
            setPurchasedCourseIds(ids);
        });
        setTimeout(() => setShowSuccess(false), 3000);
    };

    if (loading) return <div className="text-center py-12">Loading courses...</div>;

    return (
        <div className="bg-pink-50/30 min-h-screen py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-display font-bold text-gray-900 mb-4">Vedic Education</h1>
                    <p className="text-gray-600 max-w-2xl mx-auto">
                        Deepen your understanding of shastra and spiritual practice with our expert instructors.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-6xl mx-auto">
                    {courses.map((course) => {
                        const isPurchased = purchasedCourseIds.has(course.id || course._id);
                        return (
                            <div key={course.id || course._id} className="group bg-white rounded-[3rem] shadow-xl shadow-blue-100/40 border border-white overflow-hidden hover:shadow-2xl hover:border-blue-100 transition-all duration-700 flex flex-col">
                                <div className="relative h-48 sm:h-64 overflow-hidden shrink-0">
                                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 to-transparent z-10"></div>
                                    <img
                                        src={course.thumbnail_url || `https://placehold.co/800x600/blue/white?text=${course.title[0]}`}
                                        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                                        alt={course.title}
                                    />
                                    <div className="absolute top-6 left-6 z-20">
                                        <span className="bg-white/20 backdrop-blur-md text-white border border-white/30 px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-[2px]">
                                            {course.difficulty || 'All Levels'}
                                        </span>
                                    </div>
                                    {isPurchased && (
                                        <div className="absolute top-6 right-6 z-20 bg-green-500 text-white px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-[2px] shadow-lg border border-white/20 flex items-center gap-1.5">
                                            <CheckCircle className="h-3 w-3" /> Enrolled
                                        </div>
                                    )}
                                    <div className="absolute bottom-6 left-8 z-20">
                                        <p className="text-white/80 text-[10px] font-bold uppercase tracking-[3px] mb-1">Instructed by</p>
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-[10px] font-black text-white">{course.instructor ? course.instructor[0] : 'S'}</div>
                                            <p className="text-white text-sm font-bold">{course.instructor || 'Senior Devotee'}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-8 sm:p-10 flex-1 flex flex-col">
                                    <h3 className="text-2xl sm:text-3xl font-display font-black text-gray-900 mb-4 group-hover:text-blue-600 transition-colors uppercase tracking-tight">{course.title}</h3>
                                    <p className="text-gray-500 text-sm font-medium mb-8 line-clamp-2 leading-relaxed">{course.description || 'Profound spiritual teachings and practical guidance for modern devotees.'}</p>

                                    <div className="grid grid-cols-2 gap-6 mb-10 mt-auto">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2 text-blue-500 mb-1">
                                                <Clock className="h-4 w-4" />
                                                <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">Duration</span>
                                            </div>
                                            <p className="text-xs font-bold text-gray-700">{course.duration || '6 Weeks'}</p>
                                        </div>
                                        <div className="space-y-1 text-right">
                                            <div className="flex items-center justify-end gap-2 text-blue-500 mb-1">
                                                <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">Content</span>
                                                <Play className="h-4 w-4" />
                                            </div>
                                            <p className="text-xs font-bold text-gray-700">{course.module_count || 0} High-HQ Lessons</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4">
                                        {isPurchased ? (
                                            <button
                                                onClick={() => navigate(`/course-content/${course.id || course._id}`)}
                                                className="flex-1 py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-[3px] hover:bg-black transition-all shadow-xl shadow-gray-200 flex items-center justify-center gap-3"
                                            >
                                                <Play className="h-4 w-4 fill-current" /> Go to course
                                            </button>
                                        ) : (
                                            <>
                                                <div className="shrink-0 bg-blue-50 px-6 py-4 rounded-2xl border border-blue-100">
                                                    <p className="text-[9px] font-black text-blue-400 uppercase tracking-widest mb-0.5">Price</p>
                                                    <p className="text-xl font-black text-blue-600">₹{course.price}</p>
                                                </div>
                                                <button
                                                    onClick={() => handleEnroll(course)}
                                                    className="flex-1 py-5 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-[3px] hover:bg-blue-700 hover:-translate-y-1 transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-2"
                                                >
                                                    <Lock className="h-4 w-4" /> Enroll Now
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Modals */}
                <EnrollmentModal
                    course={selectedCourse}
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={handleSuccess}
                />

                {/* Success Toast */}
                {showSuccess && (
                    <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 animate-slide-up">
                        <div className="bg-blue-600 text-white px-8 py-5 rounded-[2rem] shadow-2xl shadow-blue-200 flex items-center gap-5 border-2 border-white/20 backdrop-blur-md">
                            <div className="bg-white/20 p-2 rounded-xl">
                                <CheckCircle className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="font-black text-xs uppercase tracking-[2px]">Enrollment Confirmed!</p>
                                <p className="text-[10px] opacity-80 uppercase tracking-widest mt-1">Your spiritual journey begins now.</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
