import React, {useEffect, useState} from 'react';

/* Following similarly from https://developer.mozilla.org/en-US/docs/Web/Guide/AJAX/Getting_Started */
const URL = "http://localhost:4321/datasets";
const GET = "GET";

let httpRequest;

export default function DataProcessor() {
	// https://react.dev/reference/react/useEffect
	useEffect(() => {
		console.log("GET ON PAGE LOAD");
		sendGetRequest();
	}, []);

	const defaultString = "";
	const [textareaText, settextareaText] = useState(defaultString);

	function setTextAreaContent(value) {
		settextareaText(value);
	}

	/*Using States: https://react.dev/learn/state-a-components-memory*/
	const[textareaStyle, settexareaStyle] = useState({
		color: 'black',
		fontSize: '20px',
		fontStyle: 'Courier'
	});

	function setTextColor(color) {
		settexareaStyle({
			color: color,
			fontSize: '20px'
		});
	}

	function sendGetRequest() {
		// alert("send request called");
		httpRequest = new XMLHttpRequest();

		if (!httpRequest) {
			alert("There was an issue creating the httpRequest");
		}

		httpRequest.onreadystatechange = handleServerResponse;
		httpRequest.open(GET, URL,true);
		httpRequest.send();
	}

	function buildDisplayString(result) {
		let separator = "\t";
		let lineBreak = "\n";

		let displayString = "ID" + separator + separator+ "Type" + separator + separator + "NumRows" + lineBreak;

		for (let i = 0; i < result.length; i++) {
			let tuple = result[i];
			let tupleString = tuple.id + separator + separator;
			if (tuple.kind === "sections") {
				tupleString += tuple.kind + separator + parseInt(tuple.numRows);
			} else {
				tupleString += tuple.kind +separator + separator + parseInt(tuple.numRows);
			}
			console.log(tupleString);
			displayString += tupleString + lineBreak;
		}

		return displayString;
	}

	function handleServerResponse() {
		try {
			if (httpRequest?.readyState === XMLHttpRequest.DONE) {
				if (httpRequest.status === 200) {
					// alert(httpRequest.responseText);

					let json = JSON.parse(httpRequest.responseText);
					console.log(json);
					let result = json["result"];
					console.log(result);

					let dBox = document.getElementById("dBox");

					let displayString;
					if (result.length === 0) {
						displayString = "No Datasets Added";
						setTextColor('red');
					} else {
						displayString = buildDisplayString(result);
						setTextColor('black');
					}

					console.log(displayString);

					setTextAreaContent(displayString);
				} else {
					alert("Response status: " + httpRequest.status);
				}
			} else {
				console.log("Ready state: " + httpRequest?.readyState);
			}
		} catch (e) {
			alert('Exception occurred:' + e.description);
		}
	}


	/*
		Text Area: https://react.dev/reference/react-dom/components/textarea
		Setting the color: https://stackoverflow.com/questions/74669548/how-to-change-color-of-text-in-text-area-using-button-in-react-function
	*/

	return (
		<div className={"data-processor"}>
			<textarea
				className={"text-box"}
				id="dBox"
				name="datasetBox"
				value={textareaText}
				readOnly={true}
				style={textareaStyle}
				rows={30}
				cols={3}
			/>
			<br/>
			<div className={"button-container"}>
				<button id = "refresh-button" className={"button"} onClick={sendGetRequest}>
					Refresh box
				</button>
			</div>
		</div>
	)
}




