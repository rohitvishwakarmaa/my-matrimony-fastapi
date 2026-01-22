import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { courseService } from '../../services/courseService';
import { Play, FileText, Lock, ChevronRight, BookOpen, Clock, ArrowLeft } from 'lucide-react';

export default function CourseContent() {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeModule, setActiveModule] = useState(0);

    useEffect(() => {
        const fetchContent = async () => {
            try {
                const data = await courseService.getCourseContent(courseId);
                setCourse(data);
            } catch (error) {
                console.error("Failed to fetch course content", error);
                alert("You don't have access to this course or it doesn't exist.");
                navigate('/courses');
            } finally {
                setLoading(false);
            }
        };
        fetchContent();
    }, [courseId, navigate]);

    if (loading) return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="text-center">
                <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">Loading Wisdom...</p>
            </div>
        </div>
    );

    if (!course) return null;

    const currentModule = course.modules[activeModule] || {};

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            {/* Header */}
            <header className="bg-white border-b border-gray-100 sticky top-0 z-30">
                <div className="max-w-[1600px] mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        <button
                            onClick={() => navigate('/courses')}
                            className="p-3 hover:bg-gray-50 rounded-2xl transition-all group"
                        >
                            <ArrowLeft className="h-5 w-5 text-gray-400 group-hover:text-blue-600 group-hover:-translate-x-1 transition-all" />
                        </button>
                        <div className="h-10 w-px bg-gray-100"></div>
                        <div>
                            <h1 className="text-lg font-black text-gray-900 uppercase tracking-tight line-clamp-1">{course.title}</h1>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[2px] mt-0.5">Instructed by {course.instructor || 'Senior Devotee'}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="bg-blue-50 text-blue-600 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border border-blue-100">
                            Enrolled
                        </div>
                    </div>
                </div>
            </header>

            <div className="max-w-[1600px] mx-auto px-6 py-10 flex flex-col lg:flex-row gap-10">
                {/* Main Content Area */}
                <div className="flex-1 space-y-8">
                    {/* Video Player Placeholder / Frame */}
                    <div className="aspect-video bg-gray-900 rounded-[2.5rem] overflow-hidden shadow-2xl shadow-blue-100/20 relative group">
                        {currentModule.video_url ? (
                            <iframe
                                src={currentModule.video_url.replace('watch?v=', 'embed/')}
                                className="w-full h-full"
                                title={currentModule.title}
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            ></iframe>
                        ) : (
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-white/40">
                                <Play className="h-20 w-20 mb-4 opacity-20" />
                                <p className="font-bold uppercase tracking-widest text-xs">No Video Available for this module</p>
                            </div>
                        )}
                        <div className="absolute inset-0 pointer-events-none ring-1 ring-inset ring-white/10 rounded-[2.5rem]"></div>
                    </div>

                    <div className="bg-white rounded-[2.5rem] p-10 shadow-xl shadow-gray-200/50 border border-white">
                        <div className="flex items-center gap-3 mb-6">
                            <span className="bg-blue-600 text-white text-[10px] font-black px-3 py-1 rounded-lg uppercase tracking-widest">Module {activeModule + 1}</span>
                            <div className="h-px flex-1 bg-gray-100"></div>
                        </div>
                        <h2 className="text-3xl font-black text-gray-900 mb-4 tracking-tight uppercase">{currentModule.title}</h2>
                        <p className="text-gray-500 leading-relaxed font-medium">
                            {currentModule.description || "In this module, we delve deep into the core spiritual principles and practical applications of this sacred wisdom. Follow along as we explore the transformative power of these teachings."}
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10 Pt-10 border-t border-gray-50">
                            <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100 group hover:border-blue-200 transition-all cursor-pointer">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm text-blue-600">
                                        <FileText className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Resources</p>
                                        <p className="text-sm font-bold text-gray-700">Course Notes (PDF)</p>
                                    </div>
                                    <ChevronRight className="h-4 w-4 ml-auto text-gray-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                                </div>
                            </div>
                            <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100 group hover:border-blue-200 transition-all cursor-pointer">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm text-blue-600">
                                        <BookOpen className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Exercise</p>
                                        <p className="text-sm font-bold text-gray-700">Practice Guide</p>
                                    </div>
                                    <ChevronRight className="h-4 w-4 ml-auto text-gray-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar Navigation */}
                <div className="w-full lg:w-[400px] space-y-6">
                    <div className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-gray-200/50 border border-white">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight">Course Roadmap</h3>
                            <span className="bg-gray-100 text-gray-500 text-[9px] font-black px-2 py-1 rounded uppercase tracking-widest">{course.modules.length} Lessons</span>
                        </div>

                        <div className="space-y-3">
                            {course.modules.length > 0 ? (
                                course.modules.map((module, index) => (
                                    <button
                                        key={index}
                                        onClick={() => setActiveModule(index)}
                                        className={`w-full p-4 rounded-2xl flex items-center gap-4 transition-all text-left group ${activeModule === index ? 'bg-blue-600 text-white shadow-lg shadow-blue-100 shadow-offset-2' : 'hover:bg-gray-50 text-gray-600'}`}
                                    >
                                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-[10px] font-black shrink-0 ${activeModule === index ? 'bg-white/20' : 'bg-gray-100 text-gray-400 group-hover:bg-blue-50 group-hover:text-blue-600'}`}>
                                            {index + 1}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className={`text-xs font-bold uppercase tracking-tight line-clamp-1 ${activeModule === index ? 'text-white' : 'text-gray-900'}`}>{module.title}</p>
                                            <p className={`text-[9px] font-medium uppercase tracking-widest mt-0.5 ${activeModule === index ? 'text-blue-100' : 'text-gray-400'}`}>
                                                {module.video_url ? 'Video Lesson' : 'Reading Material'}
                                            </p>
                                        </div>
                                        {activeModule === index ? (
                                            <Play className="h-3 w-3 fill-current" />
                                        ) : (
                                            <ChevronRight className="h-3 w-3 text-gray-300" />
                                        )}
                                    </button>
                                ))
                            ) : (
                                <div className="text-center py-10">
                                    <Lock className="h-10 w-10 text-gray-200 mx-auto mb-4" />
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest leading-loose">Modules are being <br />prepared by the <br />instructors.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Progress Card */}
                    <div className="bg-gradient-to-br from-gray-900 to-black rounded-[2.5rem] p-8 text-white relative overflow-hidden">
                        <div className="relative z-10">
                            <p className="text-[10px] font-black text-blue-400 uppercase tracking-[3px] mb-2">My Progress</p>
                            <h4 className="text-2xl font-black mb-6">Excellent Work!</h4>

                            <div className="space-y-4">
                                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                                    <span>Completion</span>
                                    <span>{Math.round(((activeModule + 1) / (course.modules.length || 1)) * 100)}%</span>
                                </div>
                                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-blue-500 transition-all duration-1000"
                                        style={{ width: `${((activeModule + 1) / (course.modules.length || 1)) * 100}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                    </div>
                </div>
            </div>
        </div>
    );
}
