import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import { userService } from '../../services/userService';
import { Plus, Trash2, Edit2, X, Upload } from 'lucide-react';

export default function AdminBooks() {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBook, setEditingBook] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        author: '',
        description: '',
        price: '',
        cover_image_url: '',
        category: 'spiritual',
        quantity_available: 0,
        is_active: true
    });

    const fetchBooks = async () => {
        try {
            setLoading(true);
            const data = await adminService.getBooks();
            setBooks(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBooks();
    }, []);

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        try {
            const res = await userService.uploadImage(file);
            setFormData({ ...formData, cover_image_url: res.url });
        } catch (error) {
            alert("Upload failed");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...formData,
                price: parseFloat(formData.price) || 0,
                quantity_available: parseInt(formData.quantity_available) || 0
            };

            if (editingBook) {
                await adminService.updateBook(editingBook.id || editingBook._id, payload);
            } else {
                await adminService.createBook(payload);
            }

            setIsModalOpen(false);
            setEditingBook(null);
            fetchBooks();
            resetForm();
        } catch (error) {
            alert(editingBook ? "Failed to update book" : "Failed to create book");
        }
    };

    const resetForm = () => {
        setFormData({ title: '', author: '', description: '', price: '', cover_image_url: '', category: 'spiritual', quantity_available: 0, is_active: true });
        setEditingBook(null);
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this book?")) return;
        try {
            await adminService.deleteBook(id);
            fetchBooks();
        } catch (error) {
            alert("Failed to delete");
        }
    };

    const openEdit = (book) => {
        setEditingBook(book);
        setFormData({
            title: book.title,
            author: book.author,
            description: book.description || '',
            price: book.price.toString(),
            cover_image_url: book.cover_image_url || '',
            category: book.category || 'spiritual',
            quantity_available: book.quantity_available || 0,
            is_active: book.is_active !== undefined ? book.is_active : true
        });
        setIsModalOpen(true);
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-2xl font-black text-gray-900">Books Collection</h1>
                    <p className="text-sm text-gray-500">Add, edit or remove spiritual literature.</p>
                </div>
                <button
                    onClick={() => { resetForm(); setIsModalOpen(true); }}
                    className="flex items-center gap-2 bg-pink-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-pink-700 shadow-lg shadow-pink-200 transition-all active:scale-95"
                >
                    <Plus className="h-5 w-5" /> Add New Book
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center p-20">
                    <div className="animate-spin h-8 w-8 border-4 border-pink-500 border-t-transparent rounded-full"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {books.map(book => (
                        <div key={book.id || book._id} className="bg-white rounded-[2rem] overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all group">
                            <div className="relative h-64 bg-gray-50 overflow-hidden">
                                <img
                                    src={book.cover_image_url || "https://placehold.co/300x450?text=No+Cover"}
                                    alt={book.title}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                />
                                <div className="absolute top-4 right-4 flex flex-col gap-2">
                                    <button
                                        onClick={() => openEdit(book)}
                                        className="p-3 bg-white/90 backdrop-blur rounded-2xl text-blue-600 hover:bg-blue-600 hover:text-white transition-all shadow-lg"
                                    >
                                        <Edit2 className="h-4 w-4" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(book.id || book._id)}
                                        className="p-3 bg-white/90 backdrop-blur rounded-2xl text-red-600 hover:bg-red-600 hover:text-white transition-all shadow-lg"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                            <div className="p-6">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="px-3 py-1 bg-pink-50 text-pink-600 text-[10px] font-bold uppercase rounded-full">
                                        {book.category || 'Spiritual'}
                                    </span>
                                    {!book.is_active && (
                                        <span className="px-3 py-1 bg-gray-100 text-gray-500 text-[10px] font-bold uppercase rounded-full">
                                            Hidden
                                        </span>
                                    )}
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-1 line-clamp-1">{book.title}</h3>
                                <p className="text-sm text-gray-500 font-medium mb-4">By {book.author}</p>
                                <div className="pt-4 border-t border-gray-50 flex items-center justify-between">
                                    <p className="text-xl font-black text-pink-600">₹{book.price}</p>
                                    <div className="text-right">
                                        <span className="text-[10px] font-bold text-gray-400 uppercase block">Stock</span>
                                        <span className={`text-xs font-black ${book.quantity_available > 0 ? 'text-green-600' : 'text-red-500'}`}>
                                            {book.quantity_available > 0 ? `${book.quantity_available} copies` : 'Out of Stock'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {isModalOpen && (
                <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
                    <div className="bg-white rounded-[2.5rem] p-10 w-full max-w-xl shadow-2xl animate-in zoom-in-95 duration-200 overflow-y-auto max-h-[90vh]">
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="text-2xl font-black text-gray-900">
                                {editingBook ? 'Edit Book Details' : 'Add New Masterpiece'}
                            </h2>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                                <X className="h-6 w-6 text-gray-400" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-2 gap-6">
                                <div className="col-span-2">
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Title</label>
                                    <input
                                        type="text" placeholder="The Bhagavad Gita..." required
                                        className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl focus:ring-4 focus:ring-pink-100 outline-none transition-all font-medium"
                                        value={formData.title}
                                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Author</label>
                                    <input
                                        type="text" placeholder="Srila Prabhupada" required
                                        className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl focus:ring-4 focus:ring-pink-100 outline-none transition-all font-medium"
                                        value={formData.author}
                                        onChange={e => setFormData({ ...formData, author: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Price (₹)</label>
                                    <input
                                        type="number" placeholder="299" required
                                        className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl focus:ring-4 focus:ring-pink-100 outline-none transition-all font-medium"
                                        value={formData.price}
                                        onChange={e => setFormData({ ...formData, price: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Stock (Qty)</label>
                                    <input
                                        type="number" placeholder="50" required
                                        className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl focus:ring-4 focus:ring-pink-100 outline-none transition-all font-medium"
                                        value={formData.quantity_available}
                                        onChange={e => setFormData({ ...formData, quantity_available: e.target.value })}
                                    />
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Description</label>
                                    <textarea
                                        placeholder="Brief description of the book..."
                                        className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl focus:ring-4 focus:ring-pink-100 outline-none transition-all font-medium min-h-[100px]"
                                        value={formData.description}
                                        onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    />
                                </div>
                                <div className="col-span-2 flex items-center gap-3">
                                    <input
                                        type="checkbox" id="is_active"
                                        className="w-5 h-5 accent-pink-600 rounded"
                                        checked={formData.is_active}
                                        onChange={e => setFormData({ ...formData, is_active: e.target.checked })}
                                    />
                                    <label htmlFor="is_active" className="text-sm font-bold text-gray-700">Display this book to users (Active)</label>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Cover Image</label>
                                <div className="relative group">
                                    <input
                                        type="file" accept="image/*"
                                        id="book-upload"
                                        onChange={handleImageUpload}
                                        className="hidden"
                                    />
                                    <label
                                        htmlFor="book-upload"
                                        className="flex items-center justify-center gap-3 w-full bg-gray-50 border-2 border-dashed border-gray-200 p-8 rounded-[2rem] cursor-pointer hover:bg-pink-50 hover:border-pink-200 transition-all group"
                                    >
                                        {formData.cover_image_url ? (
                                            <div className="flex items-center gap-4">
                                                <img src={formData.cover_image_url} className="h-16 w-12 object-cover rounded-lg shadow-md" alt="Preview" />
                                                <span className="text-sm font-bold text-pink-600">Change Cover</span>
                                            </div>
                                        ) : (
                                            <>
                                                <Upload className="h-6 w-6 text-gray-400 group-hover:text-pink-500" />
                                                <span className="text-sm font-bold text-gray-500 group-hover:text-pink-600">Upload High-Res Cover</span>
                                            </>
                                        )}
                                    </label>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="w-full py-5 bg-pink-600 text-white rounded-3xl font-black text-lg shadow-xl shadow-pink-200 hover:bg-pink-700 hover:-translate-y-1 transition-all active:scale-95"
                            >
                                {editingBook ? 'Update Information' : 'Publish Book'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
