
export const MOCK_USERS = [
    {
        id: '100',
        email: 'admin@devoteematrimony.com',
        password: 'admin', // Simple for mock
        full_name: 'Admin Devotee',
        role: 'admin',
        is_admin: true,
        is_approved: true,
        profile_created: true,
    },
    {
        id: '101',
        email: 'user@example.com',
        password: 'password',
        full_name: 'Bhakta John',
        role: 'user',
        is_admin: false,
        is_approved: true,
        profile_created: true,
        details: {
            gender: 'male',
            age: 28,
            initiated: true,
            initiated_name: 'Jagannatha Das',
            center: 'ISKCON London',
            location: 'London, UK'
        }
    },
    {
        id: '102',
        email: 'newuser@example.com',
        password: 'password',
        full_name: 'New Bhaktin',
        role: 'user',
        is_admin: false,
        is_approved: false, // Pending
        profile_created: false,
    }
];

export const MOCK_BOOKS = [
    { id: 1, title: 'Bhagavad Gita As It Is', author: 'A.C. Bhaktivedanta Swami Prabhupada', price: 500, image: 'https://placehold.co/300x450/orange/white?text=Gita' },
    { id: 2, title: 'Srimad Bhagavatam Canto 1', author: 'A.C. Bhaktivedanta Swami Prabhupada', price: 750, image: 'https://placehold.co/300x450/orange/white?text=Bhagavatam' },
    { id: 3, title: 'Nectar of Devotion', author: 'A.C. Bhaktivedanta Swami Prabhupada', price: 400, image: 'https://placehold.co/300x450/orange/white?text=NOD' },
];

export const MOCK_COURSES = [
    { id: 1, title: 'Bhakti Sastri', duration: '12 Months', difficulty: 'Intermediate', instructor: 'HG Chaitanya Charan Das', price: 5000 },
    { id: 2, title: 'Discover Yourself', duration: '6 Sessions', difficulty: 'Beginner', instructor: 'HG Radheshyam Das', price: 1000 },
];

export const MOCK_CENTERS = [
    'ISKCON Mayapur',
    'ISKCON Vrindavan',
    'ISKCON Mumbai (Juhu)',
    'ISKCON London',
    'ISKCON New York',
    'ISKCON Bangalore',
    'ISKCON Pune',
];
