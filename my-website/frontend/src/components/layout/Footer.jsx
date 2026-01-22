import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
    return (
        <footer className="bg-pink-900 text-pink-50 pt-16 pb-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">

                    {/* About Column */}
                    <div className="space-y-4">
                        <h3 className="text-xl font-display font-bold text-white mb-4">Devotee Matrimony</h3>
                        <p className="text-pink-200/80 text-sm leading-relaxed">
                            Serving the devotee community by facilitating Krishna-conscious unions.
                            Our mission is to help you find a partner to serve Sri Guru and Gauranga together.
                        </p>
                        <div className="flex space-x-4 pt-4">
                            <a href="#" className="text-pink-200 hover:text-white transition-colors"><Facebook className="h-5 w-5" /></a>
                            <a href="#" className="text-pink-200 hover:text-white transition-colors"><Twitter className="h-5 w-5" /></a>
                            <a href="#" className="text-pink-200 hover:text-white transition-colors"><Instagram className="h-5 w-5" /></a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="text-lg font-display font-bold text-white mb-4">Quick Links</h3>
                        <ul className="space-y-2 text-sm">
                            <li><Link to="/" className="text-pink-200 hover:text-white transition-colors">Home</Link></li>
                            <li><Link to="/courses" className="text-pink-200 hover:text-white transition-colors">Courses</Link></li>
                            <li><Link to="/books" className="text-pink-200 hover:text-white transition-colors">Books</Link></li>
                            <li><Link to="/contact" className="text-pink-200 hover:text-white transition-colors">Contact Us</Link></li>
                            <li><Link to="/login" className="text-pink-200 hover:text-white transition-colors">Login</Link></li>
                        </ul>
                    </div>

                    {/* Resources */}
                    <div>
                        <h3 className="text-lg font-display font-bold text-white mb-4">Resources</h3>
                        <ul className="space-y-2 text-sm">
                            <li><Link to="/horoscope" className="text-pink-200 hover:text-white transition-colors">Vedic Horoscope</Link></li>
                            <li><Link to="/menus" className="text-pink-200 hover:text-white transition-colors">Vaishnava Calendar</Link></li>
                            <li><Link to="/yagya" className="text-pink-200 hover:text-white transition-colors">Yagya Services</Link></li>
                            <li><Link to="/guide" className="text-pink-200 hover:text-white transition-colors">Marriage Guide</Link></li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h3 className="text-lg font-display font-bold text-white mb-4">Contact Us</h3>
                        <ul className="space-y-4 text-sm">
                            <li className="flex items-start gap-3">
                                <MapPin className="h-5 w-5 text-pink-400 shrink-0" />
                                <span className="text-pink-200">
                                    Sri Sri Krishna Balaram Mandir,<br />
                                    Bhaktivedanta Swami Marg,<br />
                                    Raman Reti, Vrindavan
                                </span>
                            </li>
                            <li className="flex items-center gap-3">
                                <Phone className="h-5 w-5 text-pink-400 shrink-0" />
                                <span className="text-pink-200">+91 98765 43210</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <Mail className="h-5 w-5 text-pink-400 shrink-0" />
                                <span className="text-pink-200">connect@devoteematrimony.com</span>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="border-t border-pink-800 pt-8 text-center text-sm text-pink-300">
                    <p>&copy; {new Date().getFullYear()} Devotee Matrimony. All rights reserved. Chant Hare Krishna and be happy.</p>
                </div>
            </div>
        </footer>
    );
}
