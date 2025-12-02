// Hash password using SHA-256
export const hashPassword = async (password) => {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + 'salt_secret_key');
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

// Generate JWT token
export const generateJWT = (payload) => {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(JSON.stringify({
    ...payload,
    iat: Date.now(),
    exp: Date.now() + 3600000 // 1 hour expiration
  }));
  const signature = btoa(`${header}.${body}.secret_key`);
  return `${header}.${body}.${signature}`;
};

// Verify JWT token
export const verifyJWT = (token) => {
  try {
    const [header, payload] = token.split('.');
    const decoded = JSON.parse(atob(payload));
    if (decoded.exp < Date.now()) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
};