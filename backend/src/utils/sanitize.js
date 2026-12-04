function sanitizeText(value, maxLength = 1000) {
  if (typeof value !== 'string') {
    return '';
  }
  // Remove non-printable control characters except newlines/tabs, then trim
  const cleaned = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  return cleaned.slice(0, maxLength);
}

function formatDisplayTime(date = new Date()) {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

module.exports = {
  sanitizeText,
  formatDisplayTime,
};
