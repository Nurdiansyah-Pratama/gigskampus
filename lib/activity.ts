import type { Prisma } from "@prisma/client";

type DbClient = Prisma.TransactionClient;

export async function recordActivity(
  db: DbClient,
  params: {
    userId: string;
    type: string;
    description: string;
    link?: string | null;
  }
) {
  return db.activityLog.create({
    data: {
      userId: params.userId,
      type: params.type,
      description: params.description,
      link: params.link ?? null
    }
  });
}

export async function createNotification(
  db: DbClient,
  params: {
    userId: string;
    title: string;
    message: string;
    type: string;
    link?: string | null;
  }
) {
  return db.notification.create({
    data: {
      userId: params.userId,
      title: params.title,
      message: params.message,
      type: params.type,
      link: params.link ?? null
    }
  });
}
