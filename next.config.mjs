/** @type {import('next').NextConfig} */
const nextConfig = {
  // WordPress used trailing slashes. Keeping them means every existing
  // Google result points at a URL that still resolves. Do not change this.
  trailingSlash: true,

  async redirects() {
    return [
      // Pages that WordPress canonicalised elsewhere
      { source: '/3-best-cabins-in-medicine-park-oklahoma', destination: '/', permanent: true },
      { source: '/welcome-to-medicine-park-ok', destination: '/medicine-park/', permanent: true },
      { source: '/cabin', destination: '/medicine-park/', permanent: true },
      // Leftover WooCommerce pages, no longer used
      { source: '/shop', destination: '/reserve-now/', permanent: true },
      { source: '/cart', destination: '/reserve-now/', permanent: true },
      { source: '/checkout', destination: '/reserve-now/', permanent: true },
      { source: '/my-account', destination: '/reserve-now/', permanent: true },
    ];
  },
};
export default nextConfig;
