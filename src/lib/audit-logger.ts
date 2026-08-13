import { prisma } from "@/lib/prisma";

export interface AuditLogInput {
  userId: string;
  action: "CREATE" | "UPDATE" | "DELETE" | "LOGIN" | "LOGOUT";
  module: string; // contoh: 'CATEGORIES', 'ARTICLES', 'AUTH', 'USERS'
  description: string;
  ipAddress?: string;
}

export async function createAuditLog(input: AuditLogInput) {
  try {
    if (!input.userId) {
      console.error(
        "[AuditLog Error] userId kosong/undefined. Log dibatalkan.",
      );
      return;
    }

    const newLog = await prisma.activityLog.create({
      data: {
        userId: String(input.userId),
        action: input.action,
        module: input.module,
        description: input.description,
        ipAddress: input.ipAddress || "127.0.0.1", // Tetap disimpan di DB
      },
    });

    console.log(
      `[AuditLog Success] Log #${newLog.id} tercatat untuk modul ${input.module}`,
    );
  } catch (error) {
    console.error("[AuditLog DB Error] Gagal menyimpan log:", error);
  }
}
