import { useMemo, useState } from 'react'
import { submitRegistration } from '../api'

function useFields() {
	const defaults = [
		{ name: 'fullName', label: 'Full Name', required: true },
		{ name: 'email', label: 'Email', type: 'email', required: true },
		{ name: 'phone', label: 'Phone' },
		{ name: 'team', label: 'Team' }
	]
	return useMemo(() => defaults, [])
}

export function Registration() {
	const fields = useFields()
	const [values, setValues] = useState({})
	const [submitting, setSubmitting] = useState(false)
	const [message, setMessage] = useState(null)
	const [error, setError] = useState(null)

	function onChange(name, value) {
		setValues((v) => ({ ...v, [name]: value }))
	}

	async function onSubmit(e) {
		e.preventDefault()
		setSubmitting(true)
		setMessage(null)
		setError(null)
		try {
			await submitRegistration(values)
			setMessage('Registration submitted successfully')
			setValues({})
		} catch (e) {
			setError(e?.message ?? 'Submission failed')
		} finally {
			setSubmitting(false)
		}
	}

	return (
		<div className="card">
			<h2>Registration</h2>
			<form onSubmit={onSubmit} className="form">
				{fields.map((f) => (
					<label key={f.name} className="field">
						<span>{f.label}{f.required ? ' *' : ''}</span>
						<input
							type={f.type || 'text'}
							name={f.name}
							value={values[f.name] ?? ''}
							required={!!f.required}
							onChange={(e) => onChange(f.name, e.target.value)}
						/>
					</label>
				))}
				<button type="submit" disabled={submitting}>{submitting ? 'Submitting…' : 'Submit'}</button>
			</form>
			{message && <div className="notice success">{message}</div>}
			{error && <div className="notice error">{error}</div>}
		</div>
	)
}
