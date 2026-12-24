import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
    base: '/bead-it/',
    devtools: {
	// Remove this `apply` property to enable devtools for build as well
	apply: 'serve',
    },
    plugins: [vue({ template: { compilerOptions: { isCustomElement: tag => tag.includes("-") } } })],
    build: {
	cssMinify: 'esbuild'
    },
    server: {
	proxy: { '/api': 'http://127.0.0.1:8000' },
    },
})
