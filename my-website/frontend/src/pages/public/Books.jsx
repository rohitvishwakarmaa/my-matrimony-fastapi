import React, { useEffect, useState } from 'react';
import { bookService } from '../../services/bookService';
import { purchaseService } from '../../services/purchaseService';
import { useAuth } from '../../context/AuthContext';
import { ShoppingCart, X, Truck, CheckCircle, Package } from 'lucide-react';

const PurchaseModal = ({ book, isOpen, onClose, onSuccess }) => {
    const { user } = useAuth();
    const [formData, setFormData] = useState({
        full_name: user?.full_name || '',
        email: user?.email || '',
        phone: user?.phone_number || '',
        delivery_address: '',
        city: '',
        state: '',
        pincode: '',
        quantity: 1
    });
    const [loading, setLoading] = useState(false);

    if (!isOpen || !book) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await purchaseService.createPurchase({
                item_type: 'book',
                item_id: book.id || book._id,
                amount_paid: book.price * formData.quantity,
                transaction_id: `TXN-${Date.now()}`,
                notes: `Purchase of ${formData.quantity}x ${book.title}`,
                ...formData
            });
            onSuccess();
        } catch (error) {
            alert(error.response?.data?.detail || "Purchase failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
            <div className="bg-white rounded-[2rem] p-8 max-w-2xl w-full relative z-10 shadow-2xl animate-pop-in max-h-[90vh] overflow-y-auto">
                <button onClick={onClose} className="absolute top-6 right-6 text-gray-400 hover:text-gray-600">
                    <X className="h-6 w-6" />
                </button>
                <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-pink-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <Package className="h-8 w-8 text-pink-600" />
                    </div>
                    <h3 className="text-2xl font-display font-bold text-gray-900">Order Details</h3>
                    <p className="text-gray-500 text-sm mt-1">Order for <span className="text-pink-600 font-bold">"{book.title}"</span></p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
                            <input type="text" required className="w-full bg-gray-50 border border-gray-100 rounded-xl p-3 text-sm outline-none focus:border-pink-300"
                                value={formData.full_name} onChange={e => setFormData({ ...formData, full_name: e.target.value })} />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Email</label>
                            <input type="email" required className="w-full bg-gray-50 border border-gray-100 rounded-xl p-3 text-sm outline-none focus:border-pink-300"
                                value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Phone</label>
                            <input type="text" required className="w-full bg-gray-50 border border-gray-100 rounded-xl p-3 text-sm outline-none focus:border-pink-300"
                                value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Quantity</label>
                            <input type="number" min="1" max={book.quantity_available} required className="w-full bg-gray-50 border border-gray-100 rounded-xl p-3 text-sm outline-none focus:border-pink-300"
                                value={formData.quantity} onChange={e => setFormData({ ...formData, quantity: parseInt(e.target.value) })} />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                            <Truck className="h-3 w-3 text-pink-500" /> Shipping Address
                        </label>
                        <textarea required placeholder="House No, Street, Landmark..." className="w-full bg-gray-50 border border-gray-100 rounded-xl p-3 text-sm outline-none focus:border-pink-300 min-h-[80px]"
                            value={formData.delivery_address} onChange={e => setFormData({ ...formData, delivery_address: e.target.value })} />
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">City</label>
                            <input type="text" required className="w-full bg-gray-50 border border-gray-100 rounded-xl p-3 text-sm outline-none focus:border-pink-300"
                                value={formData.city} onChange={e => setFormData({ ...formData, city: e.target.value })} />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">State</label>
                            <input type="text" required className="w-full bg-gray-50 border border-gray-100 rounded-xl p-3 text-sm outline-none focus:border-pink-300"
                                value={formData.state} onChange={e => setFormData({ ...formData, state: e.target.value })} />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Pincode</label>
                            <input type="text" required className="w-full bg-gray-50 border border-gray-100 rounded-xl p-3 text-sm outline-none focus:border-pink-300"
                                value={formData.pincode} onChange={e => setFormData({ ...formData, pincode: e.target.value })} />
                        </div>
                    </div>

                    <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-gray-500 text-[10px] font-black uppercase tracking-widest">Total Price</span>
                            <span className="text-pink-600 font-black text-xl">₹{book.price * formData.quantity}</span>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-[3px] hover:bg-black transition-all shadow-xl shadow-gray-200 disabled:opacity-50"
                    >
                        {loading ? 'Processing...' : 'Confirm & Pay'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default function Books() {
    const { isAuthenticated } = useAuth();
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedBook, setSelectedBook] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    useEffect(() => {
        const fetchBooks = async () => {
            try {
                const data = await bookService.getAllBooks();
                setBooks(Array.isArray(data) ? data : []);
            } catch (error) {
                console.error("Failed to fetch books", error);
            } finally {
                setLoading(false);
            }
        };
        fetchBooks();
    }, []);

    const handleBuy = (book) => {
        if (!isAuthenticated) {
            alert("Please login to purchase books.");
            return;
        }
        setSelectedBook(book);
        setIsModalOpen(true);
    };

    const handleSuccess = () => {
        setIsModalOpen(false);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
    };

    if (loading) return <div className="text-center py-12">Loading spiritual literatures...</div>;

    return (
        <div className="bg-white min-h-screen py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-display font-bold text-gray-900 mb-4">Spiritual Literature</h1>
                    <p className="text-gray-600 max-w-2xl mx-auto">
                        Enlighten your path with authorized Vedic scriptures and contemporary guides.
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {books.map((book) => (
                        <div key={book.id || book._id} className="bg-white rounded-3xl border border-gray-100 overflow-hidden hover:shadow-2xl transition-all duration-500 group">
                            <div className="aspect-[2/3] overflow-hidden bg-gray-50 relative">
                                <img
                                    src={book.cover_image_url || book.image || `https://placehold.co/400x600/pink/white?text=${(book.title || 'Book')[0]}`}
                                    alt={book.title}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                                />
                                <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 flex flex-col justify-end">
                                    <button
                                        onClick={() => handleBuy(book)}
                                        className="bg-white text-gray-900 w-full py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-pink-600 hover:text-white transition-colors"
                                    >
                                        Buy Now
                                    </button>
                                </div>
                                {book.quantity_available <= 0 && (
                                    <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center p-4">
                                        <span className="bg-red-500 text-white px-4 py-2 rounded-lg font-black text-[10px] uppercase tracking-widest shadow-lg">Out of Stock</span>
                                    </div>
                                )}
                            </div>
                            <div className="p-6">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="bg-pink-50 text-pink-600 text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-widest">{book.category || 'Spiritual'}</span>
                                    <div className="h-px flex-1 bg-pink-100/50"></div>
                                </div>
                                <h3 className="font-display font-bold text-lg text-gray-900 line-clamp-1 group-hover:text-pink-600 transition-colors" title={book.title}>{book.title}</h3>
                                <p className="text-xs font-bold text-gray-400 mt-0.5">By {book.author}</p>
                                <div className="flex items-center justify-between mt-6">
                                    <div>
                                        <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest mb-0.5">Price</p>
                                        <span className="text-xl font-black text-pink-600">₹{book.price}</span>
                                    </div>
                                    <button
                                        onClick={() => handleBuy(book)}
                                        disabled={book.quantity_available <= 0}
                                        className={`p-4 rounded-2xl transition-all duration-300 ${book.quantity_available <= 0 ? 'bg-gray-100 text-gray-300' : 'bg-pink-50 text-pink-600 hover:bg-pink-600 hover:text-white shadow-lg shadow-pink-50'}`}
                                    >
                                        <ShoppingCart className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Modals */}
                <PurchaseModal
                    book={selectedBook}
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={handleSuccess}
                />

                {/* Success Toast */}
                {showSuccess && (
                    <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 animate-slide-up">
                        <div className="bg-green-600 text-white px-8 py-4 rounded-2xl shadow-2xl flex items-center gap-4">
                            <CheckCircle className="h-6 w-6" />
                            <div>
                                <p className="font-black text-xs uppercase tracking-widest">Purchase Successful!</p>
                                <p className="text-[10px] opacity-80">Your order has been placed and is being prepared.</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
