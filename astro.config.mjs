// @ts-check

import { unified } from '@astrojs/markdown-remark';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';

// Mirrors public/_headers while you work locally.
const isolate = (server) => {
	server.middlewares.use((req, res, next) => {
		if (req.url.startsWith('/blog/')) res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
		if (/^\/(blog\/|py-worker\.js|pyodide\/)/.test(req.url))
			res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
		next();
	});
};

// https://astro.build/config
export default defineConfig({
	site: 'https://example.com',
	integrations: [mdx(), sitemap()],
	vite: {
		plugins: [{ name: 'isolate-blog', configureServer: isolate, configurePreviewServer: isolate }],
	},
	markdown: {
		processor: unified({
			remarkPlugins: [remarkMath],
			rehypePlugins: [rehypeKatex],
		}),
	},
	fonts: [
		{
			provider: fontProviders.local(),
			name: 'Atkinson',
			cssVariable: '--font-atkinson',
			fallbacks: ['sans-serif'],
			options: {
				variants: [
					{
						src: ['./src/assets/fonts/atkinson-regular.woff'],
						weight: 400,
						style: 'normal',
						display: 'swap',
					},
					{
						src: ['./src/assets/fonts/atkinson-bold.woff'],
						weight: 700,
						style: 'normal',
						display: 'swap',
					},
				],
			},
		},
	],
});
