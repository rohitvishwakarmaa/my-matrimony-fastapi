import api from '../api/client';

const TOKEN_KEY = 'devotee_auth_token';
const USER_KEY = 'devotee_user';

export const authService = {
    login: async (email, password) => {
        const formData = new FormData();
        formData.append('username', email); // FastAPI OAuth2PasswordRequestForm expects 'username'
        formData.append('password', password);

        const response = await api.post('/auth/access-token', formData, {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        });

        const { access_token } = response.data;
        localStorage.setItem(TOKEN_KEY, access_token);

        // Fetch user profile after login
        const userResponse = await api.get('/users/me');
        const user = userResponse.data;

        try {
            const userId = user._id || user.id;
            const profileResponse = await api.get(`/users/${userId}/profile`);
            if (profileResponse.data) {
                user.profile_created = true;
                user.is_approved = profileResponse.data.is_approved || false; // Assuming profile has approval status? 
                // Actually User model has status. User.status == 'active' means approved?
                // backend/app/models/users.py: UserStatus.pending_approval
                // backend/app/schemas/users.py: UserOut has status.

                // Let's check status from user object.
                user.is_approved = user.status === 'active';
            }
        } catch (e) {
            user.profile_created = false;
            user.is_approved = false;
        }

        localStorage.setItem(USER_KEY, JSON.stringify(user));

        return { user, token: access_token };
    },

    register: async (data) => {
        const response = await api.post('/auth/register', data);
        return response.data;
    },

    logout: () => {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
    },

    getCurrentUser: () => {
        const userStr = localStorage.getItem(USER_KEY);
        return userStr ? JSON.parse(userStr) : null;
    },

    syncProfile: async () => {
        const userResponse = await api.get('/users/me');
        const user = userResponse.data;

        // Match status etc.
        user.is_approved = user.status === 'active';

        try {
            const userId = user._id || user.id;
            const profileResponse = await api.get(`/users/${userId}/profile`);
            if (profileResponse.data) {
                user.profile_created = true;
            }
        } catch (e) {
            user.profile_created = false;
        }

        localStorage.setItem(USER_KEY, JSON.stringify(user));
        return { user };
    },

    updateUser: async (updatedData) => {
        const response = await api.put('/users/me', updatedData);
        const updatedUser = response.data;
        localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
        return updatedUser;
    }
};
