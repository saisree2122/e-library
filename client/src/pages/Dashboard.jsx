import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../context/authStore';
import useTheme from '../context/themeStore';
import api from '../services/api';

export default function Dashboard() {
  const { user } = useAuth();
  const { isDarkMode } = useTheme();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalResources: 0,
    userResources: 0,
    userBookmarks: 0,
    userComments: 0,
    userRating: 0
  });

  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    fetchDashboardData();
  }, [user, navigate]);

  const fetchDashboardData = async () => {
    try {
      let totalResources = 0;
      let userResources = 0;
      let userBookmarks = 0;
      let userComments = 0;
      let userRating = 0;
      let resources = [];

      // ---------- RESOURCES ----------
      try {
        const resourcesRes = await api.get('/resources');
        resources = Array.isArray(resourcesRes.data) ? resourcesRes.data : [];
        totalResources = resources.length;

        userResources = resources.filter(
          (r) =>
            r.uploadedBy?._id === user.id ||
            r.uploadedBy?.id === user.id ||
            r.uploadedBy === user.id
        ).length;
      } catch (err) {
        console.error('Resources fetch failed:', err.response?.data || err.message);
      }

      // ---------- BOOKMARKS ----------
      try {
        const bookmarksRes = await api.get('/bookmarks');
        const bookmarks = Array.isArray(bookmarksRes.data) ? bookmarksRes.data : [];
        userBookmarks = bookmarks.length;
      } catch (err) {
        console.error('Bookmarks fetch failed:', err.response?.data || err.message);
      }

      // ---------- COMMENTS ----------
      try {
        // only fetch comments for all resources if resources exist
        let allComments = [];

        for (const resource of resources) {
          try {
            const commentsRes = await api.get(`/comments?resourceId=${resource._id}`);
            const comments = Array.isArray(commentsRes.data) ? commentsRes.data : [];
            allComments = [...allComments, ...comments];
          } catch (err) {
            console.error(`Comments fetch failed for ${resource._id}:`, err.response?.data || err.message);
          }
        }

        userComments = allComments.filter(
          (c) =>
            c.userId?._id === user.id ||
            c.userId?.id === user.id ||
            c.userId === user.id
        ).length;
      } catch (err) {
        console.error('Comments fetch failed:', err.response?.data || err.message);
      }

      setStats({
        totalResources,
        userResources,
        userBookmarks,
        userComments,
        userRating
      });

      // Recent approved resources
      const recent = resources
        .filter((r) => r.status === 'approved')
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);

      setRecentActivity(recent);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className={`text-lg ${isDarkMode ? 'text-gray-300' : 'text-stone-600'}`}>
          Loading dashboard...
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className={`text-3xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-stone-800'}`}>
          Welcome back, {user.name}! 👋
        </h1>
        <p className={isDarkMode ? 'text-gray-300' : 'text-stone-600'}>
          Here's what's happening in your E-Library
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className={`rounded-xl shadow-lg p-6 border ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-stone-200'}`}>
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-stone-600'}`}>Total Resources</p>
              <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-stone-800'}`}>{stats.totalResources}</p>
            </div>
          </div>
        </div>

        <div className={`rounded-xl shadow-lg p-6 border ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-stone-200'}`}>
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
              </svg>
            </div>
            <div className="ml-4">
              <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-stone-600'}`}>Your Uploads</p>
              <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-stone-800'}`}>{stats.userResources}</p>
            </div>
          </div>
        </div>

        <div className={`rounded-xl shadow-lg p-6 border ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-stone-200'}`}>
          <div className="flex items-center">
            <div className="p-3 bg-amber-100 rounded-lg">
              <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-stone-600'}`}>Your Shelf</p>
              <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-stone-800'}`}>{stats.userBookmarks}</p>
            </div>
          </div>
        </div>

        <div className={`rounded-xl shadow-lg p-6 border ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-stone-200'}`}>
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-stone-600'}`}>Your Comments</p>
              <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-stone-800'}`}>{stats.userComments}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions + Recent */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className={`rounded-xl shadow-lg p-6 border ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-stone-200'}`}>
          <h2 className={`text-xl font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-stone-800'}`}>Quick Actions</h2>
          <div className="space-y-3">
            <button onClick={() => navigate('/upload')} className={`w-full flex items-center justify-between p-4 rounded-lg transition-colors ${isDarkMode ? 'bg-amber-900/30 border border-amber-700 hover:bg-amber-900/50' : 'bg-amber-50 border border-amber-200 hover:bg-amber-100'}`}>
              <span className={`font-medium ${isDarkMode ? 'text-white' : 'text-stone-800'}`}>Upload New Resource</span>
              <span>›</span>
            </button>

            <button onClick={() => navigate('/')} className={`w-full flex items-center justify-between p-4 rounded-lg transition-colors ${isDarkMode ? 'bg-gray-700 border border-gray-600 hover:bg-gray-600' : 'bg-stone-50 border border-stone-200 hover:bg-stone-100'}`}>
              <span className={`font-medium ${isDarkMode ? 'text-white' : 'text-stone-800'}`}>Browse Library</span>
              <span>›</span>
            </button>

            <button onClick={() => navigate('/bookmarks')} className={`w-full flex items-center justify-between p-4 rounded-lg transition-colors ${isDarkMode ? 'bg-gray-700 border border-gray-600 hover:bg-gray-600' : 'bg-stone-50 border border-stone-200 hover:bg-stone-100'}`}>
              <span className={`font-medium ${isDarkMode ? 'text-white' : 'text-stone-800'}`}>View My Shelf</span>
              <span>›</span>
            </button>

            {user.role === 'admin' && (
              <button onClick={() => navigate('/admin')} className="w-full flex items-center justify-between p-4 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors">
                <span className="font-medium text-stone-800">Admin Panel</span>
                <span>›</span>
              </button>
            )}
          </div>
        </div>

        <div className={`rounded-xl shadow-lg p-6 border ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-stone-200'}`}>
          <h2 className={`text-xl font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-stone-800'}`}>Recent Library Activity</h2>
          {recentActivity.length === 0 ? (
            <p className={`text-center py-8 ${isDarkMode ? 'text-gray-400' : 'text-stone-500'}`}>No recent activity</p>
          ) : (
            <div className="space-y-3">
              {recentActivity.map(resource => (
                <div key={resource._id} className={`flex items-center p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-stone-50'}`}>
                  <div className="flex-1">
                    <h4 className={`font-medium text-sm ${isDarkMode ? 'text-white' : 'text-stone-800'}`}>{resource.title}</h4>
                    <p className={`text-xs ${isDarkMode ? 'text-gray-300' : 'text-stone-600'}`}>
                      {resource.subject} • {new Date(resource.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={() => navigate(`/resource/${resource._id}`)}
                    className="px-3 py-1 text-xs bg-amber-600 text-white rounded hover:bg-amber-700 transition-colors"
                  >
                    View
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Profile */}
      <div className={`mt-8 rounded-xl shadow-lg p-6 border ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-stone-200'}`}>
        <h2 className={`text-xl font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-stone-800'}`}>Your Profile</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className={`text-center p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-stone-50'}`}>
            <div className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-stone-800'}`}>{user.name}</div>
            <div className={`text-sm capitalize ${isDarkMode ? 'text-gray-300' : 'text-stone-600'}`}>{user.role}</div>
          </div>
          <div className={`text-center p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-stone-50'}`}>
            <div className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-stone-800'}`}>{user.email}</div>
            <div className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-stone-600'}`}>Email Address</div>
          </div>
          <div className={`text-center p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-stone-50'}`}>
            <div className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-stone-800'}`}>
              {new Date().toLocaleDateString()}
            </div>
            <div className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-stone-600'}`}>Today's Date</div>
          </div>
        </div>
      </div>
    </div>
  );
}