let url = "https://api.ipinfo.io/lite/me?token=1bb86917943b01";

$httpClient.get(url, function(error, response, data) {
  if (error || !data) {
    $done({
      title: "IPInfo",
      content: "Không thể lấy dữ liệu IP",
      icon: "exclamationmark.triangle",
      "icon-color": "#FF3B30"
    });
    return;
  }

  let jsonData = JSON.parse(data);
  let ip = jsonData.ip;
  let asn = jsonData.asn;
  let as_name = jsonData.as_name;
  let as_domain = jsonData.as_domain;
  let continent = jsonData.continent;
  let continent_code = jsonData.continent_code;
  let country = jsonData.country;
  let country_code = jsonData.country_code;
  let flag = getFlagEmoji(country_code);

  const params = getParams(typeof $argument !== 'undefined' ? $argument : '');

  let body = {
    title: "IPInfo",
    content: `IP: ${ip}\nASN: ${asn}\nAS Name: ${as_name}\nAS Domain: ${as_domain}\nContinent: ${continent} (${continent_code})\nCountry: ${flag} ${country} (${country_code})`,
    icon: params.icon || "globe.asia.australia",
    "icon-color": params.color || "#007AFF"
  };

  $done(body);
});

function getFlagEmoji(countryCode) {
  if (!countryCode) return "";
  if (countryCode.toUpperCase() === 'TW') {
    countryCode = 'CN';
  }
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map(char => 127397 + char.charCodeAt());
  return String.fromCodePoint(...codePoints);
}

function getParams(paramString) {
  if (!paramString) {
    return {};
  }
  return Object.fromEntries(
    paramString
      .split("&")
      .map((item) => item.split("="))
      .map(([k, v]) => [k, decodeURIComponent(v)])
  );
}
