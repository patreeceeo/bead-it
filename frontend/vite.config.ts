import vue from '@vitejs/plugin-vue'
import { defineConfig, type Plugin } from 'vite'

// color-elements loads its shadow DOM styles with import("./x.css", { with: { type: "css" } }), which
// should resolve to a module whose default export is a CSSStyleSheet. Vite ignores the attribute when
// building: it adds the CSS to the document, where it can't reach into shadow roots, and resolves the
// import to an empty module. Implement the standard behavior instead.
function colorElementsStyles(): Plugin {
    const cssImport = /\bimport\(\s*(["'])([^"']+\.css)\1\s*,\s*\{\s*with\s*:\s*\{\s*type\s*:\s*(["'])css\3\s*,?\s*\}\s*,?\s*\}\s*,?\s*\)/g;
    const anyCssImport = /\bimport\(\s*["'`][^"'`]+\.css\b/;
    const hint = 'Check how color-elements loads its CSS and update or remove this plugin (vite.config.ts).';
    let rewritten = 0;
    return {
	name: 'color-elements-styles',
	apply: 'build',
	enforce: 'pre',
	buildStart() {
	    rewritten = 0;
	},
	transform: {
	    filter: { id: /\/node_modules\/color-elements\/.*\.js$/ },
	    handler(code, id) {
		const setup: string[] = [];
		const body = code.replace(cssImport, (_, _quote, path) => {
		    const n = setup.length;
		    setup.push(
			`import __css${n} from ${JSON.stringify(path + '?inline')}; ` +
			`const __sheet${n} = new CSSStyleSheet(); __sheet${n}.replaceSync(__css${n}); `
		    );
		    return `Promise.resolve({ default: __sheet${n} })`;
		});
		if (anyCssImport.test(body)) {
		    this.error(`Unrecognized CSS import in ${id}. ${hint}`);
		}
		rewritten += setup.length;
		// Same line as the original code, so line numbers don't shift
		return setup.length ? { code: setup.join('') + body, map: null } : null;
	    },
	},
	buildEnd(error) {
	    if (!error && rewritten === 0) {
		this.error(`No color-elements CSS imports found. ${hint}`);
	    }
	},
    };
}

// https://vite.dev/config/
export default defineConfig({
    devtools: {
	// Remove this `apply` property to enable devtools for build as well
	apply: 'serve',
    },
    plugins: [
	colorElementsStyles(),
	vue({ template: { compilerOptions: { isCustomElement: tag => tag.includes("-") } } }),
    ],
    build: {
	cssMinify: 'esbuild'
    },
    server: {
	proxy: { '/api': 'http://127.0.0.1:8000' },
    },
})
