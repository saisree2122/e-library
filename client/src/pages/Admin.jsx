import { useEffect, useState } from 'react';
import {
  CheckCircle,
  XCircle,
  Users,
  UserCheck,
  UserX,
  Clock
} from 'lucide-react';
import axios from 'axios';

export default function Admin() {
  const [pendingResources, setPendingResources] = useState([]);
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('pending');
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem('token');

  const authHeaders = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };

  const fetchAdminData = async () => {
    try {
      setLoading(true);

      // FETCH ALL RESOURCES
      try {
        const resourcesRes = await axios.get(
          'http://localhost:5000/api/admin/resources',
          authHeaders
        );

        const allResources = resourcesRes.data || [];

        const pendingOnly = allResources.filter(
          (resource) => resource.status === 'pending'
        );

        setPendingResources(pendingOnly);
      } catch (err) {
        console.error('Resources fetch failed:', err.response?.data || err.message);
        setPendingResources([]);
      }

      // FETCH USERS
      try {
        const usersRes = await axios.get(
          'http://localhost:5000/api/admin/users',
          authHeaders
        );

        console.log('Fetched users:', usersRes.data);
        setUsers(usersRes.data || []);
      } catch (err) {
        console.error('Users fetch failed:', err.response?.data || err.message);
        setUsers([]);
      }
    } catch (error) {
      console.error('Admin fetch error:', error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  // APPROVE RESOURCE
  const approveResource = async (id) => {
    try {
      await axios.put(
        `http://localhost:5000/api/admin/resources/${id}/approve`,
        {},
        authHeaders
      );

      alert('Resource approved successfully');
      fetchAdminData();
    } catch (error) {
      console.error('Approve error:', error.response?.data || error.message);
      alert('Failed to approve resource');
    }
  };

  // DELETE / REJECT RESOURCE
  const rejectResource = async (id) => {
    try {
      await axios.delete(
        `http://localhost:5000/api/admin/resources/${id}`,
        authHeaders
      );

      alert('Resource rejected / deleted successfully');
      fetchAdminData();
    } catch (error) {
      console.error('Reject error:', error.response?.data || error.message);
      alert('Failed to reject resource');
    }
  };

  // BLOCK / UNBLOCK USER
  const toggleBlockUser = async (id, isBlocked) => {
    try {
      if (isBlocked) {
        await axios.put(
          `http://localhost:5000/api/admin/users/unblock/${id}`,
          {},
          authHeaders
        );
        alert('User unblocked successfully');
      } else {
        await axios.put(
          `http://localhost:5000/api/admin/users/block/${id}`,
          {},
          authHeaders
        );
        alert('User blocked successfully');
      }

      // instantly remove blocked user from visible list
      setUsers((prevUsers) =>
        prevUsers.map((user) =>
          user._id === id ? { ...user, isBlocked: !isBlocked } : user
        )
      );
    } catch (error) {
      console.error('Block/Unblock error:', error.response?.data || error.message);
      alert('Failed to update user status');
    }
  };

  // COUNTS
  const visibleUsers = users.filter((user) => !user.isBlocked);
  const totalUsers = users.length;
  const activeUsers = users.filter((user) => !user.isBlocked).length;
  const blockedUsers = users.filter((user) => user.isBlocked).length;

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-slate-950 px-6 py-10 transition-colors duration-300">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-5xl font-bold text-[#1f1b2d] dark:text-white mb-2 transition-colors duration-300">
          Admin Panel
        </h1>

        <p className="text-gray-600 dark:text-slate-300 text-xl mb-10 transition-colors duration-300">
          Manage resources, users, and monitor system activity
        </p>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-gray-200 dark:border-slate-700 p-8 text-center transition-colors duration-300">
            <Clock className="mx-auto text-orange-500 mb-3" size={34} />
            <h2 className="text-4xl font-bold text-orange-500">{pendingResources.length}</h2>
            <p className="text-gray-600 dark:text-slate-300 mt-2 text-lg transition-colors duration-300">
              Pending Approvals
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-gray-200 dark:border-slate-700 p-8 text-center transition-colors duration-300">
            <Users className="mx-auto text-blue-500 mb-3" size={34} />
            <h2 className="text-4xl font-bold text-blue-500">{totalUsers}</h2>
            <p className="text-gray-600 dark:text-slate-300 mt-2 text-lg transition-colors duration-300">
              Total Users
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-gray-200 dark:border-slate-700 p-8 text-center transition-colors duration-300">
            <UserCheck className="mx-auto text-green-500 mb-3" size={34} />
            <h2 className="text-4xl font-bold text-green-500">{activeUsers}</h2>
            <p className="text-gray-600 dark:text-slate-300 mt-2 text-lg transition-colors duration-300">
              Active Users
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-gray-200 dark:border-slate-700 p-8 text-center transition-colors duration-300">
            <UserX className="mx-auto text-red-500 mb-3" size={34} />
            <h2 className="text-4xl font-bold text-red-500">{blockedUsers}</h2>
            <p className="text-gray-600 dark:text-slate-300 mt-2 text-lg transition-colors duration-300">
              Blocked Users
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden transition-colors duration-300">
          <div className="flex border-b border-gray-200 dark:border-slate-700">
            <button
              onClick={() => setActiveTab('pending')}
              className={`px-6 py-4 font-semibold transition-colors duration-300 ${
                activeTab === 'pending'
                  ? 'text-orange-500 border-b-2 border-orange-500'
                  : 'text-gray-500 dark:text-slate-300'
              }`}
            >
              Pending Approvals ({pendingResources.length})
            </button>

            <button
              onClick={() => setActiveTab('users')}
              className={`px-6 py-4 font-semibold transition-colors duration-300 ${
                activeTab === 'users'
                  ? 'text-orange-500 border-b-2 border-orange-500'
                  : 'text-gray-500 dark:text-slate-300'
              }`}
            >
              User Management ({visibleUsers.length})
            </button>

            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-6 py-4 font-semibold transition-colors duration-300 ${
                activeTab === 'analytics'
                  ? 'text-orange-500 border-b-2 border-orange-500'
                  : 'text-gray-500 dark:text-slate-300'
              }`}
            >
              Analytics
            </button>
          </div>

          <div className="p-8">
            {/* Pending Tab */}
            {activeTab === 'pending' && (
              <div>
                <h2 className="text-3xl font-semibold text-[#1f1b2d] dark:text-white mb-6 transition-colors duration-300">
                  Resource Approvals
                </h2>

                {loading ? (
                  <p className="text-gray-500 dark:text-slate-300 transition-colors duration-300">
                    Loading pending resources...
                  </p>
                ) : pendingResources.length === 0 ? (
                  <div className="text-center py-16">
                    <CheckCircle className="mx-auto text-gray-400 mb-4" size={60} />
                    <h3 className="text-2xl font-semibold text-gray-700 dark:text-white mb-2 transition-colors duration-300">
                      All caught up!
                    </h3>
                    <p className="text-gray-500 dark:text-slate-300 transition-colors duration-300">
                      No resources are waiting for approval.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {pendingResources.map((resource) => (
                      <div
                        key={resource._id}
                        className="border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4 transition-colors duration-300"
                      >
                        <div>
                          <h3 className="text-2xl font-semibold text-[#1f1b2d] dark:text-white transition-colors duration-300">
                            {resource.title}
                          </h3>
                          <p className="text-gray-600 dark:text-slate-300 mt-1 transition-colors duration-300">
                            {resource.description || 'No description provided'}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-slate-400 mt-2 transition-colors duration-300">
                            <span className="font-medium">Subject:</span> {resource.subject}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-slate-400 transition-colors duration-300">
                            <span className="font-medium">Uploaded By:</span>{' '}
                            {resource.uploadedBy?.name || 'Unknown'}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-slate-400 transition-colors duration-300">
                            <span className="font-medium">Date:</span>{' '}
                            {new Date(resource.createdAt).toLocaleDateString()}
                          </p>
                        </div>

                        <div className="flex gap-3">
                          <button
                            onClick={() => approveResource(resource._id)}
                            className="bg-green-500 hover:bg-green-600 text-white px-5 py-2 rounded-xl font-medium flex items-center gap-2 transition"
                          >
                            <CheckCircle size={18} />
                            Approve
                          </button>

                          <button
                            onClick={() => rejectResource(resource._id)}
                            className="bg-red-500 hover:bg-red-600 text-white px-5 py-2 rounded-xl font-medium flex items-center gap-2 transition"
                          >
                            <XCircle size={18} />
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
              <div>
                <h2 className="text-3xl font-semibold text-[#1f1b2d] dark:text-white mb-6 transition-colors duration-300">
                  User Management
                </h2>

                {visibleUsers.length === 0 ? (
                  <p className="text-gray-500 dark:text-slate-300 transition-colors duration-300">
                    No active users found.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="text-left border-b border-gray-200 dark:border-slate-700">
                          <th className="py-4 px-4 text-sm font-semibold text-gray-500 dark:text-slate-300 uppercase">
                            User
                          </th>
                          <th className="py-4 px-4 text-sm font-semibold text-gray-500 dark:text-slate-300 uppercase">
                            Role
                          </th>
                          <th className="py-4 px-4 text-sm font-semibold text-gray-500 dark:text-slate-300 uppercase">
                            Status
                          </th>
                          <th className="py-4 px-4 text-sm font-semibold text-gray-500 dark:text-slate-300 uppercase">
                            Joined
                          </th>
                          <th className="py-4 px-4 text-sm font-semibold text-gray-500 dark:text-slate-300 uppercase">
                            Actions
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {visibleUsers.map((user) => (
                          <tr
                            key={user._id}
                            className="border-b border-gray-100 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800/50 transition"
                          >
                            <td className="py-5 px-4">
                              <div className="font-semibold text-[#1f1b2d] dark:text-white">
                                {user.name}
                              </div>
                              <div className="text-sm text-gray-500 dark:text-slate-400">
                                {user.email}
                              </div>
                            </td>

                            <td className="py-5 px-4">
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                  user.role === 'admin'
                                    ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
                                    : user.role === 'teacher'
                                    ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                                    : 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'
                                }`}
                              >
                                {user.role}
                              </span>
                            </td>

                            <td className="py-5 px-4">
                              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400">
                                Active
                              </span>
                            </td>

                            <td className="py-5 px-4 text-gray-600 dark:text-slate-300">
                              {user.createdAt
                                ? new Date(user.createdAt).toLocaleDateString()
                                : 'N/A'}
                            </td>

                            <td className="py-5 px-4">
                              {user.role === 'admin' ? (
                                <span className="text-gray-400 text-sm">—</span>
                              ) : (
                                <button
                                  onClick={() => toggleBlockUser(user._id, user.isBlocked)}
                                  className="px-4 py-2 rounded-lg text-white text-sm font-medium transition bg-red-500 hover:bg-red-600"
                                >
                                  Block
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Analytics Tab */}
            {activeTab === 'analytics' && (
              <div>
                <h2 className="text-3xl font-semibold text-[#1f1b2d] dark:text-white mb-6 transition-colors duration-300">
                  Analytics
                </h2>
                <p className="text-gray-500 dark:text-slate-300 transition-colors duration-300">
                  Analytics section can be added later.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}