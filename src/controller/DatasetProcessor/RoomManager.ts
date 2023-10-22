import Room from "../Dataset/Room";
import RoomsDataset from "../Dataset/RoomsDataset";
import {InsightDatasetKind} from "../IInsightFacade";
import TdProcessor from "./TdProcessor";
import {Element, Node} from "parse5/dist/tree-adapters/default";
import {
	BuildingInformationWithBuildingNode,
	REQUIRED_5_ROOM_TABLE_CLASSES,
	ROOM_CAPACITY_CLASS,
	ROOM_FURNITURE_CLASS,
	ROOM_NOTHING_CLASS,
	ROOM_NUMBER_CLASS,
	ROOM_TYPE_CLASS,
} from "./RoomsAddProcessor";
import SearchUtility from "../Utility/SearchUtility";

export default class RoomManager {
	private searchUtil: SearchUtility = new SearchUtility();

	public constructRoomsDataset(id: string, roomsInDataset: Room[]) {
		let roomsDataset: RoomsDataset = new RoomsDataset(id, InsightDatasetKind.Rooms);
		roomsDataset._numRows = roomsInDataset.length;

		for (const room of roomsInDataset) {
			roomsDataset.addRoom(room);
		}

		return roomsDataset;
	}

	public getRoomAttributes(
		tdClass: string,
		number: string,
		tdProcessor: TdProcessor,
		td: Element,
		name: string,
		building: BuildingInformationWithBuildingNode,
		seats: number,
		type: string,
		furniture: string,
		href: string
	) {
		if (tdClass === ROOM_NUMBER_CLASS) {
			number = tdProcessor.getRoomNumber(td);

			// if (number === "") {
			// 	return false;
			// }

			name = tdProcessor.getRoomName(building.shortName, number);
		} else if (tdClass === ROOM_CAPACITY_CLASS) {
			seats = tdProcessor.getRoomSeats(td);

			if (Number.isNaN(seats)) {
				seats = -1; // replacing with -1 if capacity is missing
			}
		} else if (tdClass === ROOM_TYPE_CLASS) {
			type = tdProcessor.getRoomType(td);

			// if (type === "") {
			// do nothing LASR building indicates room type may be empty
			// }
		} else if (tdClass === ROOM_FURNITURE_CLASS) {
			furniture = tdProcessor.getRoomFurniture(td);

			// if (furniture === "") {
			// 	return false;
			// }
		} else if (tdClass === ROOM_NOTHING_CLASS) {
			href = tdProcessor.getRoomHref(td);

			// if (href === "") {
			// 	return false;
			// }
		}
		return {number, name, seats, type, furniture, href};
	}

	/*
			PSEUDOCODE:
			for every row in roomTable
			if class === class from table in notion
			extact string for class using helper for that class
		 */
	public getAllValidRooms(roomTable: Node, building: BuildingInformationWithBuildingNode): boolean | Room[] {
		let rooms: Room[] = [];
		let tdProcessor: TdProcessor = new TdProcessor();
		let rowsInTableBody = this.getRowsInTableBody(roomTable);

		if (!rowsInTableBody) {
			return false;
		}

		if (!this.buildValidRooms(rowsInTableBody, building, tdProcessor, rooms)) {
			return false;
		}

		return rooms;
	}

	private buildValidRooms(
		rowsInTableBody: Node[],
		building: BuildingInformationWithBuildingNode,
		tdProcessor: TdProcessor,
		rooms: Room[]
	) {
		for (const row of rowsInTableBody) {
			let {fullName, shortName, number, name, address, seats, type, furniture, href} =
				this.createBuildingFields(building);
			let tds = this.getTdsFromRow(row);
			let tdClasses: string[] = [];
			for (let td of tds) {
				td = td as Element;
				let tdClass = this.getTdClass(td, tdClasses);
				if (!tdClass) {
					return false;
				}
				const ret = this.getRoomAttributes(
					tdClass,
					number,
					tdProcessor,
					td,
					name,
					building,
					seats,
					type,
					furniture,
					href
				);
				if (!ret) {
					return false;
				}
				number = ret.number;
				name = ret.name;
				seats = ret.seats;
				type = ret.type;
				furniture = ret.furniture;
				href = ret.href;
			}
			if (!this.checkForTdClasses(tdClasses)) {
				return false;
			}
			let room: Room = new Room(fullName, shortName, number, name, address, 0, 0, seats, type, furniture, href);
			rooms.push(room);
		}
		return true;
	}

	private createBuildingFields(building: BuildingInformationWithBuildingNode) {
		let fullName: string = building.fullName;
		let shortName: string = building.shortName;
		let number: string = "";
		let name: string = "";
		let address: string = building.address;
		let seats: number = 0;
		let type: string = "";
		let furniture: string = "";
		let href: string = "";
		return {fullName, shortName, number, name, address, seats, type, furniture, href};
	}

	private getTdsFromRow(row: Node | any) {
		return this.searchUtil.performDFSReturnAll(row, this.searchUtil.isTableData, this.searchUtil.findChildren);
	}

	private checkForTdClasses(tdClasses: string[]) {
		for (const cssClass of REQUIRED_5_ROOM_TABLE_CLASSES) {
			if (!tdClasses.includes(cssClass)) {
				return false;
			}
		}

		return true;
	}

	private getTdClass(td: Element, tdClasses: string[]) {
		if (td.attrs.length === 0) {
			return false;
		}

		let tdClass;
		if (td.attrs[0].name === "class") {
			tdClass = td.attrs[0].value;
			tdClasses.push(tdClass);
		} else {
			return false;
		}
		return tdClass;
	}

	private getRowsInTableBody(roomTable: Node) {
		let tableBody: Node | undefined = this.searchUtil.performDFSReturnFirst(
			roomTable,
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
}
