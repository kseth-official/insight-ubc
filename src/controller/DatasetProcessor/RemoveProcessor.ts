import {InsightError, NotFoundError} from "../IInsightFacade";
import {RetrieveMode} from "./RetrieveMode";
import {remove} from "fs-extra";
import DatasetProcessor from "./DatasetProcessor";

export default class RemoveProcessor extends DatasetProcessor {
	constructor() {
		super();
	}

	public async attemptRemove(id: string): Promise<string> {
		let idFormatError: string | null = this.checkIDCorrectlyFormatted(id);
		if (idFormatError !== null) {
			throw new InsightError(idFormatError);
		}

		let dataDirectoryExists: boolean = await this.fsUtil.doesDataDirectoryExist();

		console.log("Does data directory exist on disk?" + dataDirectoryExists);

		let datasetsOnDisk: string[] = [];

		if (dataDirectoryExists) {
			datasetsOnDisk = await this.fsUtil.retrieveDatasetsOnDisk(RetrieveMode.DATASET_IDS);
			if (!datasetsOnDisk.includes(id)) {
				throw new NotFoundError("Datasets exist in InsightUBC but none have id " + id);
			}
		} else {
			// valid ID could not have been added
			throw new NotFoundError("No IDs have been added to InsightUBC");
		}

		await this.fsUtil.removeDatasetFromDisk(id);

		return Promise.resolve(id);
	}
}
