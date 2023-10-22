import {InsightError} from "../IInsightFacade";
import {Node, ParentNode} from "parse5/dist/tree-adapters/default";

export default class SearchUtility {
	/*
		Gets all the tables inside a Document as an array of Parse5 Nodes by performing a DFS over the Node.
		Uses the Generic Search Algorithm with a Stack as a frontier to get the list of tables.
		Takes a function finding the goal and one for finding neighbours as well
		I modified this to not search for a solution path and just the solution node to improve efficiency
		and prevent having to deep copy paths to extend the frontier.

		Takes:
		startNode
		isGoal function
		findChildren function

		Returns:
		Node[]
		empty array indicates no goalNodes found
		REFERENCE: https://artint.info/2e/html/ArtInt2e.Ch3.S4.html
	 */
	public performDFSReturnAll(
		startNode: Node,
		isGoal: (node: Node) => boolean,
		findChildren: (node: Node) => Node[]
	): Node[] {
		let goalNodes: Node[] = [];

		let frontier = new Array<Node>();

		frontier.push(startNode);

		while (frontier.length !== 0) {
			let top: Node | undefined = frontier.pop();

			if (top === undefined) {
				throw new InsightError("Pop should never have been called on an empty stack");
			}

			if (isGoal(top)) {
				goalNodes.push(top);
			}

			let children: Node[] = findChildren(top);

			for (const child of children) {
				frontier.push(child);
			}
		}

		return goalNodes;
	}

	/*
		Does the same thing as performDFSReturnAll except it returns the first goalNode found instead of all of them.
		Returns undefined if no goalNode exists.
	 */
	public performDFSReturnFirst(
		startNode: Node,
		isGoal: (node: Node) => boolean,
		findChildren: (node: Node) => Node[]
	): Node | undefined {
		let frontier = new Array<Node>();

		frontier.push(startNode);

		while (frontier.length !== 0) {
			let top: Node | undefined = frontier.pop();

			if (top === undefined) {
				throw new InsightError("Pop should never have been called on an empty stack");
			}

			if (isGoal(top)) {
				return top;
			}

			let children: Node[] = findChildren(top);

			for (const child of children) {
				frontier.push(child);
			}
		}

		return undefined;
	}

	public isTableNode(node: Node): boolean {
		return node.nodeName === "table";
	}

	public isTableRow(node: Node): boolean {
		return node.nodeName === "tr";
	}

	public isTableData(node: Node): boolean {
		return node.nodeName === "td";
	}

	public isTableBody(node: Node): boolean {
		return node.nodeName === "tbody";
	}

	public isText(node: Node): boolean {
		return node.nodeName === "#text";
	}

	public isAofTableData(node: Node): boolean {
		return node.nodeName === "a";
	}

	public findChildren(node: Node): Node[] {
		node = node as ParentNode;

		if (node.childNodes === undefined) {
			return [];
		}

		return node.childNodes as Node[];
	}
}
