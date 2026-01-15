import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

/**
 * Optimized Vite configuration for production builds
 * Includes code splitting, chunk optimization, and performance settings
 */
export default defineConfig({
  plugins: [
    react({
      // Optimize React Fast Refresh
      fastRefresh: true,
      // Enable babel plugins for production optimizations
      babel: {
        plugins: [
          // Remove propTypes in production
          'babel-plugin-transform-react-remove-prop-types',
        ],
      },
    }),
  ],

  // Build optimizations
  build: {
    // Output directory
    outDir: 'dist',

    // Generate sourcemaps for error tracking (Sentry)
    sourcemap: true,

    // Chunk size warning limit (500KB)
    chunkSizeWarningLimit: 500,

    // Minification
    minify: 'terser',
    terserOptions: {
      compress: {
        // Remove console.log in production
        drop_console: true,
        drop_debugger: true,
        pure_funcs: ['console.log', 'console.info'],
      },
      mangle: {
        safari10: true,
      },
    },

    // Rollup options for chunk splitting
    rollupOptions: {
      output: {
        // Manual chunk splitting for optimal caching
        manualChunks: {
          // React and core dependencies
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],

          // UI libraries
          'ui-vendor': ['@headlessui/react', '@heroicons/react'],

          // Charts library (heavy)
          'charts': ['recharts'],

          // State management
          'state': ['zustand', '@tanstack/react-query'],

          // Map libraries (if used)
          'maps': ['mapbox-gl', 'react-map-gl'],

          // Supabase client
          'supabase': ['@supabase/supabase-js'],

          // Utilities
          'utils': ['date-fns', 'clsx'],
        },

        // Naming pattern for chunks
        chunkFileNames: (chunkInfo) => {
          const facadeModuleId = chunkInfo.facadeModuleId
            ? chunkInfo.facadeModuleId.split('/').slice(-1)[0]
            : 'chunk';
          return `assets/js/${facadeModuleId}-[hash].js`;
        },

        // Naming for entry files
        entryFileNames: 'assets/js/[name]-[hash].js',

        // Naming for assets (images, fonts, etc.)
        assetFileNames: (assetInfo) => {
          const info = assetInfo.name.split('.');
          const ext = info[info.length - 1];

          // Organize by file type
          if (/\.(png|jpe?g|svg|gif|webp|avif)$/i.test(assetInfo.name)) {
            return 'assets/images/[name]-[hash][extname]';
          }
          if (/\.(woff2?|eot|ttf|otf)$/i.test(assetInfo.name)) {
            return 'assets/fonts/[name]-[hash][extname]';
          }
          if (/\.css$/i.test(assetInfo.name)) {
            return 'assets/css/[name]-[hash][extname]';
          }

          // Default
          return `assets/[name]-[hash][extname]`;
        },
      },
    },

    // Optimize dependencies
    commonjsOptions: {
      include: [/node_modules/],
      extensions: ['.js', '.cjs'],
    },

    // Target modern browsers for smaller output
    target: 'es2020',

    // CSS code splitting
    cssCodeSplit: true,
  },

  // Development server optimizations
  server: {
    port: 5173,
    strictPort: true,
    hmr: {
      overlay: true,
    },
  },

  // Preview server
  preview: {
    port: 4173,
    strictPort: true,
  },

  // Dependency optimization
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      '@tanstack/react-query',
      'zustand',
      'recharts',
    ],
    exclude: ['@supabase/supabase-js'],
  },

  // Path aliases
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@pages': path.resolve(__dirname, './src/pages'),
      '@hooks': path.resolve(__dirname, './src/hooks'),
      '@services': path.resolve(__dirname, './src/services'),
      '@store': path.resolve(__dirname, './src/store'),
      '@types': path.resolve(__dirname, './src/types'),
      '@utils': path.resolve(__dirname, './src/utils'),
    },
  },

  // CSS optimization
  css: {
    devSourcemap: true,
    modules: {
      localsConvention: 'camelCaseOnly',
    },
  },

  // Enable esbuild for faster builds
  esbuild: {
    logOverride: { 'this-is-undefined-in-esm': 'silent' },
    legalComments: 'none',
  },

  // JSON optimization
  json: {
    stringify: true,
  },
});
