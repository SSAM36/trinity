import { useEffect, useMemo, useState } from 'react'
import { fetchLeaderboard } from '../api'

export function Leaderboard() {
	const [rows, setRows] = useState([])
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState(null)

	useEffect(() => {
		let mounted = true
		;(async () => {
			try {
				setLoading(true)
				const data = await fetchLeaderboard()
				if (mounted) setRows(Array.isArray(data) ? data : [])
			} catch (e) {
				if (mounted) setError(e?.message ?? 'Failed to load')
			} finally {
				if (mounted) setLoading(false)
			}
		})()
		return () => { mounted = false }
	}, [])

	const columns = useMemo(() => {
		const set = new Set()
		rows.forEach((r) => Object.keys(r).forEach((k) => set.add(k)))
		return Array.from(set)
	}, [rows])

	if (loading) return <div className="card">Loading leaderboard…</div>
	if (error) return <div className="card error">{error}</div>
	if (!rows.length) return <div className="card">No data</div>

	return (
		<div className="card">
			<h2>Leaderboard</h2>
			<div className="table-wrap">
				<table>
					<thead>
						<tr>
							{columns.map((c) => (
								<th key={c}>{c}</th>
							))}
						</tr>
					</thead>
					<tbody>
						{rows.map((row, idx) => (
							<tr key={idx}>
								{columns.map((c) => (
									<td key={c}>{String(row?.[c] ?? '')}</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	)
}
