import AddProcessor from "./AddProcessor";
import {Element, Node, TextNode} from "parse5/dist/tree-adapters/default";
import SearchUtility from "../Utility/SearchUtility";
import {REQUIRED_5_ROOM_TABLE_CLASSES} from "./RoomsAddProcessor";
const BASE_10: number = 10;

export default class TdProcessor {
	private readonly searchUtil: SearchUtility = new SearchUtility();

	// Gets a buildings filePath by searching through an array of <a href = ""> elements.
	// Passes the building's filePath by reference. Returns false if filePath was not found.
	public getBuildingFilePath(tdAs: Node[]) {
		for (let a of tdAs) {
			a = a as Element;

			if (a.attrs.length === 0) {
				continue;
			}

			if (a.attrs[0].name === "href") {
				if (!a.attrs[0].value.endsWith(".htm")) {
					continue;
				}

				return a.attrs[0].value;
			}
		}

		return false;
	}

	// returns the full name of a building stored inside a td if found. returns empty string otherwise
	public getFullBuildingName(td: Element) {
		let a = this.searchUtil.performDFSReturnFirst(td, this.searchUtil.isAofTableData, this.searchUtil.findChildren);

		if (a === undefined) {
			return "";
		}

		a = a as Element;

		let flag = false;
		for (const attr of a.attrs) {
			if (attr.name === "title") {
				flag = true;
			}
		}

		if (!flag) {
			return "";
		}

		let text = this.searchUtil.performDFSReturnFirst(a, this.searchUtil.isText, this.searchUtil.findChildren);

		if (text === undefined) {
			return "";
		}

		text = text as TextNode;

		return text.value.trim();
	}

	// returns the short name of a building stored inside a td if found in a Text Node. returns empty string otherwise
	public getShortBuildingName(td: Element) {
		let text = this.searchUtil.performDFSReturnFirst(td, this.searchUtil.isText, this.searchUtil.findChildren);

		if (text === undefined) {
			return "";
		}

		text = text as TextNode;

		return text.value.trim();
	}

	// returns the address of a building stored inside a td if found in a Text Node. returns empty string otherwise
	public getBuildingAddress(td: Element) {
		let text = this.searchUtil.performDFSReturnFirst(td, this.searchUtil.isText, this.searchUtil.findChildren);

		if (text === undefined) {
			return "";
		}

		text = text as TextNode;

		return text.value.trim();
	}

	public getRoomNumber(td: Element) {
		let a = this.searchUtil.performDFSReturnFirst(td, this.searchUtil.isAofTableData, this.searchUtil.findChildren);

		if (a === undefined) {
			return "";
		}

		a = a as Element;

		let flag = false;
		for (const attr of a.attrs) {
			if (attr.name === "title") {
				flag = true;
			}
		}

		if (!flag) {
			return "";
		}

		let text = this.searchUtil.performDFSReturnFirst(a, this.searchUtil.isText, this.searchUtil.findChildren);

		if (text === undefined) {
			return "";
		}

		text = text as TextNode;

		return text.value.trim();
	}

	public getRoomName(shortName: string, number: string) {
		return shortName + "_" + number;
	}

	public getRoomSeats(td: Element) {
		let text = this.searchUtil.performDFSReturnFirst(td, this.searchUtil.isText, this.searchUtil.findChildren);

		if (text === undefined) {
			return NaN;
		}

		text = text as TextNode;

		return parseInt(text.value.trim(), BASE_10);
	}

	public getRoomType(td: Element) {
		let text = this.searchUtil.performDFSReturnFirst(td, this.searchUtil.isText, this.searchUtil.findChildren);

		if (text === undefined) {
			return "";
		}

		text = text as TextNode;

		return text.value.trim();
	}

	public getRoomFurniture(td: Element) {
		let text = this.searchUtil.performDFSReturnFirst(td, this.searchUtil.isText, this.searchUtil.findChildren);

		if (text === undefined) {
			return "";
		}

		text = text as TextNode;

		return text.value.trim();
	}

	public getRoomHref(td: Element) {
		let a = this.searchUtil.performDFSReturnFirst(td, this.searchUtil.isAofTableData, this.searchUtil.findChildren);

		if (a === undefined) {
			return "";
		}

		a = a as Element;

		if (a.attrs.length === 0) {
			return "";
		}

		if (a.attrs[0].name === "href") {
			return a.attrs[0].value.trim();
		}

		return "";
	}

	public isTdWithClassInRequiredRoomClasses(node: Node): boolean {
		if (!(node.nodeName === "td")) {
			return false;
		}

		node = node as Element;

		if (node.attrs.length === 0) {
			return false;
		}

		if (node.attrs[0].name === "class" && REQUIRED_5_ROOM_TABLE_CLASSES.has(node.attrs[0].value)) {
			return true;
		} else {
			return false;
		}
	}
}
