
import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      // This will be replaced with your new Supabase project URL
      // Example:
      // {
      //   protocol: 'https',
      //   hostname: 'your-project-ref.supabase.co',
      //   port: '',
      //   pathname: '/**',
      // }
    ],
  },
};

export default nextConfig;
