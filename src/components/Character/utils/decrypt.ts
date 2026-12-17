async function generateAESKey(password: string): Promise<CryptoKey> {
  const passwordBuffer = new TextEncoder().encode(password);
  const hashedPassword = await crypto.subtle.digest("SHA-256", passwordBuffer);
  return crypto.subtle.importKey(
    "raw",
    hashedPassword.slice(0, 32),
    { name: "AES-CBC" },
    false,
    ["encrypt", "decrypt"]
  );
}

const fetchBuffer = async (url: string): Promise<ArrayBuffer> => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url} (${response.status})`);
  }
  return response.arrayBuffer();
};

/**
 * Loads an AES-CBC encrypted file.
 *
 * Web Crypto (`crypto.subtle`) only exists in secure contexts (https or
 * localhost). Opening the dev server through a LAN address such as
 * http://192.168.x.x:3000 leaves it undefined, so decryption throws and the
 * loading screen never finishes. In that case `fallbackUrl` (the plain,
 * identical file) is loaded instead.
 */
export const decryptFile = async (
  url: string,
  password: string,
  fallbackUrl?: string
): Promise<ArrayBuffer> => {
  if (!globalThis.crypto?.subtle) {
    if (fallbackUrl) {
      console.warn(
        "Web Crypto is unavailable (insecure context). Loading the unencrypted model instead. Use https or localhost to use the encrypted one."
      );
      return fetchBuffer(fallbackUrl);
    }
    throw new Error("Web Crypto is unavailable in this (insecure) context.");
  }

  const encryptedData = await fetchBuffer(url);
  const iv = new Uint8Array(encryptedData.slice(0, 16));
  const data = encryptedData.slice(16);
  const key = await generateAESKey(password);
  return crypto.subtle.decrypt({ name: "AES-CBC", iv }, key, data);
};
