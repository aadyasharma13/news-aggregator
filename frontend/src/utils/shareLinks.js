export function buildTwitterShare(url, text) {
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
}

export function buildWhatsAppShare(url, text) {
  return `https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`;
}
