import {IInsightFacade, InsightDataset, InsightDatasetKind, InsightResult} from "./IInsightFacade";
import QueryEngine from "./Query/QueryEngine";

import AddProcessor from "./DatasetProcessor/AddProcessor";
import RemoveProcessor from "./DatasetProcessor/RemoveProcessor";
import ListProcessor from "./DatasetProcessor/ListProcessor";
import SectionsAddProcessor from "./DatasetProcessor/SectionsAddProcessor";
import RoomsAddProcessor from "./DatasetProcessor/RoomsAddProcessor";

/**
 * This is the main programmatic entry point for the project.
 * Method documentation is in IInsightFacade
 *
 */
export default class InsightFacade implements IInsightFacade {
	constructor() {
		// console.log("InsightFacadeImpl::init()");
	}

	public async addDataset(id: string, content: string, kind: InsightDatasetKind): Promise<string[]> {
		let processor: AddProcessor;

		if (kind === InsightDatasetKind.Sections) {
			processor = new SectionsAddProcessor();
		} else {
			processor = new RoomsAddProcessor();
		}

		return await processor.processData(id, content, kind);
	}

	public async removeDataset(id: string): Promise<string> {
		let processor: RemoveProcessor = new RemoveProcessor();
		return await processor.attemptRemove(id);
	}

	public async performQuery(query: unknown): Promise<InsightResult[]> {
		let queryEngine = new QueryEngine(query);
		await queryEngine.getDatasetSections();
		if (queryEngine.hasTransformations()) {
			let transformedDataset = await queryEngine.transformDataset();
			return queryEngine.applyOptions(transformedDataset);
		} else {
			return queryEngine.applyOptions();
		}
	}

	public async listDatasets(): Promise<InsightDataset[]> {
		let processor: ListProcessor = new ListProcessor();

		return await processor.listAllDatasets();
	}
}
