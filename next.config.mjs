/** @type {import('next').NextConfig} */
export default {
  output: 'export', // static files so Electron can load them without a server
  images: { unoptimized: true },
};
