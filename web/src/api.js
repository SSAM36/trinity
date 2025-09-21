const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'

export async function fetchLeaderboard() {
	const resp = await fetch(`${apiBase}/leaderboard`)
	if (!resp.ok) throw new Error(`Failed to fetch leaderboard: ${resp.status}`)
	const json = await resp.json()
	return json.data
}

export async function submitRegistration(data) {
	const resp = await fetch(`${apiBase}/register`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(data)
	})
	if (!resp.ok) throw new Error(`Registration failed: ${resp.status}`)
	return resp.json()
}
