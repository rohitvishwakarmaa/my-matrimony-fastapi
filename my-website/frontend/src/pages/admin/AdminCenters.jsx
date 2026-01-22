import React, { useEffect, useState } from 'react';
import { centerService } from '../../services/centerService';
import { Plus, Edit2, Trash2, X, Building2, MapPin, Phone, Globe, Upload } from 'lucide-react';
import { userService } from '../../services/userService';

export default function AdminCenters() {
    const [centers, setCenters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCenter, setEditingCenter] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        location: '',
        contact_info: '',
        image_url: ''
    });

    const fetchCenters = async () => {
        try {
            setLoading(true);
            const data = await centerService.getAllCenters();
            setCenters(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error("Failed to fetch centers", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCenters();
    }, []);

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        try {
            const res = await userService.uploadImage(file);
            setFormData({ ...formData, image_url: res.url });
        } catch (error) {
            alert("Upload failed");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingCenter) {
                await centerService.updateCenter(editingCenter.id || editingCenter._id, formData);
            } else {
                await centerService.createCenter(formData);
            }

            setIsModalOpen(false);
            setEditingCenter(null);
            resetForm();
            fetchCenters();
        } catch (error) {
            alert("Failed to save center");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Abolish this center from the registry?")) return;
        try {
            await centerService.deleteCenter(id);
            fetchCenters();
        } catch (error) {
            alert("Failed to delete center");
        }
    };

    const openEdit = (center) => {
        setEditingCenter(center);
        setFormData({
            name: center.name,
            location: center.location,
            contact_info: center.contact_info || '',
            image_url: center.image_url || ''
        });
        setIsModalOpen(true);
    };

    const resetForm = () => {
        setFormData({ name: '', location: '', contact_info: '', image_url: '' });
        setEditingCenter(null);
    };

    return (
        <div className="p-8">
            <div className="flex justify-between items-center mb-10">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 mb-1 tracking-tight">Global Centers</h1>
                    <p className="text-sm text-gray-400 font-bold uppercase tracking-widest">Spiritual Hubs & Temple Network</p>
                </div>
                <button
                    onClick={() => { resetForm(); setIsModalOpen(true); }}
                    className="flex items-center gap-2 bg-pink-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-pink-700 shadow-xl shadow-pink-200 transition-all active:scale-95"
                >
                    <Plus className="h-4 w-4" /> Expand Network
                </button>
            </div>

            {loading ? (
                <div className="flex flex-col items-center justify-center p-20 gap-4">
                    <div className="animate-spin h-10 w-10 border-4 border-pink-500 border-t-transparent rounded-full"></div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest animate-pulse">Syncing Map...</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                    {centers.map(center => (
                        <div key={center.id || center._id} className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-2xl transition-all group overflow-hidden flex flex-col">
                            <div className="h-56 bg-gray-50 relative overflow-hidden">
                                {center.image_url ? (
                                    <img src={center.image_url} alt={center.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                ) : (
                                    <div className="flex items-center justify-center h-full text-pink-100 italic font-black text-4xl">
                                        ISHKON
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                                <div className="absolute top-4 right-4 flex gap-2">
                                    <button onClick={() => openEdit(center)} className="p-3 bg-white/90 backdrop-blur rounded-2xl text-blue-600 hover:bg-blue-600 hover:text-white transition-all shadow-lg">
                                        <Edit2 className="h-4 w-4" />
                                    </button>
                                    <button onClick={() => handleDelete(center.id || center._id)} className="p-3 bg-white/90 backdrop-blur rounded-2xl text-red-600 hover:bg-red-600 hover:text-white transition-all shadow-lg">
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                                <div className="absolute bottom-6 left-8">
                                    <h3 className="font-black text-white text-xl drop-shadow-md">{center.name}</h3>
                                </div>
                            </div>
                            <div className="p-8 space-y-4 flex-1">
                                <div className="flex items-start gap-3">
                                    <div className="mt-1 h-6 w-6 bg-pink-50 rounded-lg flex items-center justify-center text-pink-600">
                                        <MapPin className="h-3.5 w-3.5" />
                                    </div>
                                    <p className="text-sm font-bold text-gray-600 leading-relaxed">{center.location}</p>
                                </div>
                                {center.contact_info && (
                                    <div className="flex items-start gap-3">
                                        <div className="mt-1 h-6 w-6 bg-purple-50 rounded-lg flex items-center justify-center text-purple-600">
                                            <Phone className="h-3.5 w-3.5" />
                                        </div>
                                        <p className="text-xs font-medium text-gray-400 leading-relaxed italic">{center.contact_info}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}

                    {/* Placeholder for expansion */}
                    <div
                        onClick={() => { resetForm(); setIsModalOpen(true); }}
                        className="border-2 border-dashed border-gray-100 rounded-[2.5rem] flex flex-col items-center justify-center p-12 hover:bg-pink-50 hover:border-pink-200 transition-all cursor-pointer group min-h-[300px]"
                    >
                        <div className="h-16 w-16 bg-gray-50 rounded-3xl flex items-center justify-center text-gray-300 group-hover:bg-white group-hover:text-pink-500 transition-all shadow-sm">
                            <Building2 className="h-8 w-8" />
                        </div>
                        <p className="mt-6 text-sm font-black text-gray-400 uppercase tracking-widest group-hover:text-pink-600">Plant New Center</p>
                    </div>
                </div>
            )}

            {/* Premium Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-gray-900/70 backdrop-blur-md z-[100] flex items-center justify-center p-4">
                    <div className="bg-white rounded-[3rem] w-full max-w-xl p-10 relative shadow-2xl animate-in zoom-in-95 duration-300">
                        <button
                            onClick={() => setIsModalOpen(false)}
                            className="absolute top-8 right-10 p-2 text-gray-400 hover:text-gray-900 border border-gray-100 rounded-full transition-colors"
                        >
                            <X className="h-6 w-6" />
                        </button>

                        <h2 className="text-2xl font-black text-gray-900 mb-8">
                            {editingCenter ? 'Update Registry' : 'Establish New Center'}
                        </h2>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-4">
                                <div>
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Establishment Name</label>
                                    <input
                                        required
                                        type="text"
                                        placeholder="ISKCON Mumbai Juhu..."
                                        className="w-full bg-gray-50 border border-transparent focus:bg-white focus:border-pink-100 p-4 rounded-2xl outline-none transition-all font-bold text-gray-800"
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Geographic Location</label>
                                    <input
                                        required
                                        type="text"
                                        placeholder="Hare Krishna Land, Juhu Tara Road..."
                                        className="w-full bg-gray-50 border border-transparent focus:bg-white focus:border-pink-100 p-4 rounded-2xl outline-none transition-all font-bold text-gray-800"
                                        value={formData.location}
                                        onChange={e => setFormData({ ...formData, location: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Global Contacts</label>
                                    <textarea
                                        placeholder="Phone, Email, or Website..."
                                        className="w-full bg-gray-50 border border-transparent focus:bg-white focus:border-pink-100 p-4 rounded-2xl outline-none transition-all font-bold text-gray-800 min-h-[100px]"
                                        value={formData.contact_info}
                                        onChange={e => setFormData({ ...formData, contact_info: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Visual Identity (Image)</label>
                                    <div className="flex gap-4">
                                        <div className="relative flex-1">
                                            <input type="file" id="center-img" className="hidden" onChange={handleImageUpload} />
                                            <label htmlFor="center-img" className="flex items-center justify-center gap-3 w-full bg-gray-50 border border-transparent p-4 rounded-2xl cursor-pointer hover:bg-gray-100 transition-all font-bold text-gray-400">
                                                <Upload className="h-4 w-4" />
                                                {formData.image_url ? 'Change Image' : 'Select File'}
                                            </label>
                                        </div>
                                        {formData.image_url && (
                                            <div className="h-14 w-14 rounded-xl overflow-hidden shadow-md">
                                                <img src={formData.image_url} className="h-full w-full object-cover" alt="Preview" />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="w-full py-5 bg-pink-600 text-white rounded-3xl font-black text-xs uppercase tracking-widest shadow-xl shadow-pink-200 hover:bg-pink-700 hover:-translate-y-1 transition-all active:scale-95 mt-4"
                            >
                                {editingCenter ? 'Confirm Updates' : 'Authorize Placement'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
