import QueryHandler from "./QueryHandler";
import {InsightError} from "../../IInsightFacade";
import {DIRECTION} from "../QueryEBNF";

export default class OptionsHandler extends QueryHandler {
	public set applyKeys(value: string[]) {
		this._applyKeys = value;
	}

	public set groupKeys(value: string[]) {
		this._groupKeys = value;
	}

	private readonly options: object;
	private _applyKeys: string[] = [];
	private _groupKeys: string[] = [];

	constructor(options: object, datasetId: string) {
		super();
		this.options = options;
		this.id = datasetId;
	}

	public validateEBNF(): boolean {
		return this.validateOptions(this.options);
	}

	public validateOptions(options: object) {
		if (Object.keys(options).length !== 1 && Object.keys(options).length !== 2) {
			throw new InsightError("options has wrong number of fields");
		}
		// columns
		if (Object.keys(options)[0] !== "COLUMNS") {
			throw new InsightError("query is missing columns");
		}
		let columns = Object.values(options)[0];
		this.columnValidator(columns);

		// order
		if (Object.keys(options).length === 2) {
			if (Object.keys(options)[1] !== "ORDER") {
				throw new InsightError("option other than order given");
			}
			let order = Object.values(options)[1];
			this.orderValidator(order, columns);
		}
		return true;
	}

	private directionValidator(dirObj: object, column: string[]): boolean {
		let dirObjLength = Object.keys(dirObj).length;
		if (dirObjLength !== 2) {
			throw new InsightError("order has wrong number of fields");
		}
		if (Object.keys(dirObj)[0] !== "dir") {
			throw new InsightError("order has undefined field");
		}
		if (Object.keys(dirObj)[1] !== "keys") {
			throw new InsightError("order has undefined field");
		}
		let direction = Object.values(dirObj)[0];
		if (typeof direction !== "string") {
			throw new InsightError("direction is not a string");
		}
		if (DIRECTION.indexOf(direction) < 0) {
			throw new InsightError("invalid direction given");
		}
		let keys = Object.values(dirObj)[1];
		for (let k of keys) {
			if (!column.includes(k)) {
				throw new InsightError("order contains key not found in columns");
			}
		}
		this.validateKeyList(keys, "a");

		return true;
	}

	private columnValidator(columns: unknown): boolean {
		if (!Array.isArray(columns)) {
			throw new InsightError("columns not array");
		}
		this.validateKeyList(columns, "a");
		if (this._applyKeys.length !== 0 || this._groupKeys.length !== 0) {
			for (let k of columns) {
				if (this._applyKeys.indexOf(k) < 0 && this._groupKeys.indexOf(k) < 0) {
					throw new InsightError("column contains key not present in group or apply");
				}
			}
		}

		return true;
	}

	private orderValidator(order: unknown, columns: string[]): boolean {
		if (!order) {
			throw new InsightError("order is null");
		}
		if (typeof order === "string") {
			this.validateAnyKey(order);
			if (columns.indexOf(order) < 0) {
				throw new InsightError("order key isn't a key in columns");
			}
			return true;
		}

		if (typeof order === "object") {
			this.directionValidator(order, columns);
			return true;
		}

		throw new InsightError("order is of wrong type");
	}
}
