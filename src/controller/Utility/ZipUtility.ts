import JSZip from "jszip";
import {InsightError} from "../IInsightFacade";
import {
	BuildingInformationWithFileContent,
	BuildingInformationWithFilePath,
} from "../DatasetProcessor/RoomsAddProcessor";

export default class ZipUtility {
	public async loadBase64StringAsZip(content: string): Promise<JSZip> {
		let zip = new JSZip();

		try {
			await zip.loadAsync(content, {base64: true});
		} catch (err) {
			console.log("content not a zip file\n");
			throw new InsightError("content not a zip file");
		}

		return zip;
	}

	public async retrieveAllFilesIn(zipObject: JSZip | null) {
		let filePromises: Array<Promise<string>> = [];

		// https://stackoverflow.com/a/54274766
		// https://maximorlov.com/async-await-inside-foreach/
		zipObject?.forEach(async (relativePath: string, file: JSZip.JSZipObject) => {
			// https://stuk.github.io/jszip/documentation/api_zipobject/async.html
			filePromises.push(file.async("string"));
		});

		return await Promise.all(filePromises);
	}

	// Gets the file contents of all existing building paths. Returns the indices of the original information that have been removed.
	public async retrieveAllBuildingInformationFilePaths(
		zipObject: JSZip | null,
		buildingInformation: BuildingInformationWithFilePath[]
	) {
		let numBuildings = buildingInformation.length;

		let filePromises: Array<Promise<string>> = [];
		let removedIndexes = new Set<number>();

		for (let i = 0; i < numBuildings; i++) {
			let result = zipObject?.file(buildingInformation[i].filePath.substring(2))?.async("string");

			if (result === undefined) {
				// building at path does not exist
				removedIndexes.add(i);
				continue;
			}

			filePromises.push(result);
		}

		let allFileContents = await Promise.all(filePromises);

		let buildingsWithContent: BuildingInformationWithFileContent[] = [];

		for (let i = 0; i < numBuildings; i++) {
			if (!removedIndexes.has(i)) {
				let buildingWithContent: BuildingInformationWithFileContent = {
					fullName: buildingInformation[i].fullName,
					shortName: buildingInformation[i].shortName,
					address: buildingInformation[i].address,
					fileContent: allFileContents[i],
				};

				buildingsWithContent.push(buildingWithContent);
			}
		}

		return buildingsWithContent;
	}

	public async retrieveIndexContentAsString(zipObject: JSZip | null): Promise<string | undefined> {
		return await zipObject?.file("index.htm")?.async("string");
	}

	public checkZipHasSingleFolderWithName(zip: JSZip, name: string) {
		// doing something quite hacky and very slow

		let fileNames = Object.keys(zip.files);
		// console.log(fileNames);
		if (fileNames.length === 0) {
			console.log("no " + name + " folder\n");
			throw new InsightError("no " + name + " folder");
		}

		for (const fileName of fileNames) {
			if (!fileName.startsWith(name + "/")) {
				console.log("no " + name + " courses folder other folders may exist\n");
				throw new InsightError("no " + name + " folder");
			}
		}
	}

	public checkZipHasFileAtRootWithName(zip: JSZip, name: string): void {
		// doing something quite hacky and very slow

		let fileNames = Object.keys(zip.files);
		// console.log(fileNames);
		if (fileNames.length === 0) {
			console.log("no " + name + " file in zip zip empty\n");
			throw new InsightError("no " + name + " file in zip zip empty");
		}

		let flag: boolean = false;
		for (const fileName of fileNames) {
			if (fileName === name) {
				flag = true;
				break;
			}
		}

		if (!flag) {
			console.log("no " + name + " file in root\n");
			throw new InsightError("no " + name + " file in root");
		}

		console.log("zip has file with name " + name + " at root");
	}

	public checkFolderHasFilesInIt(zipObject: JSZip | null): boolean {
		if (zipObject) {
			let numFiles = Object.keys(zipObject.files).length - 1;

			if (numFiles === 0) {
				console.log("no files in " + zipObject.name + " folder \n");
				throw new InsightError("no files in " + zipObject.name + " folder");
			}

			return true;
		} else {
			throw new Error("folder object was null");
		}
	}

	public countNumberOfFilesIn(jsZip: JSZip): number {
		let count: number = 0;
		jsZip.forEach(function () {
			count++;
		});
		return count;
	}
}
