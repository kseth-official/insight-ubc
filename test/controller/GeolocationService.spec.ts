import {assert, expect} from "chai";
import {InsightError} from "../../src/controller/IInsightFacade";
import GeolocationService, {GeoResponse} from "../../src/controller/Service/GeolocationService";

const ADDRESS_1 = "6245 Agronomy Road V6T 1Z4";
const ADDRESS_2 = "sdfklasdfasdfajlksdfjalkdsfjas";
const ADDRESS_3 = "1866 Main Mall          ";

describe("Geolocation", function () {
	let service: GeolocationService;

	beforeEach(function () {
		service = new GeolocationService();
	});

	it("Geolocation helper should resolve with lat and lon address 1", async function () {
		let result: GeoResponse;
		try {
			result = await service.getGeoResponse(ADDRESS_1);

			if (result.error !== undefined) {
				expect.fail("Error should not have been returned");
			}
		} catch (e) {
			expect.fail("Should not have rejected with InsightError");
		}

		// succeed
	});

	it("Geolocation helper should resolve with lat and lon address 3 (has whitespaces)", async function () {
		let result: GeoResponse;
		try {
			result = await service.getGeoResponse(ADDRESS_3);

			if (result.error !== undefined) {
				expect.fail("Error should not have been returned");
			}
		} catch (e) {
			expect.fail("Should not have rejected with InsightError");
		}

		// succeed
	});

	it("Geolocation helper should reject with error", async function () {
		let result: GeoResponse;
		try {
			result = await service.getGeoResponse(ADDRESS_2);
			expect.fail("Error should have been caught");
		} catch (e) {
			expect(e).to.be.instanceof(InsightError);
		}

		// succeed
	});

	it("Geolocation helper should not contain all 3 fields if resolved", async function () {
		let result: GeoResponse;
		try {
			result = await service.getGeoResponse(ADDRESS_1);

			if (result.error !== undefined) {
				assert(result.lat === undefined && result.lon === undefined);
			}

			if (result.lat !== undefined && result.lon !== undefined) {
				assert(result.error === undefined);
			}
		} catch (e) {
			expect.fail("Should not have rejected with error");
		}

		// succeed
	});
});
