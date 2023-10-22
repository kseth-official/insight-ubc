import Course from "./Course";
import {InsightDatasetKind} from "../IInsightFacade";
import Room from "./Room";

export default class RoomsDataset {
	private readonly id: string;
	private readonly kind: InsightDatasetKind;
	private numRows: number = 0;
	private fileNameOnDisk: string = "";
	private readonly rooms: Room[] = new Array<Room>();

	constructor(id: string, kind: InsightDatasetKind) {
		this.id = id;
		this.kind = kind;
	}

	public get _id(): string {
		return this.id;
	}

	public get _kind(): InsightDatasetKind {
		return this.kind;
	}

	public get _rooms(): Room[] {
		return this.rooms;
	}

	public get _numRows(): number {
		return this.numRows;
	}

	public set _numRows(value: number) {
		this.numRows = value;
	}

	public get _fileNameOnDisk(): string {
		return this.fileNameOnDisk;
	}

	public set _fileNameOnDisk(value: string) {
		this.fileNameOnDisk = value;
	}

	public addRoom(room: Room): void {
		this.rooms.push(room);
	}
}
