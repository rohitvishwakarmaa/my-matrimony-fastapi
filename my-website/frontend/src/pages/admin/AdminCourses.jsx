import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import { userService } from '../../services/userService';
import { Plus, Trash2, Edit2, X, Upload, Video, Image as ImageIcon } from 'lucide-react';

export default function AdminCourses() {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCourse, setEditingCourse] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        instructor: '',
        price: '',
        thumbnail_url: '',
        video_url: '',
        difficulty_level: 'beginner',
        is_active: true,
        modules: []
    });

    const fetchCourses = async () => {
        try {
            setLoading(true);
            const data = await adminService.getCourses();
            setCourses(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCourses();
    }, []);

    const handleUpload = async (e, field) => {
        const file = e.target.files[0];
        if (!file) return;
        try {
            const res = await userService.uploadImage(file);
            setFormData({ ...formData, [field]: res.url });
        } catch (error) {
            alert("Upload failed");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...formData,
                price: parseFloat(formData.price) || 0
            };

            if (editingCourse) {
                await adminService.updateCourse(editingCourse.id || editingCourse._id, payload);
            } else {
                await adminService.createCourse(payload);
            }

            setIsModalOpen(false);
            setEditingCourse(null);
            fetchCourses();
            resetForm();
        } catch (error) {
            alert(editingCourse ? "Failed to update course" : "Failed to create course");
        }
    };

    const resetForm = () => {
        setFormData({ title: '', instructor: '', price: '', thumbnail_url: '', video_url: '', difficulty_level: 'beginner', is_active: true, modules: [] });
        setEditingCourse(null);
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this course?")) return;
        try {
            await adminService.deleteCourse(id);
            fetchCourses();
        } catch (error) {
            alert("Failed to delete");
        }
    };

    const openEdit = (course) => {
        setEditingCourse(course);
        setFormData({
            title: course.title,
            instructor: course.instructor || course.instructor_name || '',
            price: course.price.toString(),
            thumbnail_url: course.thumbnail_url || '',
            video_url: course.video_url || '',
            difficulty_level: course.difficulty_level || 'beginner',
            is_active: course.is_active ?? true,
            modules: course.modules || []
        });
        setIsModalOpen(true);
    };

    const addModule = () => {
        setFormData({
            ...formData,
            modules: [...formData.modules, { title: '', description: '', video_url: '', order: formData.modules.length }]
        });
    };

    const updateModule = (index, field, value) => {
        const newModules = [...formData.modules];
        newModules[index][field] = value;
        setFormData({ ...formData, modules: newModules });
    };

    const removeModule = (index) => {
        const newModules = formData.modules.filter((_, i) => i !== index);
        setFormData({ ...formData, modules: newModules });
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-2xl font-black text-gray-900">Education Portal</h1>
                    <p className="text-sm text-gray-500">Manage video lectures and spiritual certifications.</p>
                </div>
                <button
                    onClick={() => { resetForm(); setIsModalOpen(true); }}
                    className="flex items-center gap-2 bg-pink-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-pink-700 shadow-xl shadow-pink-100 transition-all active:scale-95"
                >
                    <Plus className="h-5 w-5" /> Design New Course
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center p-20">
                    <div className="animate-spin h-8 w-8 border-4 border-pink-500 border-t-transparent rounded-full"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {courses.map(course => (
                        <div key={course.id || course._id} className="bg-white rounded-[2rem] overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all group">
                            <div className="relative h-48 bg-gray-100">
                                <img src={course.thumbnail_url || "https://placehold.co/400x200?text=Module+Preview"} alt={course.title} className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                                    <div className="h-12 w-12 bg-white rounded-full flex items-center justify-center text-pink-600 shadow-xl scale-90 group-hover:scale-100 transition-transform">
                                        <Video className="h-6 w-6" />
                                    </div>
                                </div>
                                <div className="absolute top-4 right-4 flex gap-2">
                                    <button onClick={() => openEdit(course)} className="p-2 bg-white/90 backdrop-blur rounded-xl text-blue-600 hover:bg-blue-600 hover:text-white transition-all shadow-sm">
                                        <Edit2 className="h-4 w-4" />
                                    </button>
                                    <button onClick={() => handleDelete(course.id || course._id)} className="p-2 bg-white/90 backdrop-blur rounded-xl text-red-600 hover:bg-red-600 hover:text-white transition-all shadow-sm">
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                            <div className="p-6">
                                <div className="flex items-center gap-2 mb-3">
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${course.difficulty_level === 'beginner' ? 'bg-green-50 text-green-600' :
                                        course.difficulty_level === 'intermediate' ? 'bg-orange-50 text-orange-600' :
                                            'bg-purple-50 text-purple-600'
                                        }`}>
                                        {course.difficulty_level || 'Beginner'}
                                    </span>
                                    {!course.is_active && (
                                        <span className="px-2 py-0.5 bg-gray-100 text-gray-400 rounded-full text-[10px] font-black uppercase">Hidden</span>
                                    )}
                                    <span className="text-pink-600 font-black ml-auto text-lg">₹{course.price}</span>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-1 line-clamp-1">{course.title}</h3>
                                <p className="text-xs text-gray-400 font-bold mb-4">By {course.instructor || course.instructor_name}</p>

                                <div className="pt-4 border-t border-gray-50 flex items-center justify-between text-gray-500">
                                    <div className="flex items-center gap-1">
                                        <Video className="h-3 w-3" />
                                        <span className="text-[10px] font-bold uppercase tracking-wider">Video Module</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {isModalOpen && (
                <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
                    <div className="bg-white rounded-[2.5rem] p-10 w-full max-w-2xl shadow-2xl animate-in zoom-in-95 duration-200 h-full max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="text-2xl font-black text-gray-900">
                                {editingCourse ? 'Revise Course' : 'Launch New Course'}
                            </h2>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                                <X className="h-6 w-6 text-gray-400" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-8">
                            <div className="grid grid-cols-2 gap-6">
                                <div className="col-span-2">
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Course Title</label>
                                    <input
                                        type="text" placeholder="Advanced Meditation Techniques" required
                                        className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl focus:ring-4 focus:ring-pink-100 outline-none transition-all font-medium"
                                        value={formData.title}
                                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Instructor</label>
                                    <input
                                        type="text" placeholder="Swami Karunamayananda" required
                                        className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl focus:ring-4 focus:ring-pink-100 outline-none transition-all font-medium"
                                        value={formData.instructor}
                                        onChange={e => setFormData({ ...formData, instructor: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Price (₹)</label>
                                    <input
                                        type="number" placeholder="499" required
                                        className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl focus:ring-4 focus:ring-pink-100 outline-none transition-all font-medium"
                                        value={formData.price}
                                        onChange={e => setFormData({ ...formData, price: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1 uppercase">Thumbnail</label>
                                    <div className="relative">
                                        <input type="file" id="thumb-upload" className="hidden" onChange={(e) => handleUpload(e, 'thumbnail_url')} />
                                        <label htmlFor="thumb-upload" className="flex flex-col items-center justify-center h-32 w-full bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl cursor-pointer hover:bg-pink-50 transition-all">
                                            {formData.thumbnail_url ? (
                                                <img src={formData.thumbnail_url} className="h-full w-full object-cover rounded-2xl" alt="Preview" />
                                            ) : (
                                                <>
                                                    <ImageIcon className="h-6 w-6 text-gray-300" />
                                                    <span className="text-[10px] font-bold text-gray-400 mt-2">Upload Image</span>
                                                </>
                                            )}
                                        </label>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1 uppercase">Access Type</label>
                                    <select
                                        className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl focus:ring-4 focus:ring-pink-100 outline-none transition-all font-medium"
                                        value={formData.access_type || 'paid'}
                                        onChange={e => setFormData({ ...formData, access_type: e.target.value })}
                                    >
                                        <option value="paid">Paid</option>
                                        <option value="free">Free</option>
                                    </select>
                                </div>
                                <div className="col-span-2">
                                    <div className="flex items-center gap-3 bg-gray-50 border border-gray-100 p-4 rounded-2xl">
                                        <input
                                            type="checkbox"
                                            id="is_active"
                                            className="w-5 h-5 accent-pink-600 rounded-lg cursor-pointer"
                                            checked={formData.is_active}
                                            onChange={e => setFormData({ ...formData, is_active: e.target.checked })}
                                        />
                                        <label htmlFor="is_active" className="text-sm font-bold text-gray-700 cursor-pointer">
                                            Enable this course (Visible to users)
                                        </label>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-6 border-t border-gray-100">
                                <div className="flex justify-between items-center mb-6">
                                    <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight">Course Modules</h3>
                                    <button
                                        type="button"
                                        onClick={addModule}
                                        className="text-[10px] font-black uppercase tracking-widest text-pink-600 bg-pink-50 px-4 py-2 rounded-lg hover:bg-pink-600 hover:text-white transition-all shadow-sm"
                                    >
                                        + Add Module
                                    </button>
                                </div>
                                <div className="space-y-4">
                                    {formData.modules.map((module, index) => (
                                        <div key={index} className="p-6 bg-gray-50 rounded-[2rem] border border-gray-100 relative group/mod hover:border-pink-200 transition-all">
                                            <button
                                                type="button"
                                                onClick={() => removeModule(index)}
                                                className="absolute top-4 right-4 text-gray-300 hover:text-red-500 transition-colors"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="col-span-2">
                                                    <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Module Title</label>
                                                    <input
                                                        type="text"
                                                        placeholder="Introduction to Yoga"
                                                        className="w-full bg-white border border-gray-100 p-3 rounded-xl outline-none focus:border-pink-300 transition-all text-xs font-bold"
                                                        value={module.title}
                                                        onChange={(e) => updateModule(index, 'title', e.target.value)}
                                                    />
                                                </div>
                                                <div className="col-span-2">
                                                    <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Video Resource (MP4 or URL)</label>
                                                    <input
                                                        type="text"
                                                        placeholder="YouTube URL or Upload Link..."
                                                        className="w-full bg-white border border-gray-100 p-3 rounded-xl outline-none focus:border-pink-300 transition-all text-xs font-bold"
                                                        value={module.video_url}
                                                        onChange={(e) => updateModule(index, 'video_url', e.target.value)}
                                                    />
                                                </div>
                                                <div className="col-span-1">
                                                    <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Duration (e.g. 15m)</label>
                                                    <input
                                                        type="text"
                                                        placeholder="15:00"
                                                        className="w-full bg-white border border-gray-100 p-3 rounded-xl outline-none focus:border-pink-300 transition-all text-xs font-bold"
                                                        value={module.duration}
                                                        onChange={(e) => updateModule(index, 'duration', e.target.value)}
                                                    />
                                                </div>
                                                <div className="col-span-2">
                                                    <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Short Description</label>
                                                    <textarea
                                                        placeholder="What will students learn?"
                                                        className="w-full bg-white border border-gray-100 p-3 rounded-xl outline-none focus:border-pink-300 transition-all text-xs font-bold min-h-[60px]"
                                                        value={module.description}
                                                        onChange={(e) => updateModule(index, 'description', e.target.value)}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    {formData.modules.length === 0 && (
                                        <div className="py-10 text-center border-2 border-dashed border-gray-100 rounded-[2rem] bg-gray-50/50">
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[2px]">No modules added yet.</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="w-full py-5 bg-pink-600 text-white rounded-3xl font-black text-lg shadow-xl shadow-pink-200 hover:bg-pink-700 hover:-translate-y-1 transition-all active:scale-95"
                            >
                                {editingCourse ? 'Save Changes' : 'Launch Course'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
