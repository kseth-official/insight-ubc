import QueryHandler from "./QueryHandler";
import {InsightError} from "../../IInsightFacade";
import {INPUT_STRING, LOGIC, M_COMPARATOR, NEGATION, S_COMPARISON} from "../QueryEBNF";

export default class FilterHandler extends QueryHandler {
	private readonly filter: object;

	constructor(filter: object, datasetId: string) {
		super();
		this.filter = filter;
		this.id = datasetId;
	}

	public validateEBNF(): boolean {
		return this.validateFilter(this.filter);
	}

	public validateFilter(filter: object): boolean {
		if (Object.keys(filter).length !== 1) {
			throw new InsightError("filter has more than one field");
		}
		let filterKey = Object.keys(filter)[0];
		let filterValue = Object.values(filter)[0];
		if (LOGIC.indexOf(filterKey) >= 0) {
			return this.validateLogic(filterValue);
		}
		if (M_COMPARATOR.indexOf(filterKey) >= 0) {
			return this.validateMComparison(filterValue);
		}
		if (filterKey === S_COMPARISON) {
			return this.validateSComparison(filterValue);
		}
		if (filterKey === NEGATION) {
			return this.validateFilter(filterValue);
		}
		throw new InsightError("undefined filter given");
	}

	private validateLogic(filters: object): boolean {
		if (!Array.isArray(filters)) {
			throw new InsightError("filter passed to logicComparator is not a list");
		}
		if (filters.length === 0) {
			throw new InsightError("no filters passed to logicComparator");
		}
		for (let f of filters) {
			this.validateFilter(f);
		}
		return true;
	}

	public validateMComparison(mComparison: object): boolean {
		if (Object.keys(mComparison).length !== 1) {
			throw new InsightError("mComparison has wrong number of fields");
		}
		if (typeof Object.values(mComparison)[0] !== "number") {
			throw new InsightError("mComparison value is not a number");
		}
		return this.validateKey(Object.keys(mComparison)[0], "m");
	}

	public validateSComparison(sComparison: object) {
		if (Object.keys(sComparison).length !== 1) {
			throw new InsightError("sComparison has wrong number of fields");
		}
		let inputString = Object.values(sComparison)[0];
		if (typeof inputString !== "string") {
			throw new InsightError("sComparison field is not a string");
		}
		if (!INPUT_STRING.test(inputString)) {
			throw new InsightError("inputString is improperly formatted");
		}
		return this.validateKey(Object.keys(sComparison)[0], "s");
	}
}
