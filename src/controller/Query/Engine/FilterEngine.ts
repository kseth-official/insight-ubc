import {LOGIC, M_COMPARATOR, NEGATION, S_COMPARISON} from "../QueryEBNF";

export default class FilterEngine {
	private readonly filter: object;
	constructor(filter: object) {
		this.filter = filter;
	}

	public performFiltering(data: object[]): object[] {
		let filteredData: object[] = [];

		for (let s of data) {
			if (this.filterData(s, this.filter)) {
				filteredData.push(s);
			}
		}
		return filteredData;
	}

	public filterData(obj: object, filter: object): boolean {
		let filterKey = Object.keys(filter)[0];
		let filterValue = Object.values(filter)[0];

		if (LOGIC.indexOf(filterKey) >= 0) {
			let op = LOGIC.indexOf(filterKey);
			if (op === 0) {
				for (let o of filterValue) {
					if (!this.filterData(obj, o)) {
						return false;
					}
				}
				return true;
			}

			if (op === 1) {
				for (let o of filterValue) {
					if (this.filterData(obj, o)) {
						return true;
					}
				}
				return false;
			}
		}

		if (M_COMPARATOR.indexOf(filterKey) >= 0) {
			return this.filterMComparator(filterKey, filterValue, obj);
		}

		if (filterKey === S_COMPARISON) {
			return this.filterSComparison(filterValue, obj);
		}

		if (filterKey === NEGATION) {
			return !this.filterData(obj, filterValue);
		}

		throw new Error("unexpected filter");
	}

	private filterMComparator(filterKey: string, filterValue: object, d: object) {
		let op = M_COMPARATOR.indexOf(filterKey);
		let mKey = Object.keys(filterValue)[0];
		mKey = mKey.split("_", 2)[1];
		let mNum = Object.values(filterValue)[0];

		if (typeof mNum !== "number") {
			throw new Error("unexpected state reached, did you make sure to validate the query?");
		}

		let sectionIndex = Object.keys(d).indexOf(mKey);
		let sectionNum = Object.values(d)[sectionIndex];
		if (op === 0) {
			return sectionNum < mNum;
		}
		if (op === 1) {
			return sectionNum > mNum;
		}
		if (op === 2) {
			return sectionNum === mNum;
		}
		throw new Error("unexpected mComparator");
	}

	private filterSComparison(filterValue: object, d: object): boolean {
		let sKey = Object.keys(filterValue)[0];
		sKey = sKey.split("_", 2)[1];
		let inputString = Object.values(filterValue)[0];
		if (typeof inputString !== "string") {
			throw new Error("unexpected state reached, did you make sure to validate the query?");
		}

		let sectionIndex = Object.keys(d).indexOf(sKey);
		let sectionString = Object.values(d)[sectionIndex];

		if (typeof sectionString !== "string") {
			throw new Error("section sKey is not a string");
		}

		if (inputString.startsWith("*") && inputString.endsWith("*")) {
			let slicedString = inputString.slice(1, inputString.length - 1);
			return sectionString.includes(slicedString);
		}

		if (inputString.startsWith("*")) {
			return sectionString.endsWith(inputString.slice(1));
		}

		if (inputString.endsWith("*")) {
			let slicedString = inputString.slice(0, inputString.length - 1);
			return sectionString.startsWith(slicedString);
		}

		return inputString === sectionString;
	}
}
