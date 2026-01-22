import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Clock, CheckCircle } from 'lucide-react';

export default function ApprovalStatus() {
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (user?.is_approved) {
            navigate('/matches');
        }
    }, [user, navigate]);

    return (
        <div className="min-h-screen bg-pink-50 flex items-center justify-center p-4">
            <div className="bg-white max-w-lg w-full rounded-2xl shadow-xl p-8 text-center border border-pink-100">
                <div className="w-20 h-20 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Clock className="h-10 w-10 text-pink-600" />
                </div>
                <h2 className="text-3xl font-display font-bold text-gray-900 mb-4">Profile Under Review</h2>
                <p className="text-gray-600 mb-6 leading-relaxed">
                    Hare Krishna! Your profile has been submitted successfully and is currently pending verification by our devotee counselors.
                </p>

                <div className="bg-blue-50 text-blue-800 p-4 rounded-lg text-sm mb-6">
                    Verification typically takes 24-48 hours. We check references to ensure the community remains safe and authentic.
                </div>

                <div className="border-t border-gray-100 pt-6">
                    <h4 className="font-bold text-gray-800 mb-2">What happens next?</h4>
                    <ul className="text-left text-sm text-gray-600 space-y-2">
                        <li className="flex items-start gap-2">
                            <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                            <span>Admin reviews your spiritual details.</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                            <span>Once approved, you get access to matchmaking.</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                            <span>You receive a notification email.</span>
                        </li>
                    </ul>
                </div>

                {user?.is_approved && (
                    <button
                        onClick={() => navigate('/matches')}
                        className="mt-8 btn-primary w-full"
                    >
                        Start Matching
                    </button>
                )}
            </div>
        </div>
    );
}
