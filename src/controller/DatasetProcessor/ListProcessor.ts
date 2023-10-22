import {InsightDataset} from "../IInsightFacade";
import {RetrieveMode} from "./RetrieveMode";
import DatasetProcessor from "./DatasetProcessor";

export default class ListProcessor extends DatasetProcessor {
	constructor() {
		super();
	}

	public async listAllDatasets(): Promise<InsightDataset[]> {
		let dataDirectoryExists: boolean = await this.fsUtil.doesDataDirectoryExist();

		if (dataDirectoryExists) {
			return await this.fsUtil.retrieveDatasetsOnDisk(RetrieveMode.INSIGHT_DATASET);
		}

		return Promise.resolve([]);
	}
}
