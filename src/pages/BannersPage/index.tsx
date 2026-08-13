"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  bannersService,
  Banner,
  BannerPayload,
} from "@/services/banners.service";
import { showToast } from "@/components/ui/Toast";
import DeleteConfirmModal from "@/components/ui/DeleteConfirmModal";
import BannerHeader from "./BannerHeader";
import BannerCardList from "./BannerCardList";
import BannerModal from "./BannerModal";

export default function BannersPage() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBanner, setSelectedBanner] = useState<Banner | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const { data: bannersResponse, isLoading } = useQuery({
    queryKey: ["banners-list"],
    queryFn: bannersService.getBanners,
  });

  const banners = bannersResponse?.data || [];

  // Mutations
  const createMutation = useMutation({
    mutationFn: bannersService.createBanner,
    onSuccess: (res) => {
      if (res.success) {
        showToast.success("Berhasil", "Banner/Iklan baru dikonfigurasi.");
        queryClient.invalidateQueries({ queryKey: ["banners-list"] });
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
      payload: Partial<BannerPayload>;
    }) => bannersService.updateBanner(id, payload),
    onSuccess: (res) => {
      if (res.success) {
        showToast.success("Berhasil", "Pengaturan banner diperbarui.");
        queryClient.invalidateQueries({ queryKey: ["banners-list"] });
      } else {
        showToast.error("Gagal", res.message || "Terjadi kesalahan.");
      }
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      bannersService.toggleStatus(id, isActive),
    onSuccess: (res) => {
      if (res.success) {
        showToast.info(
          "Status Diubah",
          "Status tayang banner berhasil disesuaikan.",
        );
        queryClient.invalidateQueries({ queryKey: ["banners-list"] });
      }
    },
  });

  const deleteMutation = useMutation({
    mutationFn: bannersService.deleteBanner,
    onSuccess: (res) => {
      if (res.success) {
        showToast.success("Berhasil Hapus", "Slot iklan dihapus.");
        queryClient.invalidateQueries({ queryKey: ["banners-list"] });
      }
    },
  });

  const handleSave = async (payload: BannerPayload) => {
    if (selectedBanner) {
      await updateMutation.mutateAsync({ id: selectedBanner.id, payload });
    } else {
      await createMutation.mutateAsync(payload);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!pendingDeleteId) return;

    await deleteMutation.mutateAsync(pendingDeleteId);
    setPendingDeleteId(null);
  };

  return (
    <div className="space-y-6 md:space-y-8">
      <BannerHeader
        onAddClick={() => {
          setSelectedBanner(null);
          setIsModalOpen(true);
        }}
      />

      <BannerCardList
        banners={banners}
        isLoading={isLoading}
        onEdit={(banner) => {
          setSelectedBanner(banner);
          setIsModalOpen(true);
        }}
        onDelete={(id) => setPendingDeleteId(id)}
        onToggleStatus={(id, currentActive) =>
          toggleStatusMutation.mutate({ id, isActive: !currentActive })
        }
      />

      <BannerModal
        isOpen={isModalOpen}
        banner={selectedBanner}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSave}
      />

      <DeleteConfirmModal
        isOpen={Boolean(pendingDeleteId)}
        title="Konfirmasi Hapus Slot Iklan"
        description="Slot iklan yang dihapus akan hilang dari sistem secara permanen."
        onClose={() => setPendingDeleteId(null)}
        onConfirm={handleDeleteConfirm}
        isLoading={deleteMutation.status === "pending"}
      />
    </div>
  );
}
