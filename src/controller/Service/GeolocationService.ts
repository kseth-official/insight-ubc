import * as http from "http";
import {InsightError} from "../IInsightFacade";
import Room from "../Dataset/Room";

const WEB_SERVICE_URL_TEMPLATE = "http://cs310.students.cs.ubc.ca:11316/api/v1/project_team087/";

export interface GeoResponse {
	lat?: number;

	lon?: number;

	error?: string;
}

export interface Fulfilled {
	status: string;
	value: GeoResponse;
}

const FULFILLED = "fulfilled";
const REJECTED = "rejected";

export default class GeolocationService {
	/*
		Gets the latitude and longitude of a given location as a Promise.
		If response status code is not 200 "OK" or undefined, it rejects with an InsightError.
		If the response is successful, but received GeoResponse contains error, it rejects with InsightError.
		If the response is successful, it resolves with a GeoResponse.
	 */
	public getGeoResponse(address: string): Promise<GeoResponse> {
		return new Promise((resolve, reject) => {
			let encodedAddress: string = encodeURIComponent(address.trim());

			// following https://blog.logrocket.com/5-ways-to-make-http-requests-in-node-js/
			http.get(WEB_SERVICE_URL_TEMPLATE + encodedAddress, function (res: http.IncomingMessage) {
				let data: GeoResponse[] = [];

				if (typeof res.statusCode === undefined) {
					reject(
						new InsightError("Geolocation status code was undefined in response for address: " + address)
					);
				}

				res.statusCode = res.statusCode as number;

				// throw error if not in [200,299]
				if (res.statusCode !== 200) {
					reject(
						new InsightError(
							"GeoResponse returned ERROR CODE " + res.statusCode + " for address: " + address
						)
					);
				}

				console.log("Status Code For Address: " + address + " = " + res.statusCode);

				res.on("data", (chunk) => {
					data.push(chunk);
				});

				res.on("end", () => {
					console.log("Response ended: ");
					let geoResponse: GeoResponse = JSON.parse(data.toString()) as GeoResponse;

					if (geoResponse.error !== undefined) {
						reject(new InsightError("GeoResponse received but contained error: " + geoResponse.error));
					}

					resolve(geoResponse);
				});
			});
		});
	}

	/*
		Collects all the unique addresses and removes all the rooms who's address's geolocation request rejects
	 */
	public async removeRoomsFailingGeoResponse(roomsInDataset: Room[]) {
		let addresses: Map<string, GeoResponse> = new Map<string, GeoResponse>();
		let geoPromises: Array<Promise<GeoResponse>> = [];

		// removing duplicates
		for (const room of roomsInDataset) {
			addresses.set(room._address, {});
		}

		let uniqueAddressList: string[] = [];

		// creating a structure with a consistent order of addresses
		addresses.forEach((value, key, set) => {
			uniqueAddressList.push(key);
		});

		// building geoPromises in order of the uniqueAddressList
		for (const address of uniqueAddressList) {
			geoPromises.push(this.getGeoResponse(address));
		}

		let settledPromises = await Promise.allSettled(geoPromises);

		for (let i = 0; i < settledPromises.length; i++) {
			if (settledPromises[i].status === FULFILLED) {
				let fulfilled = settledPromises[i] as Fulfilled;

				addresses.set(uniqueAddressList[i], fulfilled.value);
			}
		}

		let newRoomList: Room[] = new Array<Room>();
		this.buildNewRoomList(roomsInDataset, addresses, newRoomList);

		return newRoomList;
	}

	private buildNewRoomList(roomsInDataset: Room[], addresses: Map<string, GeoResponse>, newRoomList: Room[]) {
		for (let room of roomsInDataset) {
			if (addresses.has(room._address)) {
				let geo: GeoResponse | undefined = addresses.get(room._address);

				if (geo === undefined) {
					throw new InsightError("address should exist in map");
				}

				if (Object.keys(geo).length === 0) {
					// geoPromise rejected for address
					continue;
				}

				if (geo.lat === undefined) {
					throw new InsightError("Lat should exist but did not");
				}

				if (geo.lon === undefined) {
					throw new InsightError("Lon should exist but did not");
				}

				room._lat = geo.lat;
				room._lon = geo.lon;

				newRoomList.push(room);
			}
		}
	}
}
