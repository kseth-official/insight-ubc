import {InsightResult, ResultTooLargeError} from "../../IInsightFacade";

export default class OptionsEngine {
	public get insightResults(): InsightResult[] {
		return this._insightResults;
	}

	private readonly options: object;
	private _insightResults: InsightResult[] = [];

	constructor(options: object) {
		this.options = options;
	}

	public performOptions(data: object[]) {
		if (data.length > 5000) {
			throw new ResultTooLargeError("Result is too large");
		}
		let columns = Object.values(this.options)[0];

		if (!Array.isArray(columns)) {
			throw new Error("unexpected state reached");
		}

		for (let d of data) {
			let insightResult: InsightResult = {};

			for (let c of columns) {
				let cKey = c.toString();
				if (cKey.indexOf("_") >= 0) {
					cKey = cKey.split("_", 2)[1];
				}

				let index = Object.keys(d).indexOf(cKey);
				let value = Object.values(d)[index];

				// https://sabe.io/blog/javascript-convert-all-elements-lowercase

				// let keys = Object.keys(d)
				// let lowercaseKeys = keys.map(keys => keys.toLowerCase())
				// let index = lowercaseKeys.indexOf(cKey);
				// let value = Object.values(d)[index];

				if (typeof value !== "string" && typeof value !== "number") {
					throw new Error("strange value inside options");
				}

				insightResult[c] = value;
			}
			this._insightResults.push(insightResult);
		}

		if (Object.values(this.options).length === 2) {
			this.performOrdering();

			// let orderKey = Object.values(this.options)[1];
			// if (typeof orderKey !== "string") {
			// 	throw new Error("unexpected state reached");
			// }
			// this._insightResults = this._insightResults.sort(this.insightResultSort(orderKey));
		}
	}

	private performOrdering() {
		let ordering = Object.values(this.options)[1];

		if (typeof ordering === "string") {
			this._insightResults = this._insightResults.sort(this.insightResultSort(ordering));
			return;
		}

		let direction = Object.values(ordering)[0];
		let keys = Object.values(ordering)[1];

		if (typeof direction !== "string") {
			throw new Error("direction not string");
		}

		if (!Array.isArray(keys)) {
			throw new Error("sort keys are not in a list");
		}

		this._insightResults = this._insightResults.sort(this.sortMultiple(direction, keys));
	}

	private sortMultiple(direction: string, sortKeys: string[]) {
		let sortOrder = 1;
		if (direction === "DOWN") {
			sortOrder = -1;
		}
		return function (a: InsightResult, b: InsightResult) {
			for (let k of sortKeys) {
				// if (k.indexOf("_")>= 0) {
				// 	k = k.split("_")[1]
				// }
				k = k.toString();
				if (a[k] > b[k]) {
					return sortOrder;
				} else if (a[k] < b[k]) {
					return -1 * sortOrder;
				}
			}
			return 0;
		};
	}

	// credit: Ege Özcan - dynamic sort function
	// https://stackoverflow.com/a/4760279
	private insightResultSort(property: string) {
		let sortOrder = 1;
		if (property[0] === "-") {
			sortOrder = -1;
			property = property.slice(1);
		}
		return function (a: InsightResult, b: InsightResult) {
			/* next line works with strings and numbers,
			 * and you may want to customize it to your needs
			 */
			let result = a[property] < b[property] ? -1 : a[property] > b[property] ? 1 : 0;
			return result * sortOrder;
		};
	}
}
