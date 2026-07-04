import { randomUUID } from "crypto";
import { VerificationProvider, VerificationStatus } from "@prisma/client";

export type ProviderVerificationInput = {
  userId: string;
  email: string;
  name: string | null;
  citizenshipCountry: string;
  documentBytes: Buffer;
  documentContentType: string;
};

export type ProviderVerificationResult = {
  provider: VerificationProvider;
  providerReference: string;
  status: VerificationStatus;
  citizenshipCountry: string;
  citizenshipVerified: boolean;
  documentDeleted: boolean;
  rejectionReason?: string;
};

export interface IdentityVerificationProvider {
  verifyCitizenship(input: ProviderVerificationInput): Promise<ProviderVerificationResult>;
}

class MockProvider implements IdentityVerificationProvider {
  async verifyCitizenship(input: ProviderVerificationInput): Promise<ProviderVerificationResult> {
    const acceptedType = ["image/jpeg", "image/png", "application/pdf"].includes(input.documentContentType);
    return {
      provider: VerificationProvider.MOCK,
      providerReference: `mock_${randomUUID()}`,
      status: acceptedType ? VerificationStatus.VERIFIED : VerificationStatus.REJECTED,
      citizenshipCountry: input.citizenshipCountry,
      citizenshipVerified: acceptedType,
      documentDeleted: true,
      rejectionReason: acceptedType ? undefined : "Unsupported government ID document format"
    };
  }
}

class ExternalProvider implements IdentityVerificationProvider {
  constructor(private readonly provider: VerificationProvider) {}

  async verifyCitizenship(): Promise<ProviderVerificationResult> {
    throw new Error(`${this.provider} integration is configured as a boundary. Add API credentials to enable it.`);
  }
}

export function getIdentityVerificationProvider(): IdentityVerificationProvider {
  const provider = (process.env.VERIFICATION_PROVIDER ?? "mock").toLowerCase();
  if (provider === "persona") return new ExternalProvider(VerificationProvider.PERSONA);
  if (provider === "veriff") return new ExternalProvider(VerificationProvider.VERIFF);
  if (provider === "onfido") return new ExternalProvider(VerificationProvider.ONFIDO);
  return new MockProvider();
}
