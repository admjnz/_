
const params = getParams(typeof $argument !== 'undefined' ? $argument : '');
const token = params.token || '1bb86917943b01';
const url = `https://ipinfo.io{token}`;

$httpClient.get(url, (error, response, data) => {
  if (error || !data) {
    return $done({
      title: 'IPInfo',
      content: 'Connection Error: Unable to retrieve IP details.',
      icon: 'exclamationmark.triangle.fill',
      'icon-color': '#FF3B30'
    });
  }

  try {
    const {
      ip = 'N/A',
      asn = 'N/A',
      as_name = 'N/A',
      as_domain = 'N/A',
      continent = 'N/A',
      continent_code = '',
      country = 'N/A',
      country_code = ''
    } = JSON.parse(data);

    const flag = getFlagEmoji(country_code);
    const continentDisplay = continent_code ? `${continent} (${continent_code})` : continent;
    const countryDisplay = country_code ? `${flag} ${country} (${country_code})`.trim() : country;

    const content = [
      `IP: ${ip}`,
      `ASN: ${asn}`,
      `AS Name: ${as_name}`,
      `AS Domain: ${as_domain}`,
      `Continent: ${continentDisplay}`,
      `Country: ${countryDisplay}`
    ].join('\n');

    $done({
      title: 'IPInfo',
      content,
      icon: params.icon || 'globe.asia.australia.fill',
      'icon-color': params.color || '#007AFF'
    });
  } catch (err) {
    $done({
      title: 'IPInfo',
      content: 'Parse Error: Invalid JSON response.',
      icon: 'xmark.octagon.fill',
      'icon-color': '#FF3B30'
    });
  }
});

function getFlagEmoji(countryCode) {
  if (!countryCode || typeof countryCode !== 'string' || countryCode.length !== 2) {
    return '';
  }
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map(char => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}

function getParams(paramString) {
  if (!paramString || typeof paramString !== 'string') {
    return {};
  }
  return Object.fromEntries(
    paramString
      .split('&')
      .filter(Boolean)
      .map(item => {
        const idx = item.indexOf('=');
        if (idx === -1) return [item, ''];
        const key = item.slice(0, idx).trim();
        const val = decodeURIComponent(item.slice(idx + 1).trim());
        return [key, val];
      })
  );
}
