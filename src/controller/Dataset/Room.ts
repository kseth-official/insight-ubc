export default class Room {
	public get _address(): string {
		return this.address;
	}

	public get _lat(): number {
		return this.lat;
	}

	public set _lat(value: number) {
		this.lat = value;
	}

	public get _lon(): number {
		return this.lon;
	}

	public set _lon(value: number) {
		this.lon = value;
	}

	private readonly fullname: string;
	private readonly shortname: string;
	private readonly number: string;
	private readonly name: string;
	private readonly address: string;
	private lat: number;
	private lon: number;
	private readonly seats: number;
	private readonly type: string;
	private readonly furniture: string;
	private readonly href: string;
	constructor(
		fullName: string,
		shortName: string,
		number: string,
		name: string,
		address: string,
		lat: number,
		lon: number,
		seats: number,
		type: string,
		furniture: string,
		href: string
	) {
		this.fullname = fullName;
		this.shortname = shortName;
		this.number = number;
		this.name = name;
		this.address = address;
		this.lat = lat;
		this.lon = lon;
		this.seats = seats;
		this.type = type;
		this.furniture = furniture;
		this.href = href;
	}
}
