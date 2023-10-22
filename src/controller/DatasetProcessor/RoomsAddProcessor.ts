import {InsightDatasetKind, InsightError} from "../IInsightFacade";
import JSZip from "jszip";

import {parse} from "parse5";
import {RetrieveMode} from "./RetrieveMode";
import AddProcessor from "./AddProcessor";
import SearchUtility from "../Utility/SearchUtility";
import {
	ChildNode,
	CommentNode,
	Document,
	DocumentFragment,
	DocumentType,
	Element,
	Node,
	ParentNode,
	Template,
	TextNode,
} from "parse5/dist/tree-adapters/default";
import Room from "../Dataset/Room";
import RoomsDataset from "../Dataset/RoomsDataset";
import GeolocationService from "../Service/GeolocationService";
import TdProcessor from "./TdProcessor";
import RoomManager from "./RoomManager";
import BuildingManager from "./BuildingManager";

export const BUILDING_IMAGE_CLASS = "views-field views-field-field-building-image";
export const BUILDING_CODE_CLASS = "views-field views-field-field-building-code";
export const BUILDING_TITLE_CLASS = "views-field views-field-title";
export const BUILDING_ADDRESS_CLASS = "views-field views-field-field-building-address";
export const BUILDING_NOTHING_CLASS = "views-field views-field-nothing";

export const ROOM_NUMBER_CLASS = "views-field views-field-field-room-number";
export const ROOM_CAPACITY_CLASS = "views-field views-field-field-room-capacity";
export const ROOM_TYPE_CLASS = "views-field views-field-field-room-type";
export const ROOM_FURNITURE_CLASS = "views-field views-field-field-room-furniture";
export const ROOM_NOTHING_CLASS = "views-field views-field-nothing";

export const ALL_BUILDING_TABLE_CLASSES: Set<string> = new Set<string>([
	BUILDING_IMAGE_CLASS,
	BUILDING_CODE_CLASS,
	BUILDING_TITLE_CLASS,
	BUILDING_ADDRESS_CLASS,
	BUILDING_NOTHING_CLASS,
]);

export const REQUIRED_3_BUILDING_TABLE_CLASSES: Set<string> = new Set<string>([
	BUILDING_CODE_CLASS,
	BUILDING_TITLE_CLASS,
	BUILDING_ADDRESS_CLASS,
]);

export const REQUIRED_5_ROOM_TABLE_CLASSES: Set<string> = new Set<string>([
	ROOM_NUMBER_CLASS,
	ROOM_CAPACITY_CLASS,
	ROOM_TYPE_CLASS,
	ROOM_FURNITURE_CLASS,
	ROOM_NOTHING_CLASS,
]);

export interface BuildingInformationWithFilePath {
	fullName: string;
	shortName: string;
	address: string;
	filePath: string;
}

export interface BuildingInformationWithFileContent {
	fullName: string;
	shortName: string;
	address: string;
	fileContent: string;
}

export interface BuildingInformationWithBuildingNode {
	fullName: string;
	shortName: string;
	address: string;
	node: Node;
}

export default class RoomsAddProcessor extends AddProcessor {
	private readonly searchUtil: SearchUtility = new SearchUtility();
	private readonly roomManager: RoomManager = new RoomManager();
	private readonly buildingManager: BuildingManager = new BuildingManager();

	constructor() {
		super();
	}

	public async processData(id: string, content: string, kind: InsightDatasetKind): Promise<string[]> {
		let idFormatError: string | null = this.checkIDCorrectlyFormatted(id);
		if (idFormatError !== null) {
			throw new InsightError(idFormatError);
		}

		let isBase64: boolean = this.isContentABase64String(content);

		if (!isBase64) {
			console.log("content not base64 string\n");
			throw new InsightError("content not base64 string");
		}

		let dataDirectoryExists: boolean = await this.fsUtil.doesDataDirectoryExist();

		// console.log("Does data directory exist on disk?" + dataDirectoryExists);

		let datasetsOnDisk: string[] = [];

		if (dataDirectoryExists) {
			datasetsOnDisk = await this.fsUtil.retrieveDatasetsOnDisk(RetrieveMode.DATASET_IDS);
			if (datasetsOnDisk.includes(id)) {
				console.log("id already exists\n");
				throw new InsightError("id already exists");
			}
		}

		// Unzipping
		let zip: JSZip = await this.zipUtil.loadBase64StringAsZip(content);

		let numFiles: number = this.zipUtil.countNumberOfFilesIn(zip);
		if (numFiles === 0) {
			throw new InsightError("Zip was empty");
		}

		let roomsDataset = await this.extractRoomsDatasetFromZip(zip, id);

		await this.fsUtil.persistToDisk(roomsDataset, dataDirectoryExists);

		datasetsOnDisk.push(id);

		return Promise.resolve(datasetsOnDisk);
	}

