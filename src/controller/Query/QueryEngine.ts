import QueryValidator from "./QueryValidator";
import {InsightDatasetKind, InsightError, InsightResult} from "../IInsightFacade";
import * as fs from "fs";
import FilterEngine from "./Engine/FilterEngine";
import OptionsEngine from "./Engine/OptionsEngine";
import TransformationsEngine from "./Engine/TransformationsEngine";
import SectionsDataset from "../Dataset/SectionsDataset";
import RoomsDataset from "../Dataset/RoomsDataset";

export const resultTooLarge: number = 5000;
const persistDir = "data";

// const LOGIC: string[] = ["AND", "OR"];
// const M_COMPARATOR: string[] = ["LT", "GT", "EQ"];
// const S_COMPARISON: string = "IS";
// const NEGATION: string = "NOT";
export default class QueryEngine {
	public set data(value: object[]) {
		this._data = value;
	}

	public get data(): object[] {
		return this._data;
	}

	public get query(): object {
		return this._query;
	}

	public get id(): string {
		return this._id;
	}

	private readonly _query: object;
	private readonly _id: string = "";
	private _data: object[] = [];
	private readonly kind: InsightDatasetKind;

	private validator: QueryValidator;

	constructor(query: unknown) {
		this.validator = new QueryValidator(query);
		let {id, kind} = this.validator.validateQuery();
		this._id = id;
		if (kind !== InsightDatasetKind.Rooms && kind !== InsightDatasetKind.Sections) {
			throw new Error("bad kind in constructor");
		}
		this.kind = kind;
		this._query = this.validator.query;
	}

	// gets sections from the dataset and filters them according to the query
	public async getDatasetSections() {
		let datasetsNames;
		try {
			datasetsNames = await fs.promises.readdir(persistDir);
		} catch (e) {
			throw new Error("unable to read dataset directory");
		}

		// reading files in parallel:
		// https://stackoverflow.com/a/37576787
		let datasetExists: boolean = false;

		await Promise.all(
			datasetsNames.map(async (file) => {
				let datasetJSON;
				try {
					datasetJSON = await fs.promises.readFile(persistDir + "/" + file, "utf8");
				} catch (e) {
					throw new Error("unable to read dataset file");
				}
				let datasetObj = JSON.parse(datasetJSON.toString());
				if (this.validateDatasetId(datasetObj)) {
					datasetExists = true;
					if (this.kind === InsightDatasetKind.Sections) {
						this.setFilteredSectionsFromDataset(datasetObj);
					} else if (this.kind === InsightDatasetKind.Rooms) {
						this.setFilteredRoomsFromDataset(datasetObj);
					} else {
						throw new Error("bad kind");
					}
				}
			})
		).then(() => {
			if (!datasetExists) {
				throw new InsightError("Dataset is not on file");
			}
		});
	}

	private getFilter(): object {
		return Object.values(this._query)[0];
	}

	private getOptions(): object {
		return Object.values(this._query)[1];
	}

	// REQUIRES: query has transformation field
	private getTransformations(): object {
		return Object.values(this._query)[2];
	}

	private setFilteredRoomsFromDataset(dataset: unknown) {
		if (!dataset) {
			throw new Error("dataset is null");
		}
		if (typeof dataset !== "object") {
			throw new Error("dataset passed is not an object");
		}
		let roomIndex = Object.keys(dataset).indexOf("rooms");
		let rooms = Object.values(dataset)[roomIndex];
		this.filterRooms(rooms);
	}

	private filterRooms(rooms: unknown) {
		if (!Array.isArray(rooms)) {
			throw new Error("results not an array");
		}
		let filterLength = Object.keys(this.getFilter()).length;
		if (filterLength === 0) {
			this._data = this._data.concat(rooms);
		} else {
			let filterEngine: FilterEngine = new FilterEngine(this.getFilter());
			this._data = this._data.concat(filterEngine.performFiltering(rooms));
		}
	}

	private setFilteredSectionsFromDataset(dataset: unknown) {
		if (!dataset) {
			throw new Error("dataset is null");
		}
		if (typeof dataset !== "object") {
			throw new Error("dataset passed is not an object");
		}

		let courseIndex = Object.keys(dataset).indexOf("courses");
		let courses = Object.values(dataset)[courseIndex];

		if (!Array.isArray(courses)) {
			throw new Error("results are not an array");
		}

		for (let c of courses) {
			let resultIndex = Object.keys(c).indexOf("result");
			let results = Object.values(c)[resultIndex];

			this.filterSections(results);
		}
	}

	private filterSections(results: unknown) {
		if (!Array.isArray(results)) {
			throw new Error("results not an array");
		}
		let filterLength = Object.keys(this.getFilter()).length;
		if (filterLength === 0) {
			this._data = this._data.concat(results);
		} else {
			let filterEngine: FilterEngine = new FilterEngine(this.getFilter());
			this._data = this._data.concat(filterEngine.performFiltering(results));
		}
	}

	private validateDatasetId(dataset: unknown): boolean {
		if (!dataset) {
			throw new Error("dataset is null");
		}
		if (typeof dataset !== "object") {
			throw new Error("dataset passed is not an object");
		}
		if (this.kind === InsightDatasetKind.Rooms) {
			let datasetObject: RoomsDataset = new RoomsDataset("", InsightDatasetKind.Rooms);
			datasetObject = Object.assign(datasetObject, dataset);
			return datasetObject._id === this.id;
		}
		let datasetObject: SectionsDataset = new SectionsDataset("", InsightDatasetKind.Sections);
		datasetObject = Object.assign(datasetObject, dataset);

		return datasetObject._id === this.id;
	}

	public hasTransformations(): boolean {
		return Object.keys(this._query).length === 3;
	}

	public async transformDataset(): Promise<object[]> {
		let transformation = this.getTransformations();
		let transformEngine: TransformationsEngine = new TransformationsEngine(transformation, this.data);
		return await transformEngine.performTransformations();
	}

	// REQUIRES: data has been filtered and transformed (if applicable)
	public applyOptions(data: object[] = this.data): InsightResult[] {
		let options = this.getOptions();
		let optionsEngine: OptionsEngine = new OptionsEngine(options);
		optionsEngine.performOptions(data);
		return optionsEngine.insightResults;
	}
}
