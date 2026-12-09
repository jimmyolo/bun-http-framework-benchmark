import { node } from '@elysiajs/node'
import { Elysia } from 'elysia'
import { createReadStream, statSync } from 'node:fs'
import { Readable } from 'node:stream'
import { extraRoutes } from '../../extra-routes.mjs'

const app = new Elysia({ adapter: node() })
const shared = () => 'ok'
const videoPath = 'public/kyuukurarin.mp4'
const videoSize = statSync(videoPath).size
for (const route of extraRoutes)
	app.get(route, shared).post(`${route}/submit`, shared)

app.get('/', () => 'Hi')
	// Elysia 1.x's node adapter sends file() with no media type and a short body, so stream it as a Response.
	.get(
		'/video',
		() =>
			new Response(Readable.toWeb(createReadStream(videoPath)) as ReadableStream, {
				headers: { 'content-type': 'video/mp4', 'content-length': String(videoSize) }
			})
	)
	.get('/id/:id', ({ params, query, set }) => {
		set.headers['x-powered-by'] = 'benchmark'

		return `${params.id} ${query.name}`
	})
	.post('/json', ({ body }) => body)
	.listen(3000)