	private async extractRoomsDatasetFromZip(zip: JSZip, id: string) {
		let indexNode = await this.retrieveIndexNodeFrom(zip);

		// NEED TO EDIT FROM HERE AND FIX EVERYTHING

		let tables: Node[] = this.searchUtil.performDFSReturnAll(
			indexNode,
			this.searchUtil.isTableNode,
			this.searchUtil.findChildren
		);

		let buildingNodes = await this.extractBuildingNodesFromIndexTables(tables, zip);

		let roomsInDataset: Room[] = [];
		this.addAllValidRoomsFromBuildingNodes(buildingNodes, roomsInDataset);

		let service: GeolocationService = new GeolocationService();

		let finalRooms: Room[] = await service.removeRoomsFailingGeoResponse(roomsInDataset);

		if (finalRooms.length === 0) {
			throw new InsightError("No valid rooms exist in dataset");
		}

		return this.roomManager.constructRoomsDataset(id, finalRooms);
	}

	private async retrieveIndexNodeFrom(zip: JSZip) {
		this.zipUtil.checkZipHasFileAtRootWithName(zip, "index.htm");

		let indexContent: string | undefined = await this.zipUtil.retrieveIndexContentAsString(zip);

		if (indexContent === undefined) {
			throw new InsightError("indexContent was undefined");
		}
		try {
			return parse(indexContent);
		} catch (e) {
			throw new InsightError("There was an error parsing indexContent");
		}
	}

	private addAllValidRoomsFromBuildingNodes(
		buildingNodes: BuildingInformationWithBuildingNode[],
		roomsInDataset: Room[]
	) {
		let tdProcessor: TdProcessor = new TdProcessor();

		for (let building of buildingNodes) {
			let buildingRoomTables = this.getBuildingRoomTables(building);

			let roomTable;

			for (let table of buildingRoomTables) {
				let td = this.getTd(table, tdProcessor);

				if (td === undefined) {
					continue;
				}

				td = td as ChildNode;
				let tr = td.parentNode as ChildNode;
				let tbody = tr.parentNode as ChildNode;
				roomTable = tbody.parentNode as Node;

				break;
			}

			if (roomTable === undefined) {
				// roomTable does not exist so building does not have rooms which is valid
				continue;
			}

			let roomResult = this.roomManager.getAllValidRooms(roomTable, building);

			if (roomResult === false) {
				// roomTable is invalid so building does not have rooms which is valid
				continue;
			}

			roomResult = roomResult as Room[];

			if (roomResult === null) {
				throw new InsightError("invalid type returned when validating roomTable");
			}

			for (const room of roomResult) {
				roomsInDataset.push(room);
			}
		}
	}

	private getTd(table: Node, tdProcessor: TdProcessor) {
		let td: Node | undefined = this.searchUtil.performDFSReturnFirst(
			table,
			tdProcessor.isTdWithClassInRequiredRoomClasses,
			this.searchUtil.findChildren
		);
		return td;
	}

	private getBuildingRoomTables(building: BuildingInformationWithBuildingNode) {
		let buildingRoomTables = this.searchUtil.performDFSReturnAll(
			building.node,
			this.searchUtil.isTableNode,
			this.searchUtil.findChildren
		);
		return buildingRoomTables;
	}

	private async extractBuildingNodesFromIndexTables(tables: Node[], zip: JSZip) {
		let hasValidTable: boolean = false;

		let indexBuildingInformation: BuildingInformationWithFilePath[] = [];

		for (const table of tables) {
			let result = this.buildingManager.validateTable(table);

			if (result) {
				hasValidTable = true;

				result = result as BuildingInformationWithFilePath[];

				indexBuildingInformation = result;
				break;
			}
		}

		if (!hasValidTable) {
			throw new InsightError("Index.htm has no valid building table");
		}

		let buildingsWithContent = await this.zipUtil.retrieveAllBuildingInformationFilePaths(
			zip,
			indexBuildingInformation
		);

		let buildingNodes: BuildingInformationWithBuildingNode[] = [];

		for (const content of buildingsWithContent) {
			let parsedBuilding;
			try {
				parsedBuilding = parse(content.fileContent);
			} catch (e) {
				throw new InsightError("There was an error parsing building with name: " + content.fullName);
			}

			let buildingNode: BuildingInformationWithBuildingNode = {
				fullName: content.fullName,
				shortName: content.shortName,
				address: content.address,
				node: parsedBuilding,
			};

			buildingNodes.push(buildingNode);
		}

		return buildingNodes;
	}
}
