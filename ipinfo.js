/**
 * IPinfo Tile Script for Egern
 * Fetches public IP metadata (IP, ASN, AS Name, AS Domain, Continent, Country).
 *
 * Supported $argument parameters (URL-encoded key=value pairs):
 *   - token: IPinfo API token
 *   - url: Custom endpoint URL (default: https://api.ipinfo.io/lite/me)
 *   - title: Tile title (default: IPinfo)
 *   - icon: SF Symbol name (default: globe.asia.australia.fill)
 *   - color: Hex color code for icon (default: #007AFF)
 */

'use strict';

const DEFAULT_CONFIG = Object.freeze({
  title: 'IPinfo',
  icon: 'globe.asia.australia.fill',
  iconColor: '#007AFF',
  errorIcon: 'exclamationmark.triangle.fill',
  errorColor: '#FF3B30',
  endpoint: 'https://api.ipinfo.io/lite/me',
  fallbackToken: '1bb86917943b01',
  timeout: 5000
});

(function main() {
  const params = parseArguments(typeof $argument !== 'undefined' ? $argument : '');
  const title = params.title || DEFAULT_CONFIG.title;
  const icon = params.icon || DEFAULT_CONFIG.icon;
  const iconColor = params.color || DEFAULT_CONFIG.iconColor;

  const token = params.token !== undefined ? params.token : DEFAULT_CONFIG.fallbackToken;
  const baseUrl = params.url || DEFAULT_CONFIG.endpoint;
  const requestUrl = buildRequestUrl(baseUrl, token);

  $httpClient.get(
    {
      url: requestUrl,
      timeout: DEFAULT_CONFIG.timeout,
      headers: {
        Accept: 'application/json'
      }
    },
    (error, response, body) => {
      if (error || body === undefined || body === null || body === '') {
        return finishWithError(
          `Connection failed: ${error ? String(error) : 'Empty response'}`,
          title
        );
      }

      const statusCode = response && (response.status || response.statusCode);
      if (statusCode && (statusCode < 200 || statusCode >= 300)) {
        return finishWithError(`HTTP ${statusCode}: Request rejected by server.`, title);
      }

      let payload;
      try {
        payload = typeof body === 'string' ? JSON.parse(body) : body;
      } catch (_) {
        return finishWithError('Invalid JSON payload received from API.', title);
      }

      if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
        return finishWithError('Unexpected response format.', title);
      }

      const ip = payload.ip || 'N/A';
      const asn = payload.asn || 'N/A';
      const asName = payload.as_name || 'N/A';
      const asDomain = payload.as_domain || 'N/A';
      const continent = payload.continent || 'N/A';
      const continentCode = payload.continent_code || '';
      const country = payload.country || 'N/A';
      const countryCode = payload.country_code || '';

      const flag = getFlagEmoji(countryCode);
      const continentText = continentCode ? `${continent} (${continentCode})` : continent;
      const countryText = countryCode
        ? `${flag} ${country} (${countryCode})`.replace(/\s+/g, ' ').trim()
        : country;

      const content = [
        `IP: ${ip}`,
        `ASN: ${asn}`,
        `AS Name: ${asName}`,
        `AS Domain: ${asDomain}`,
        `Continent: ${continentText}`,
        `Country: ${countryText}`
      ].join('\n');

      $done({
        title,
        content,
        icon,
        'icon-color': iconColor
      });
    }
  );
})();

/**
 * Appends the API token safely to the target endpoint URL.
 *
 * @param {string} baseUrl
 * @param {string} token
 * @returns {string}
 */
function buildRequestUrl(baseUrl, token) {
  if (!token) return baseUrl;
  const separator = baseUrl.includes('?') ? '&' : '?';
  return `${baseUrl}${separator}token=${encodeURIComponent(token)}`;
}

/**
 * Converts an ISO 3166-1 alpha-2 country code into a regional flag emoji.
 *
 * @param {string} countryCode
 * @returns {string}
 */
function getFlagEmoji(countryCode) {
  if (!countryCode || typeof countryCode !== 'string') return '';
  const normalized = countryCode.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(normalized)) return '';

  return String.fromCodePoint(
    ...normalized.split('').map(char => 127397 + char.charCodeAt(0))
  );
}

/**
 * Parses URL-encoded key=value query arguments passed via $argument.
 *
 * @param {string} rawArgs
 * @returns {Record<string, string>}
 */
function parseArguments(rawArgs) {
  if (!rawArgs || typeof rawArgs !== 'string') return {};

  return rawArgs
    .split('&')
    .filter(Boolean)
    .reduce((acc, pair) => {
      const eqIndex = pair.indexOf('=');
      if (eqIndex === -1) {
        acc[pair.trim()] = '';
      } else {
        const key = pair.slice(0, eqIndex).trim();
        const rawVal = pair.slice(eqIndex + 1).trim();
        try {
          acc[key] = decodeURIComponent(rawVal);
        } catch (_) {
          acc[key] = rawVal;
        }
      }
      return acc;
    }, {});
}

/**
 * Terminates script execution and renders a standardized error tile.
 *
 * @param {string} message
 * @param {string} [title]
 */
function finishWithError(message, title = DEFAULT_CONFIG.title) {
  $done({
    title,
    content: message,
    icon: DEFAULT_CONFIG.errorIcon,
    'icon-color': DEFAULT_CONFIG.errorColor
  });
}
