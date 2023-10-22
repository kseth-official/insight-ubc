import SectionsDataset from "../Dataset/SectionsDataset";
import * as fs from "fs-extra";
import {persistDir} from "../DatasetProcessor/DatasetProcessor";
import {InsightDataset, InsightError} from "../IInsightFacade";
import {Dir} from "fs";
import {RetrieveMode} from "../DatasetProcessor/RetrieveMode";
import RoomsDataset from "../Dataset/RoomsDataset";

const BASE_10: number = 10;
const MAX_DATASETS: number = 10000;

export default class FSUtility {
	public async persistToDisk(dataset: SectionsDataset | RoomsDataset, dataDirectoryExists: boolean) {
		let mkdirResult;
		if (!dataDirectoryExists) {
			try {
				mkdirResult = await fs.promises.mkdir(persistDir);
			} catch (e) {
				console.log(e);
				throw new InsightError("There was an error making the data directory.");
			}

			if (mkdirResult !== undefined) {
				throw new InsightError("There was an error making the data directory - did not return undefined");
			}
		}

		let persistedID: string = this.generateRandomNumber(MAX_DATASETS).toString(BASE_10);
		dataset._fileNameOnDisk = persistedID;

		try {
			// https://www.geeksforgeeks.org/node-js-fspromises-writefile-method/
			await fs.promises.writeFile(persistDir + "/" + persistedID, JSON.stringify(dataset));
		} catch (e) {
			console.log(e);
			throw new InsightError("there was an error persisting the dataset to disk");
		}
	}

	/*
	 Returns true and stores the Dir instance if the data directory exists on disk with path PROJECT_ROOT/data.
	 Returns false otherwise
 */
	public async doesDataDirectoryExist(): Promise<boolean> {
		let directoryOnDisk: Dir;

		try {
			directoryOnDisk = await fs.promises.opendir(persistDir);
		} catch (e) {
			return Promise.resolve(false);
		}

		await directoryOnDisk.close();

		return Promise.resolve(true);
	}

	// REQUIRES: persistDir exists on disk
	// EFFECTS: Reads all the dataset ids on disk and returns it as a string array. If there are no datasets, returns
	// []. Throws an InsightError for 4 different cases while reading from disk.
	public async retrieveDatasetsOnDisk(mode: RetrieveMode) {
		let datasetFileNames;
		try {
			datasetFileNames = await fs.promises.readdir(persistDir);
		} catch (e) {
			console.log(e);
			throw new InsightError("There was an error retrieving all directory file names.");
		}

		if (datasetFileNames.length === 0) {
			return Promise.resolve([]);
		}

		let fileContentList: string[] = await this.getListOfFileContents(datasetFileNames);

		let datasetInformation = this.setDatasetInformationTypeByMode(mode);

		for (const fileContent of fileContentList) {
			let JSONFile = this.parseJSONStringAsObject(fileContent);

			let currentDatasetID = this.retrieveValueFromKey("id", JSONFile);

			if (mode === RetrieveMode.DATASET_IDS) {
				datasetInformation.push(currentDatasetID);
				continue;
			}

			let currentDatasetKind = this.retrieveValueFromKey("kind", JSONFile);
			let currentDatasetNumRows = this.retrieveValueFromKey("numRows", JSONFile);

			if (mode === RetrieveMode.INSIGHT_DATASET) {
				let dataset: InsightDataset = {
					id: currentDatasetID,
					kind: currentDatasetKind,
					numRows: currentDatasetNumRows,
				};
				datasetInformation.push(dataset);
			}
		}

		return Promise.resolve(datasetInformation);
	}

	// REQUIRES: Dataset with id exists on disk.
	public async removeDatasetFromDisk(id: string) {
		let datasetFileNames;
		try {
			datasetFileNames = await fs.promises.readdir(persistDir);
		} catch (e) {
			console.log(e);
			throw new InsightError("There was an error retrieving all directory file names.");
		}

		let fileContentList: string[] = await this.getListOfFileContents(datasetFileNames);

		for (const fileContent of fileContentList) {
			let datasetJSONObject = this.parseJSONStringAsObject(fileContent);

			let currentDatasetID = this.retrieveValueFromKey("id", datasetJSONObject);

			if (currentDatasetID === id) {
				let fileName = this.retrieveValueFromKey("fileNameOnDisk", datasetJSONObject);

				// https://github.com/jprichardson/node-fs-extra/blob/HEAD/docs/remove.md
				try {
					fs.removeSync(persistDir + "/" + fileName);
					return;
				} catch (e) {
					console.log(e);
					throw new InsightError("There was an error removing the file " + fileName + " from persistDir");
				}
			}
		}

		throw new InsightError(
			"ID: " + id + " did not exist on disk. Please call removeDatasetFromDisk only if " + "id exists. "
		);
	}

	// EFFECTS: Takes all the dataset file names and reads them from the persisted directory. Throws insight error
	// if there was a problem reading any of the directories.
	private async getListOfFileContents(datasetFileNames: string[]): Promise<string[]> {
		// https://stackoverflow.com/questions/44410119/in-javascript-does-using-await-inside-a-loop-block-the-loop
		const promisesToAwait = [];
		for (const fileName of datasetFileNames) {
			promisesToAwait.push(fs.promises.readFile(persistDir + "/" + fileName, "utf-8"));
		}

		try {
			return await Promise.all(promisesToAwait);
		} catch (e) {
			console.log(e);
			throw new InsightError("There was a problem reading files from " + persistDir);
		}
	}

	private setDatasetInformationTypeByMode(mode: RetrieveMode) {
		let datasetInformation: any;

		switch (mode) {
			case RetrieveMode.DATASET_IDS:
				datasetInformation = datasetInformation as string[];
				datasetInformation = [];
				break;
			case RetrieveMode.INSIGHT_DATASET:
				datasetInformation = datasetInformation as InsightDataset[];
				datasetInformation = [];
				break;
		}
		return datasetInformation;
	}

	private parseJSONStringAsObject(fileContent: string) {
		let JSONFile;
		try {
			JSONFile = JSON.parse(fileContent);
		} catch (e) {
			throw new InsightError("Persisted file is not in JSON Format.");
		}

		if (typeof JSONFile !== "object") {
			throw new InsightError("JSON File data is not a JSON Object");
		}

		return JSONFile as object;
	}

	// Generates a random integer from [0,max)
	private generateRandomNumber(max: number) {
		// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/random
		return Math.floor(Math.random() * max);
	}

	private retrieveValueFromKey(key: string, JSONFile: any) {
		if (Object.keys(JSONFile).includes(key)) {
			return JSONFile[key];
		} else {
			throw new InsightError("JSON File does not include key " + key);
		}
	}
}
