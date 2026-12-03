export interface UrlValidationResult {
  valid: boolean;
  normalizedUrl: string | null;
  error: string | null;
}

const SCHEME_PATTERN = /^[a-z][a-z\d+.-]*:/i;
const HTTP_SCHEME_PATTERN = /^https?:\/\//i;
const DOMAIN_WITH_PORT_PATTERN = /^[^/:?#\s]+\:\d+(?:[/?#]|$)/;

function isValidHostname(hostname: string): boolean {
  if (!hostname) return false;

  // IPv6 hostnames are returned with square brackets by URL.
  if (hostname.startsWith('[') && hostname.endsWith(']')) {
    return true;
  }

  // Accept canonical IPv4 addresses.
  if (/^(?:\d{1,3}\.){3}\d{1,3}$/.test(hostname)) {
    return hostname.split('.').every((part) => {
      const value = Number(part);
      return value >= 0 && value <= 255;
    });
  }

  // Require a dotted domain with valid DNS-style labels.
  if (!hostname.includes('.')) return false;

  const labels = hostname.split('.');
  return labels.every((label) =>
    label.length >= 1 &&
    label.length <= 63 &&
    /^[a-z\d](?:[a-z\d-]*[a-z\d])?$/i.test(label),
  );
}

export function normalizeAndValidateUrl(input: string): UrlValidationResult {
  const value = input.trim();

  if (!value) {
    return {
      valid: false,
      normalizedUrl: null,
      error: 'Enter a URL or domain.',
    };
  }

  if (/[\s\u0000-\u001f\u007f]/.test(value)) {
    return {
      valid: false,
      normalizedUrl: null,
      error: 'The URL must not contain internal spaces or control characters.',
    };
  }

  let candidate = value;

  if (!HTTP_SCHEME_PATTERN.test(candidate)) {
    // A scheme other than HTTP(S) is not accepted.
    // A domain followed by a numeric port is still a bare domain.
    if (
      SCHEME_PATTERN.test(candidate) &&
      !DOMAIN_WITH_PORT_PATTERN.test(candidate)
    ) {
      return {
        valid: false,
        normalizedUrl: null,
        error: 'Only HTTP and HTTPS URLs are supported.',
      };
    }

    candidate = `https://${candidate}`;
  }

  let parsed: URL;

  try {
    parsed = new URL(candidate);
  } catch {
    return {
      valid: false,
      normalizedUrl: null,
      error: 'Enter a valid URL or domain.',
    };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      valid: false,
      normalizedUrl: null,
      error: 'Only HTTP and HTTPS URLs are supported.',
    };
  }

  if (
    !parsed.hostname ||
    !isValidHostname(parsed.hostname) ||
    parsed.username.length > 0 ||
    parsed.password.length > 0
  ) {
    return {
      valid: false,
      normalizedUrl: null,
      error: 'Enter a valid domain or URL without embedded login credentials.',
    };
  }

  return {
    valid: true,
    normalizedUrl: parsed.toString(),
    error: null,
  };
  }
