import logo from './logo.svg';
import './App.css';
import DataProcessor from "./components/DataProcessor";
import QueryBox from "./components/QueryBox";
import QueryResults from "./components/QueryResults";

function App() {
	return (
		<div className="App">
			<header className="App-header">
				{/*<img src={logo} className="App-logo" alt="logo" />*/}
				{/*<p>*/}
				{/*  Edit <code>src/App.js</code> and save to reload. I am calling a function [{HelloWorld()}] here.*/}
				{/*</p>*/}
				{/*<a*/}
				{/*  className="App-link"*/}
				{/*  href="https://reactjs.org"*/}
				{/*  target="_blank"*/}
				{/*  rel="noopener noreferrer"*/}
				{/*>*/}
				{/*  Learn React*/}
				{/*</a>*/}
				<body>
				<h1 className={"main-heading"}>
					InsightUBC
				</h1>
				<DataProcessor></DataProcessor>
				<QueryBox></QueryBox>
				{/*<QueryResults></QueryResults>*/}
				</body>
			</header>
		</div>
	);
}

export default App;
