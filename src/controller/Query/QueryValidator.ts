import {InsightDatasetKind, InsightError} from "../IInsightFacade";

import OptionsHandler from "./Validator/OptionsHandler";
import TransformationHandler from "./Validator/TransformationHandler";
import FilterHandler from "./Validator/FilterHandler";

export default class QueryValidator {
	public get query(): object {
		return this._query;
	}

	private readonly _query: object;
	private _id: string = "";
	private kind: InsightDatasetKind;
	public set id(value: string) {
		this._id = value;
	}

	public get id(): string {
		return this._id;
	}

	constructor(query: unknown, kind: InsightDatasetKind = InsightDatasetKind.Sections) {
		// type narrowing:
		// https://www.rainerhahnekamp.com/en/type-safe-typescript-with-type-narrowing/
		if (!query) {
			throw new InsightError("query is null");
		} else if (typeof query !== "object") {
			throw new InsightError("query is incorrectly formatted");
		}
		this._query = query;
		this.kind = kind;
	}

	public validateQuery(): {id: string; kind: string} {
		let queryLength = Object.keys(this._query).length;
		if (queryLength !== 2 && queryLength !== 3) {
			throw new InsightError("query has wrong number of fields");
		}
		if (Object.keys(this._query)[0] !== "WHERE") {
			throw new InsightError("missing body");
		}
		if (Object.keys(this._query)[1] !== "OPTIONS") {
			throw new InsightError("missing options");
		}

		let datasetId = "";
		let datasetKind = "";
		let filter = Object.values(this._query)[0];

		// https://stackoverflow.com/questions/679915/how-do-i-test-for-an-empty-javascript-object
		if (Object.values(filter).length !== 0) {
			let filterValidator = new FilterHandler(filter, datasetId);
			filterValidator.validateEBNF();
			datasetId = filterValidator.id;
			datasetKind = filterValidator.kind;
		}

		let options = Object.values(this._query)[1];
		let optionValidator = new OptionsHandler(options, datasetId);

		if (queryLength === 3) {
			if (Object.keys(this._query)[2] !== "TRANSFORMATIONS") {
				throw new InsightError("undefined field given");
			}
			let transformations = Object.values(this._query)[2];
			let transformationValidator = new TransformationHandler(transformations, datasetId);
			transformationValidator.kind = datasetKind;
			transformationValidator.validateEBNF();
			datasetId = transformationValidator.id;
			datasetKind = transformationValidator.kind;
			optionValidator.id = datasetId;
			optionValidator.kind = datasetKind;
			optionValidator.applyKeys = transformationValidator.applyKeys;
			optionValidator.groupKeys = transformationValidator.groupKeys;
		}
		optionValidator.validateEBNF();
		datasetId = optionValidator.id;
		datasetKind = optionValidator.kind;

		return {id: datasetId, kind: datasetKind};
	}
}
