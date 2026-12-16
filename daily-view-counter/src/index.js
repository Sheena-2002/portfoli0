const jsonResponse = (body, status, headers = {}) => new Response(JSON.stringify(body), {
    status,
    headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        ...headers
    }
})

export default {
    async fetch(request, env) {
        const url = new URL(request.url)
        if (url.pathname !== '/api/daily-views') {
            return new Response('Not found', { status: 404 })
        }

        const origin = request.headers.get('Origin')
        const allowedOrigins = (env.ALLOWED_ORIGINS || '')
            .split(',')
            .map(value => value.trim())
            .filter(Boolean)

        if (!origin || !allowedOrigins.includes(origin)) {
            return new Response('Forbidden', { status: 403 })
        }

        const corsHeaders = {
            'Access-Control-Allow-Origin': origin,
            'Access-Control-Allow-Methods': 'POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Access-Control-Max-Age': '86400',
            'Vary': 'Origin'
        }

        if (request.method === 'OPTIONS') {
            return new Response(null, { status: 204, headers: corsHeaders })
        }

        if (request.method !== 'POST') {
            return jsonResponse({ error: 'Method not allowed' }, 405, corsHeaders)
        }

        const date = new Date().toISOString().slice(0, 10)
        const counterId = env.DAILY_VIEW_COUNTER.idFromName(date)
        const counter = env.DAILY_VIEW_COUNTER.get(counterId)
        const response = await counter.fetch('https://daily-view-counter/increment', {
            method: 'POST'
        })

        if (!response.ok) {
            return jsonResponse({ error: 'Unable to update daily views' }, 502, corsHeaders)
        }

        const { views } = await response.json()
        return jsonResponse({ date, views }, 200, corsHeaders)
    }
}

export class DailyViewCounter {
    constructor(state) {
        this.state = state
    }

    async fetch(request) {
        if (request.method !== 'POST') {
            return new Response('Method not allowed', { status: 405 })
        }

        const views = await this.state.storage.transaction(async transaction => {
            const currentViews = await transaction.get('views') || 0
            const updatedViews = currentViews + 1
            await transaction.put('views', updatedViews)
            return updatedViews
        })

        return jsonResponse({ views }, 200)
    }
}
