import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2, Search, UserPlus } from "lucide-react";
import { userApi } from "../api/userApi";
import type { User } from "../../../types/User";
import Card from "../../../components/ui/Card";
import Table from "../../../components/ui/Table";
import Badge from "../../../components/ui/Badge";
import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";
import { formatDate } from "../../../utils/formatDate";

export default function UsersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: userApi.getAllUsers,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => userApi.deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      setDeleteTarget(null);
    },
  });

  const users = (Array.isArray(data) ? data : (data as any)?.users) || [];

  const filteredUsers = users.filter(
    (u: User) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    {
      key: "name",
      header: "User",
      render: (user: User) => (
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-sm font-semibold">
            {user.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <p className="font-medium text-surface-900">{user.name}</p>
            <p className="text-xs text-surface-500">{user.email}</p>
          </div>
        </div>
      ),
    },

    // 🟢 ONLINE STATUS
    {
      key: "status",
      header: "Status",
      render: () => (
        <Badge
          variant={"success"}
        >
          {"Online"}
        </Badge>
      ),
    },

    {
      key: "role",
      header: "Role",
      render: (user: User) => (
        <Badge variant={user.role === "admin" ? "info" : "default"}>
          {user.role === "admin" ? "Admin" : "User"}
        </Badge>
      ),
    },

    // 🕒 LAST LOGIN
    {
      key: "lastLogin",
      header: "Last Login",
      render: (user: User) => (
        <span className="text-surface-600 text-sm">
          {user.updatedAt ? formatDate(user.updatedAt) : "Never"}
        </span>
      ),
    },

    {
      key: "createdAt",
      header: "Joined",
      render: (user: User) => (
        <span className="text-surface-600">
          {user.createdAt ? formatDate(user.createdAt) : "N/A"}
        </span>
      ),
    },

    {
      key: "actions",
      header: "Actions",
      render: (user: User) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setDeleteTarget(user)}
          className="text-danger-500 hover:text-danger-700 hover:bg-danger-50"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">
            User Management
          </h1>
          <p className="text-surface-500 mt-1">
            {filteredUsers.length} users •{" "}
            {filteredUsers.length} online
          </p>
        </div>

        <Button className="gap-2">
          <UserPlus className="h-4 w-4" />
          Invite User
        </Button>
      </div>

      {/* Search */}
      <Card padding="none">
        <div className="p-4 border-b border-surface-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-surface-400" />
            <input
              type="text"
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-surface-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
            />
          </div>
        </div>

        <Table
          columns={columns}
          data={filteredUsers}
          keyExtractor={(user) => user._id}
          isLoading={isLoading}
          emptyMessage="No users found"
        />
      </Card>

      {/* Delete Modal */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete User"
        size="sm"
      >
        <div className="space-y-4">
          <p>
            Delete{" "}
            <span className="font-semibold">{deleteTarget?.name}</span>?
          </p>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              isLoading={deleteMutation.isPending}
              onClick={() =>
                deleteTarget && deleteMutation.mutate(deleteTarget._id)
              }
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}