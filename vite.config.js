import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'path';

export default defineConfig(({ command, mode }) => {
    const isDocsBuild = command === 'build' && mode === 'docs';
    const isLibBuild = command === 'build' && !isDocsBuild;

    return {
        plugins: [react(), tailwindcss()],
        base: isDocsBuild ? './' : '/',
        build: isDocsBuild
            ? {
                  outDir: 'docs',
                  emptyOutDir: true,
                  rollupOptions: {
                      input: {
                          main: resolve(__dirname, 'index.html'),
                          documentation: resolve(__dirname, 'documentation/index.html'),
                      },
                  },
              }
            : isLibBuild
              ? {
                    outDir: 'dist',
                    emptyOutDir: true,
                    lib: {
                        entry: resolve(__dirname, 'src/index.js'),
                        name: 'ParadataBuilder',
                        cssFileName: 'styles',
                        fileName: (format) =>
                            format === 'es'
                                ? '3d-model-paradata-builder.js'
                                : '3d-model-paradata-builder.umd.cjs',
                    },
                    rollupOptions: {
                        external: ['react', 'react-dom', 'react/jsx-runtime'],
                        output: {
                            globals: {
                                react: 'React',
                                'react-dom': 'ReactDOM',
                            },
                            assetFileNames: (assetInfo) =>
                                assetInfo.name === 'style.css'
                                    ? 'styles.css'
                                    : assetInfo.name,
                        },
                    },
                }
              : undefined,
    };
});