"use client";

import React, { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { usersService, UserItem, UserPayload } from "@/services/users.service";
import { Role } from "@/types/auth";
import { showToast } from "@/components/ui/Toast";
import DeleteConfirmModal from "@/components/ui/DeleteConfirmModal";
import UsersHeader from "./UsersHeader";
import UsersFilter from "./UsersFilter";
import UsersTable from "./UsersTable";
import UserModal from "./UserModal";

export default function UsersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<Role | "ALL">("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const { data: usersResponse, isLoading } = useQuery({
    queryKey: ["users-list"],
    queryFn: usersService.getUsers,
  });

  const usersList = usersResponse?.data || [];

  const filteredUsers = useMemo(() => {
    return usersList.filter((u) => {
      const matchSearch =
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase());
      const matchRole = roleFilter === "ALL" || u.role === roleFilter;
      return matchSearch && matchRole;
    });
  }, [usersList, search, roleFilter]);

  const createMutation = useMutation({
    mutationFn: usersService.createUser,
    onSuccess: (res) => {
      if (res.success) {
        showToast.success("Berhasil", "Pengguna baru berhasil ditambahkan.");
        queryClient.invalidateQueries({ queryKey: ["users-list"] });
      } else {
        showToast.error("Gagal", res.message || "Terjadi kesalahan.");
      }
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<UserPayload>;
    }) => usersService.updateUser(id, payload),
    onSuccess: (res) => {
      if (res.success) {
        showToast.success("Berhasil", "Data pengguna diperbarui.");
        queryClient.invalidateQueries({ queryKey: ["users-list"] });
      } else {
        showToast.error("Gagal", res.message || "Terjadi kesalahan.");
      }
    },
  });

  const deleteMutation = useMutation({
    mutationFn: usersService.deleteUser,
    onSuccess: (res) => {
      if (res.success) {
        showToast.success("Berhasil Hapus", "Pengguna telah dihapus.");
        queryClient.invalidateQueries({ queryKey: ["users-list"] });
      }
    },
  });

  const handleSave = async (payload: UserPayload) => {
    if (selectedUser) {
      await updateMutation.mutateAsync({ id: selectedUser.id, payload });
    } else {
      await createMutation.mutateAsync(payload);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!pendingDeleteId) return;

    try {
      await deleteMutation.mutateAsync(pendingDeleteId);
      setPendingDeleteId(null);
    } catch (error) {
      console.error("Gagal menghapus admin:", error);
    }
  };

  return (
    <div className="space-y-6 md:space-y-8">
      <UsersHeader
        onAddClick={() => {
          setSelectedUser(null);
          setIsModalOpen(true);
        }}
      />

      <UsersFilter
        search={search}
        onSearchChange={setSearch}
        roleFilter={roleFilter}
        onRoleFilterChange={setRoleFilter}
      />

      <UsersTable
        users={filteredUsers}
        isLoading={isLoading}
        onEdit={(user) => {
          setSelectedUser(user);
          setIsModalOpen(true);
        }}
        onDelete={(id) => setPendingDeleteId(id)}
      />

      <UserModal
        isOpen={isModalOpen}
        user={selectedUser}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSave}
      />

      <DeleteConfirmModal
        isOpen={Boolean(pendingDeleteId)}
        title="Konfirmasi Hapus Pengguna"
        description="Pengguna yang dihapus akan hilang dari sistem dan tidak dapat dikembalikan."
        onClose={() => setPendingDeleteId(null)}
        onConfirm={handleDeleteConfirm}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
