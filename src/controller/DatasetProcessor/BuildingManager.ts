import {Element, Node} from "parse5/dist/tree-adapters/default";
import TdProcessor from "./TdProcessor";
import {
	BUILDING_ADDRESS_CLASS,
	BUILDING_CODE_CLASS,
	BUILDING_TITLE_CLASS,
	BuildingInformationWithFilePath,
	REQUIRED_3_BUILDING_TABLE_CLASSES,
} from "./RoomsAddProcessor";
import SearchUtility from "../Utility/SearchUtility";

export default class BuildingManager {
	private readonly searchUtil: SearchUtility = new SearchUtility();

	/*
		Should return an Array of BuildingInformation consisting of all valid building file paths, their full names,
		short names, and addresses.
	 */
	public validateTable(table: Node): BuildingInformationWithFilePath[] | boolean {
		let allBuildingInformation: BuildingInformationWithFilePath[] = [];
		let rowsInTableBody = this.getRowsInTableBody(table);

		if (!rowsInTableBody) {
			return false;
		}

		let tdProcessor: TdProcessor = new TdProcessor();

		for (const row of rowsInTableBody) {
			let fullName: string = "";
			let shortName: string = "";
			let address: string = "";
			let filePath: string = "";
			let allTds = this.getAllTds(row);

			let tdClasses: string[] = [];
			let allAs: Node[] = [];
			let buildingInformation = this.buildTds(
				allTds,
				tdClasses,
				fullName,
				tdProcessor,
				shortName,
				address,
				allAs,
				filePath
			);

			if (!buildingInformation) {
				return false;
			}

			allBuildingInformation.push(buildingInformation);
		}

		return allBuildingInformation;
	}

	private buildTds(
		allTds: Node[],
		tdClasses: string[],
		fullName: string,
		tdProcessor: TdProcessor,
		shortName: string,
		address: string,
		allAs: Node[],
		filePath: string
	) {
		for (let td of allTds) {
			td = td as Element;

			if (td.attrs.length === 0) {
				return false;
			}

			if (td.attrs[0].name === "class") {
				let tdClass = td.attrs[0].value;

				tdClasses.push(tdClass);
				const ret = this.getBuildingAttributes(tdClass, fullName, tdProcessor, td, shortName, address);
				fullName = ret.fullName;
				shortName = ret.shortName;
				address = ret.address;
			}

			this.buildTdAs(td, allAs);
		}

		let buildingInformation = this.getBuildingInformation(
			tdClasses,
			tdProcessor,
			allAs,
			filePath,
			fullName,
			shortName,
			address
		);

		if (!buildingInformation) {
			return false;
		}
		return buildingInformation;
	}

	private getAllTds(row: Node | any) {
		let allTds = this.searchUtil.performDFSReturnAll(
			row,
			this.searchUtil.isTableData,
			this.searchUtil.findChildren
		);
		return allTds;
	}

	private buildTdAs(td: Element, allAs: Node[]) {
		let tdAs: Node[] = this.searchUtil.performDFSReturnAll(
			td,
			this.searchUtil.isAofTableData,
			this.searchUtil.findChildren
		);

		for (const tdA of tdAs) {
			allAs.push(tdA);
		}
	}

	private getBuildingInformation(
		tdClasses: string[],
		tdProcessor: TdProcessor,
		allAs: Node[],
		filePath: string,
		fullName: string,
		shortName: string,
		address: string
	) {
		for (const cssClass of REQUIRED_3_BUILDING_TABLE_CLASSES) {
			if (!tdClasses.includes(cssClass)) {
				return false;
			}
		}

		let result = tdProcessor.getBuildingFilePath(allAs);

		if (!result) {
			return false;
		} else {
			filePath = result;
		}

		let buildingInformation: BuildingInformationWithFilePath = {
			fullName: fullName,
			shortName: shortName,
			address: address,
			filePath: filePath,
		};
		return buildingInformation;
	}

	private getRowsInTableBody(table: Node) {
		let tableBody: Node | undefined = this.searchUtil.performDFSReturnFirst(
			table,
			this.searchUtil.isTableBody,
			this.searchUtil.findChildren
		);

		if (tableBody === undefined) {
			return false;
		}

		let rowsInTableBody: Node[] = this.searchUtil.performDFSReturnAll(
			tableBody,
			this.searchUtil.isTableRow,
			this.searchUtil.findChildren
		);

		if (rowsInTableBody.length === 0) {
			return false;
		}
		return rowsInTableBody;
	}

	private getBuildingAttributes(
		tdClass: string,
		fullName: string,
		tdProcessor: TdProcessor,
		td: Element,
		shortName: string,
		address: string
	) {
		if (tdClass === BUILDING_TITLE_CLASS) {
			fullName = tdProcessor.getFullBuildingName(td);
			// if (fullName === "") {
			// 	return false;
			// }
		} else if (tdClass === BUILDING_CODE_CLASS) {
			shortName = tdProcessor.getShortBuildingName(td);
			// if (shortName === "") {
			// 	return false;
			// }
		} else if (tdClass === BUILDING_ADDRESS_CLASS) {
			address = tdProcessor.getBuildingAddress(td);
			// if (address === "") {
			// 	return false;
			// }
		}
		return {fullName, shortName, address};
	}
}
