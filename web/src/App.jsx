import { useState } from 'react'
import { Leaderboard } from './pages/Leaderboard'
import { Registration } from './pages/Registration'

export function App() {
	const [page, setPage] = useState('leaderboard')

	return (
		<div className="container">
			<header className="header">
				<h1>Trinity Demo</h1>
				<nav className="nav">
					<button className={page==='leaderboard'? 'active':''} onClick={() => setPage('leaderboard')}>Leaderboard</button>
					<button className={page==='registration'? 'active':''} onClick={() => setPage('registration')}>Registration</button>
				</nav>
			</header>
			<main>
				{page === 'leaderboard' ? <Leaderboard /> : <Registration />}
			</main>
		</div>
	)
}
