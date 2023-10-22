import React from 'react';

export default function QueryResults({text}) {

	return (
		<div className={"query-results"}>
			<form>
				<textarea className={"text-box"}>{text}</textarea>
				<br/>
				<button type="refresh" className={"button"}>Show Results</button>
			</form>
		</div>)
}

