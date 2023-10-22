import React, {useState} from 'react';

export default function QueryBox() {
	const [queryText, setQueryText] = useState("Query Box");
	const [resultText, setResultText] = useState("Show Results");
	const [resultError, setResultError] = useState(false)
	// let resText;

	// function refreshResults() {
	// 	setResultText(resText)
	// }

	function handleResults(text, ok) {
		if (ok) {
			setResultError(false)
			setResultText(text)
		} else {
			setResultError(true)
			setResultText(text)
		}
	}

	function handleSubmit(e) {

		e.preventDefault();

		fetch("http://localhost:4321/query", {
			method: "POST",
			headers: {'Content-Type': 'application/json'},
			body: queryText
		}).then(res => {
			if (res.ok) {
				return res.json()
					.then(jsonBody => {
						let resText = JSON.stringify(Object.values(jsonBody)[0])
						handleResults(resText, true)
					})
			} else {
				return res.json()
					.then(jsonBody => {
						let resText = JSON.stringify(Object.values(jsonBody)[0])
						handleResults(resText, false)
					})
			}
		})
	}

	return (
		<div className={"query-box"}>
			<form onSubmit={handleSubmit}>
				<textarea
					className={"text-box"}
					name="postContent"
					value={queryText}
					onChange={(e) => setQueryText(e.target.value)}
					rows={4}
					cols={40}
				/>
				<br/>
				<button type="submit" className={"button"}>Run Query</button>
				<br/>
				<br/>
			</form>
			{/*<button className={"button"}>Button</button>*/}
			<form>
				<textarea
					className={resultError ? "text-box-error": "text-box"}
					value={resultText}>
					style= {{color: resultError ? "red": "black"}}
				</textarea>
				<br/>
				{/*<button className={"button"} onClick={refreshResults}>Show Results</button>*/}
			</form>
		</div>
	);
}


// const httpRequest = new XMLHttpRequest();
//
// function queryHandler() {
// 	if (httpRequest.status === 200) {
// 		alert("yay")
// 	} else {
// 		alert(httpRequest.onerror)
// 	}
// }
//




