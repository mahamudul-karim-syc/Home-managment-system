
import React, { useState, useEffect, useCallback } from "react";

const UserAll = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");

    const BaseUrl = import.meta.env.VITE_API_URL;

    // Fetch All Users
    const fetchUsers = useCallback(async () => {
        try {
            setError("");
            setRefreshing(true);

            const token = localStorage.getItem("hossing_tocken");

            if (!token) {
                throw new Error("Authentication token not found. Please login.");
            }

            const response = await fetch(
                `${BaseUrl}/admin/users/all`,
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            if (!response.ok) {
                const message = await response.text();
                throw new Error(
                    `Failed to load users (${response.status}): ${message}`
                );
            }

            const data = await response.json();

            if (!Array.isArray(data)) {
                throw new Error("Invalid API response. Expected an array.");
            }

            setUsers(data);

        } catch (err) {
            console.error("User Fetch Error:", err);
            setError(err.message || "Something went wrong");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [BaseUrl]);

    // Initial Load + Auto Refresh
    useEffect(() => {
        fetchUsers();

        const interval = setInterval(() => {
            fetchUsers();
        }, 10000);

        return () => clearInterval(interval);
    }, [fetchUsers]);

    // Search Users
    const filteredUsers = users.filter((user) => {
        const searchText = search.toLowerCase();

        const userName = (
            user.name ||
            `${user.first_name || ""} ${user.last_name || ""}`
        ).toLowerCase();

        return (
            String(user.id || "").toLowerCase().includes(searchText) ||
            userName.includes(searchText) ||
            (user.email || "").toLowerCase().includes(searchText) ||
            (user.role || "").toLowerCase().includes(searchText) ||
            (user.phone || "").toLowerCase().includes(searchText)
        );
    });

    // Statistics
    const totalUsers = users.length;

    const adminUsers = users.filter(
        (user) => user.role === "admin"
    ).length;

    const regularUsers = totalUsers - adminUsers;

    // Loading
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                    <p className="mt-4 text-gray-600 font-medium">
                        Loading users...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 p-4 md:p-8">

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">

                <div>
                    <h1 className="text-3xl font-bold text-gray-800">
                        User Management
                    </h1>

                    <p className="text-gray-500 mt-2">
                        Manage and monitor all registered users.
                    </p>
                </div>

                <button
                    onClick={fetchUsers}
                    disabled={refreshing}
                    className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white px-5 py-3 rounded-lg font-semibold transition"
                >
                    {refreshing ? "Refreshing..." : "↻ Refresh Users"}
                </button>
            </div>

            {/* Error */}
            {error && (
                <div className="bg-red-100 border border-red-300 text-red-700 p-4 rounded-lg mb-6">
                    <p className="font-semibold">{error}</p>

                    <button
                        onClick={fetchUsers}
                        className="mt-2 underline font-semibold"
                    >
                        Try Again
                    </button>
                </div>
            )}

            {/* Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">

                <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-blue-500">
                    <p className="text-gray-500">Total Users</p>
                    <h2 className="text-3xl font-bold text-gray-800 mt-2">
                        {totalUsers}
                    </h2>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-purple-500">
                    <p className="text-gray-500">Admin Users</p>
                    <h2 className="text-3xl font-bold text-purple-600 mt-2">
                        {adminUsers}
                    </h2>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-green-500">
                    <p className="text-gray-500">Regular Users</p>
                    <h2 className="text-3xl font-bold text-green-600 mt-2">
                        {regularUsers}
                    </h2>
                </div>

            </div>

            {/* User Table */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">

                {/* Table Header */}
                <div className="p-5 flex flex-col md:flex-row justify-between gap-4">

                    <h2 className="text-xl font-bold text-gray-800">
                        All Users
                    </h2>

                    <input
                        type="text"
                        placeholder="Search by name, email, role..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="border border-gray-300 rounded-lg px-4 py-2 w-full md:w-80 outline-none focus:ring-2 focus:ring-blue-500"
                    />

                </div>

                {/* Table */}
                <div className="overflow-x-auto">

                    <table className="w-full text-left">

                        <thead className="bg-gray-100 text-gray-600 uppercase text-sm">
                            <tr>
                                <th className="p-4">ID</th>
                                {/* <th className="p-4">User</th> */}
                                <th className="p-4">Email</th>
                                <th className="p-4">Role</th>
                                <th className="p-4">Phone</th>
                                {/* <th className="p-4 text-center">Action</th> */}
                            </tr>
                        </thead>

                        <tbody>

                            {filteredUsers.length > 0 ? (
                                filteredUsers.map((user) => (

                                    <tr
                                        key={user.id}
                                        className="border-b hover:bg-gray-50 transition"
                                    >
                                        <td className="p-4 text-gray-600">
                                            {user.id}
                                        </td>

                                        {/* <td className="p-4">
                                            <div className="font-semibold text-gray-800">
                                                {user.name ||
                                                    `${user.first_name || ""} ${user.last_name || ""}` ||
                                                    "Unknown User"}
                                            </div>
                                        </td> */}

                                        <td className="p-4 text-gray-600">
                                            {user.email || "N/A"}
                                        </td>

                                        <td className="p-4">
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                                    user.role === "admin"
                                                        ? "bg-purple-100 text-purple-700"
                                                        : "bg-green-100 text-green-700"
                                                }`}
                                            >
                                                {user.role || "user"}
                                            </span>
                                        </td>

                                        <td className="p-4 text-gray-600">
                                            {user.phone || "N/A"}
                                        </td>

                                        {/* <td className="p-4 text-center">
                                            <button
                                                onClick={() => {
                                                    window.location.href =
                                                        `/admin/users/${user.id}`;
                                                }}
                                                className="bg-blue-100 hover:bg-blue-600 hover:text-white text-blue-600 px-4 py-2 rounded-lg text-sm font-semibold transition"
                                            >
                                                View Details
                                            </button>
                                        </td> */}

                                    </tr>

                                ))
                            ) : (
                                <tr>
                                    <td
                                        colSpan="6"
                                        className="text-center p-10 text-gray-500"
                                    >
                                        {search
                                            ? "No matching users found."
                                            : "No users available."}
                                    </td>
                                </tr>
                            )}

                        </tbody>

                    </table>

                </div>

                {/* Footer */}
                <div className="p-5 border-t text-sm text-gray-500">
                    Showing {filteredUsers.length} of {totalUsers} users
                </div>

            </div>

        </div>
    );
};

export default UserAll;
