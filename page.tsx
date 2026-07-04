import { TOTP } from "otpauth";

const issuer = "Verified Network";

export function createTotpSecret(email: string) {
  const totp = new TOTP({
    issuer,
    label: email,
    algorithm: "SHA1",
    digits: 6,
    period: 30
  });

  return {
    secret: totp.secret.base32,
    uri: totp.toString()
  };
}

export function verifyTotp(secret: string, token: string) {
  const totp = new TOTP({
    issuer,
    secret,
    algorithm: "SHA1",
    digits: 6,
    period: 30
  });

  return totp.validate({ token, window: 1 }) !== null;
}
