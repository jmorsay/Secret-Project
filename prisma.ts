import { VerificationStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { writeAuditLog } from "@/lib/audit";
import { ApiError } from "@/lib/errors";
import { getIdentityVerificationProvider } from "@/lib/verification/providers";

type SubmitIdentityVerificationInput = {
  userId: string;
  citizenshipCountry: string;
  documentBytes: Buffer;
  documentContentType: string;
  ipAddress?: string | null;
  userAgent?: string | null;
};

export async function submitIdentityVerification(input: SubmitIdentityVerificationInput) {
  const user = await prisma.user.findUnique({
    where: { id: input.userId },
    select: { id: true, email: true, name: true }
  });
  if (!user) throw new ApiError(404, "User not found", "user_not_found");

  const provider = getIdentityVerificationProvider();
  const result = await provider.verifyCitizenship({
    userId: user.id,
    email: user.email,
    name: user.name,
    citizenshipCountry: input.citizenshipCountry,
    documentBytes: input.documentBytes,
    documentContentType: input.documentContentType
  });

  input.documentBytes.fill(0);

  if (!result.documentDeleted) {
    throw new ApiError(502, "Verification provider did not confirm document deletion", "document_delete_failed");
  }

  return prisma.$transaction(async (tx) => {
    const verification = await tx.identityVerification.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        provider: result.provider,
        providerReference: result.providerReference,
        status: result.status,
        citizenshipCountry: result.citizenshipCountry,
        citizenshipVerified: result.citizenshipVerified,
        documentDeletedAt: new Date(),
        reviewedAt: result.status === VerificationStatus.PENDING ? null : new Date(),
        dataMinimizedAt: new Date(),
        rejectionReason: result.rejectionReason
      },
      update: {
        provider: result.provider,
        providerReference: result.providerReference,
        status: result.status,
        citizenshipCountry: result.citizenshipCountry,
        citizenshipVerified: result.citizenshipVerified,
        documentDeletedAt: new Date(),
        documentsRetained: false,
        reviewedAt: result.status === VerificationStatus.PENDING ? null : new Date(),
        dataMinimizedAt: new Date(),
        rejectionReason: result.rejectionReason
      }
    });

    if (result.status === VerificationStatus.VERIFIED) {
      await tx.profile.upsert({
        where: { userId: user.id },
        create: { userId: user.id, publicAt: new Date() },
        update: { publicAt: new Date() }
      });
    }

    await writeAuditLog(
      {
        actorId: user.id,
        subjectUserId: user.id,
        action: "IDENTITY_VERIFICATION_COMPLETED",
        entityType: "IdentityVerification",
        entityId: verification.id,
        ipAddress: input.ipAddress,
        userAgent: input.userAgent,
        metadata: {
          provider: result.provider,
          status: result.status,
          citizenshipCountry: result.citizenshipCountry,
          citizenshipVerified: result.citizenshipVerified,
          documentsRetained: false
        }
      },
      tx
    );

    await writeAuditLog(
      {
        actorId: user.id,
        subjectUserId: user.id,
        action: "IDENTITY_DOCUMENT_DELETED",
        entityType: "IdentityVerification",
        entityId: verification.id,
        ipAddress: input.ipAddress,
        userAgent: input.userAgent,
        metadata: { providerReference: result.providerReference }
      },
      tx
    );

    return verification;
  });
}
