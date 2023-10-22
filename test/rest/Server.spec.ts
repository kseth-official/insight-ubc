import Server from "../../src/rest/Server";
import InsightFacade from "../../src/controller/InsightFacade";
import {expect} from "chai";
import request, {Response} from "supertest";
import * as fs from "fs-extra";
import {InsightDataset, InsightDatasetKind} from "../../src/controller/IInsightFacade";
import {clearDisk, getContentFromArchives} from "../resources/archives/TestUtil";

const SERVER_URL = "http://localhost:4321";
const DATASET_URI_TEMPLATE = "/dataset";

// you don't have to use these but you can
const enum DatasetURI {
	PUT_URL = "/dataset",
	DELETE_URL = "/dataset",
	POST_URL = "/query",
	GET_URL = "/datasets",
}

describe("Server", () => {
	let facade: InsightFacade;
	let server: Server;

	let pairZip: string = "pair.zip";
	let campusZip: string = "campus.zip";
	let notZip: string = "invalid";
	const getContentFromArchivesRaw = (name: string): Buffer => fs.readFileSync("test/resources/archives/" + name);

	before(async () => {
		facade = new InsightFacade();
		server = new Server(4321);
		try {
			await server.start();
			console.log("Server started successfully");
		} catch (e) {
			if (e === undefined) {
				expect.fail("Server is already listening");
			}
			expect.fail("Server failed to start with error: " + e);
		}
	});

	after(async () => {
		try {
			await server.stop();
		} catch (e) {
			expect.fail("Server never started");
		}
	});

	beforeEach(() => {
		clearDisk();
		// might want to add some process logging here to keep track of what's going on
	});

	afterEach(() => {
		// might want to add some process logging here to keep track of what's going on
	});

	it("GET should resolve with 200 on empty", async () => {
		return request(SERVER_URL)
			.get(DatasetURI.GET_URL)
			.then((res: Response) => {
				expect(res.status).to.equal(200);
			});
	});

	it("GET should resolve with 200 and list datasets", async () => {
		let campus = getContentFromArchivesRaw(campusZip);
		let roomsId = "rooms";
		let roomsKind = InsightDatasetKind.Rooms;
		let datasetURL: string = DatasetURI.PUT_URL + "/" + roomsId + "/" + roomsKind;

		let roomsResult: InsightDataset = {
			id: roomsId,
			kind: roomsKind,
			numRows: 364,
		};

		try {
			return request(SERVER_URL)
				.put(datasetURL)
				.send(campus)
				.set("Content-Type", "application/x-zip-compressed")
				.then(() => {
					return request(SERVER_URL).get(DatasetURI.GET_URL);
				})
				.then((res: Response) => {
					expect(res.status).to.be.equal(200);
					expect(res.body).to.deep.equals({result: [roomsResult]});
				});
		} catch (err) {
			expect.fail("An error occurred with message: " + err);
		}
	});

	it("POST should reject with 400 if missing a dataset", async () => {
		let simpleQuery = {
			WHERE: {
				GT: {
					sections_avg: 97,
				},
			},
			OPTIONS: {
				COLUMNS: ["sections_dept", "sections_avg"],
				ORDER: "sections_avg",
			},
		};
		try {
			return request(SERVER_URL)
				.post(DatasetURI.POST_URL)
				.send(simpleQuery)
				.then((res: Response) => {
					expect(res.status).to.equal(400);
					let body = res.body;
					expect(Object.keys(body)).to.includes("error");
				});
		} catch (e) {
			expect.fail();
		}
	});

	it("POST should reject with 400 for an invalid query", async () => {
		let badQuery = {
			WHERE: {
				GT: {
					sections_avg: 97,
				},
			},
			OPTIONS: {
				COLUMNS: [],
				ORDER: "sections_avg",
			},
		};

		return request(SERVER_URL)
			.post(DatasetURI.POST_URL)
			.send(badQuery)
			.then((res: Response) => {
				expect(res.status).to.equal(400);
			});
	});

	it("POST should resolve with 200 with a valid query", async () => {
		let zipFileData = getContentFromArchivesRaw(pairZip);
		let id: string = "sections";
		let kind: InsightDatasetKind = InsightDatasetKind.Sections;
		let datasetURI: string = DATASET_URI_TEMPLATE + "/" + id + "/" + kind;
		let simpleQuery = {
			WHERE: {
				GT: {
					sections_avg: 97,
				},
			},
			OPTIONS: {
				COLUMNS: ["sections_dept", "sections_avg"],
				ORDER: "sections_avg",
			},
		};
		try {
			await request(SERVER_URL)
				.put(datasetURI)
				.send(zipFileData)
				.set("Content-Type", "application/x-zip-compressed");

		} catch (e) {
			expect.fail();
		}

		try {
			return request(SERVER_URL)
				.post(DatasetURI.POST_URL)
				.send(simpleQuery)
				.then((res: Response) => {
					expect(res.status).to.equal(200);
					let body = res.body;
					expect(Object.keys(body)[0]).to.deep.equal("result");
					let results = Object.values(body)[0];
					if (!Array.isArray(results)) {
						expect.fail();
					}
					expect(results.length).to.deep.equal(49);
				});
		} catch (e) {
			expect.fail();
		}
	});

	it("PUT - pair.zip - succeed if 200 returned and result in response", async () => {
		let zipFileData = getContentFromArchivesRaw(pairZip);
		let id: string = "ubc";
		let kind: InsightDatasetKind = InsightDatasetKind.Sections;
		let datasetURI: string = DATASET_URI_TEMPLATE + "/" + id + "/" + kind;
		console.log("PUT at " + datasetURI);

		try {
			return request(SERVER_URL)
				.put(datasetURI)
				.send(zipFileData)
				.set("Content-Type", "application/x-zip-compressed")
				.then((res: Response) => {
					expect(res.status).to.be.equal(200);
					let body = res.body;
					expect(Object.keys(body)).to.includes("result");

					let entries = Object.entries(body);
					// expect(entries.length).to.be.equal(1);
					let array = entries?.at(0)?.at(1);

					expect(array).to.deep.equal(["ubc"]);
				})
				.catch((err) => {
					console.log("Received " + err);
					expect.fail();
				});
		} catch (err) {
			expect.fail("An error occurred with message: " + err);
		}
	});

	it("PUT - campus.zip - succeed if 200 returned and result in response", async () => {
		let zipFileData = getContentFromArchivesRaw(campusZip);
		let id: string = "ubc";
		let kind: InsightDatasetKind = InsightDatasetKind.Rooms;
		let datasetURI: string = DATASET_URI_TEMPLATE + "/" + id + "/" + kind;
		console.log("PUT at " + datasetURI);

		try {
			return request(SERVER_URL)
				.put(datasetURI)
				.send(zipFileData)
				.set("Content-Type", "application/x-zip-compressed")
				.then((res: Response) => {
					expect(res.status).to.be.equal(200);
					let body = res.body;
					expect(Object.keys(body)).to.includes("result");

					let entries = Object.entries(body);
					// expect(entries.length).to.be.equal(1);
					let array = entries?.at(0)?.at(1);

					expect(array).to.deep.equal(["ubc"]);
				})
				.catch((err) => {
					console.log("Received " + err);
					expect.fail();
				});
		} catch (err) {
			expect.fail("An error occurred with message: " + err);
		}
	});

	it("PUT - random.zip - succeed if 400 returned and err in response", async () => {
		let zipFileData = getContentFromArchivesRaw(notZip);
		let id: string = "ubc";
		let kind: InsightDatasetKind = InsightDatasetKind.Sections;
		let datasetURI: string = DATASET_URI_TEMPLATE + "/" + id + "/" + kind;
		console.log("PUT at " + datasetURI);

		try {
			return request(SERVER_URL)
				.put(datasetURI)
				.send(zipFileData)
				.set("Content-Type", "application/x-zip-compressed")
				.then((res: Response) => {
					expect(res.status).to.be.equal(400);
					let body = res.body;
					expect(Object.keys(body)).to.includes("error");

					let entries = Object.entries(body);
					expect(entries.length).to.be.equal(1);
					let value = entries?.at(0)?.at(1);

					expect(typeof value).to.be.equal("string");
				})
				.catch((err) => {
					console.log("Received " + err);
					expect.fail();
				});
		} catch (err) {
			expect.fail("An error occurred with message: " + err);
		}
	});

	it("PUT - pair.zip as base64 - succeed if 400 returned and err in response", async () => {
		let zipFileData = getContentFromArchives(pairZip);
		let id: string = "ubc";
		let kind: InsightDatasetKind = InsightDatasetKind.Sections;
		let datasetURI: string = DATASET_URI_TEMPLATE + "/" + id + "/" + kind;
		console.log("PUT at " + datasetURI);

		try {
			return request(SERVER_URL)
				.put(datasetURI)
				.send(zipFileData)
				.set("Content-Type", "application/x-zip-compressed")
				.then((res: Response) => {
					expect(res.status).to.be.equal(400);
					let body = res.body;
					expect(Object.keys(body)).to.includes("error");

					let entries = Object.entries(body);
					expect(entries.length).to.be.equal(1);
					let value = entries?.at(0)?.at(1);

					expect(typeof value).to.be.equal("string");
				})
				.catch((err) => {
					console.log("Received " + err);
					expect.fail();
				});
		} catch (err) {
			expect.fail("An error occurred with message: " + err);
		}
	});

	it("DELETE add pair.zip with id ubc and delete ubc succeed if 200 returned and result in response", async () => {
		let zipFileData = getContentFromArchivesRaw(pairZip);
		let id: string = "ubc";
		let kind: InsightDatasetKind = InsightDatasetKind.Sections;
		let datasetURI: string = DATASET_URI_TEMPLATE + "/" + id + "/" + kind;
		console.log("PUT at " + datasetURI);

		try {
			await request(SERVER_URL)
				.put(datasetURI)
				.send(zipFileData)
				.set("Content-Type", "application/x-zip-compressed")
				.then((res: Response) => {
					// expect(res.status).to.be.equal(200);
					// let body = res.body;
					// expect(Object.keys(body)).to.includes("result");
					//
					// let entries = Object.entries(body);
					// expect(entries.length).to.be.equal(1);
					// let array = entries?.at(0)?.at(1);
					//
					// expect(array).to.deep.equal(["ubc"]);
				})
				.catch((err) => {
					console.log("Received " + err);
					expect.fail();
				});
		} catch (err) {
			expect.fail("An error occurred with message: " + err);
		}

		let deleteId: string = "ubc";
		let deleteURI: string = DATASET_URI_TEMPLATE + "/" + deleteId;
		console.log("DELETE at " + deleteURI);

		try {
			return request(SERVER_URL)
				.delete(deleteURI)
				.then((res: Response) => {
					expect(res.status).to.be.equal(200);
					let body = res.body;
					expect(Object.keys(body)).to.includes("result");

					let entries = Object.entries(body);
					expect(entries.length).to.be.equal(1);
					let removeId = entries?.at(0)?.at(1);

					expect(removeId).to.deep.equal("ubc");
				})
				.catch((err) => {
					console.log("Received " + err);
					expect.fail();
				});
		} catch (err) {
			expect.fail("An error occurred with message: " + err);
		}
	});

	it("DELETE add campus.zip with id ubc and delete ubc succeed if 200 returned and result in response", async () => {
		let zipFileData = getContentFromArchivesRaw(campusZip);
		let id: string = "ubc";
		let kind: InsightDatasetKind = InsightDatasetKind.Rooms;
		let datasetURI: string = DATASET_URI_TEMPLATE + "/" + id + "/" + kind;
		console.log("PUT at " + datasetURI);

		try {
			await request(SERVER_URL)
				.put(datasetURI)
				.send(zipFileData)
				.set("Content-Type", "application/x-zip-compressed")
				.then((res: Response) => {
					// expect(res.status).to.be.equal(200);
					// let body = res.body;
					// expect(Object.keys(body)).to.includes("result");
					//
					// let entries = Object.entries(body);
					// expect(entries.length).to.be.equal(1);
					// let array = entries?.at(0)?.at(1);
					//
					// expect(array).to.deep.equal(["ubc"]);
				})
				.catch((err) => {
					console.log("Received " + err);
					expect.fail();
				});
		} catch (err) {
			expect.fail("An error occurred with message: " + err);
		}

		let deleteId: string = "ubc";
		let deleteURI: string = DATASET_URI_TEMPLATE + "/" + deleteId;
		console.log("DELETE at " + deleteURI);

		try {
			return request(SERVER_URL)
				.delete(deleteURI)
				.then((res: Response) => {
					expect(res.status).to.be.equal(200);
					let body = res.body;
					expect(Object.keys(body)).to.includes("result");

					let entries = Object.entries(body);
					expect(entries.length).to.be.equal(1);
					let removeId = entries?.at(0)?.at(1);

					expect(removeId).to.deep.equal("ubc");
				})
				.catch((err) => {
					console.log("Received " + err);
					expect.fail();
				});
		} catch (err) {
			expect.fail("An error occurred with message: " + err);
		}
	});

	it("DELETE - add pair.zip with id ubc and delete ucsd - succeed if 404 returned and err in response", async () => {
		let zipFileData = getContentFromArchivesRaw(pairZip);
		let id: string = "ubc";
		let kind: InsightDatasetKind = InsightDatasetKind.Sections;
		let datasetURI: string = DATASET_URI_TEMPLATE + "/" + id + "/" + kind;
		console.log("PUT at " + datasetURI);

		try {
			await request(SERVER_URL)
				.put(datasetURI)
				.send(zipFileData)
				.set("Content-Type", "application/x-zip-compressed")
				.then((res: Response) => {
					// expect(res.status).to.be.equal(200);
					// let body = res.body;
					// expect(Object.keys(body)).to.includes("result");
					//
					// let entries = Object.entries(body);
					// expect(entries.length).to.be.equal(1);
					// let array = entries?.at(0)?.at(1);
					//
					// expect(array).to.deep.equal(["ubc"]);
				})
				.catch((err) => {
					console.log("Received " + err);
					expect.fail();
				});
		} catch (err) {
			expect.fail("An error occurred with message: " + err);
		}

		let deleteId: string = "ucsd";
		let deleteURI: string = DATASET_URI_TEMPLATE + "/" + deleteId;
		console.log("DELETE at " + deleteURI);

		try {
			return request(SERVER_URL)
				.delete(deleteURI)
				.then((res: Response) => {
					expect(res.status).to.be.equal(404);
					let body = res.body;
					expect(Object.keys(body)).to.includes("error");

					let entries = Object.entries(body);
					expect(entries.length).to.be.equal(1);
					let value = entries?.at(0)?.at(1);

					expect(typeof value).to.be.equal("string");
				})
				.catch((err) => {
					console.log("Received " + err);
					expect.fail();
				});
		} catch (err) {
			expect.fail("An error occurred with message: " + err);
		}
	});

	it("DELETE add campus.zip with id ubc and delete ucsd succeed if 404 returned and err in response", async () => {
		let zipFileData = getContentFromArchivesRaw(campusZip);
		let id: string = "ubc";
		let kind: InsightDatasetKind = InsightDatasetKind.Rooms;
		let datasetURI: string = DATASET_URI_TEMPLATE + "/" + id + "/" + kind;
		console.log("PUT at " + datasetURI);

		try {
			await request(SERVER_URL)
				.put(datasetURI)
				.send(zipFileData)
				.set("Content-Type", "application/x-zip-compressed")
				.then((res: Response) => {
					// expect(res.status).to.be.equal(200);
					// let body = res.body;
					// expect(Object.keys(body)).to.includes("result");
					//
					// let entries = Object.entries(body);
					// expect(entries.length).to.be.equal(1);
					// let array = entries?.at(0)?.at(1);
					//
					// expect(array).to.deep.equal(["ubc"]);
				})
				.catch((err) => {
					console.log("Received " + err);
					expect.fail();
				});
		} catch (err) {
			expect.fail("An error occurred with message: " + err);
		}

		let deleteId: string = "ucsd";
		let deleteURI: string = DATASET_URI_TEMPLATE + "/" + deleteId;
		console.log("DELETE at " + deleteURI);

		try {
			return request(SERVER_URL)
				.delete(deleteURI)
				.then((res: Response) => {
					expect(res.status).to.be.equal(404);
					let body = res.body;
					expect(Object.keys(body)).to.includes("error");

					let entries = Object.entries(body);
					expect(entries.length).to.be.equal(1);
					let value = entries?.at(0)?.at(1);

					expect(typeof value).to.be.equal("string");
				})
				.catch((err) => {
					console.log("Received " + err);
					expect.fail();
				});
		} catch (err) {
			expect.fail("An error occurred with message: " + err);
		}
	});

	it("DELETE - add pair.zip with id ubc and delete _ - succeed if 400 returned and err in response", async () => {
		let zipFileData = getContentFromArchivesRaw(pairZip);
		let id: string = "ubc";
		let kind: InsightDatasetKind = InsightDatasetKind.Sections;
		let datasetURI: string = DATASET_URI_TEMPLATE + "/" + id + "/" + kind;
		console.log("PUT at " + datasetURI);

		try {
			await request(SERVER_URL)
				.put(datasetURI)
				.send(zipFileData)
				.set("Content-Type", "application/x-zip-compressed")
				.then((res: Response) => {
					// expect(res.status).to.be.equal(200);
					// let body = res.body;
					// expect(Object.keys(body)).to.includes("result");
					//
					// let entries = Object.entries(body);
					// expect(entries.length).to.be.equal(1);
					// let array = entries?.at(0)?.at(1);
					//
					// expect(array).to.deep.equal(["ubc"]);
				})
				.catch((err) => {
					console.log("Received " + err);
					expect.fail();
				});
		} catch (err) {
			expect.fail("An error occurred with message: " + err);
		}

		let deleteId: string = "_";
		let deleteURI: string = DATASET_URI_TEMPLATE + "/" + deleteId;
		console.log("DELETE at " + deleteURI);

		try {
			return request(SERVER_URL)
				.delete(deleteURI)
				.then((res: Response) => {
					expect(res.status).to.be.equal(400);
					let body = res.body;
					expect(Object.keys(body)).to.includes("error");

					let entries = Object.entries(body);
					expect(entries.length).to.be.equal(1);
					let value = entries?.at(0)?.at(1);

					expect(typeof value).to.be.equal("string");
				})
				.catch((err) => {
					console.log("Received " + err);
					expect.fail();
				});
		} catch (err) {
			expect.fail("An error occurred with message: " + err);
		}
	});

	it("DELETE - add campus.zip with id ubc and delete _ - succeed if 400 returned and err in response", async () => {
		let zipFileData = getContentFromArchivesRaw(campusZip);
		let id: string = "ubc";
		let kind: InsightDatasetKind = InsightDatasetKind.Rooms;
		let datasetURI: string = DATASET_URI_TEMPLATE + "/" + id + "/" + kind;
		console.log("PUT at " + datasetURI);

		try {
			await request(SERVER_URL)
				.put(datasetURI)
				.send(zipFileData)
				.set("Content-Type", "application/x-zip-compressed")
				.then((res: Response) => {
					// expect(res.status).to.be.equal(200);
					// let body = res.body;
					// expect(Object.keys(body)).to.includes("result");
					//
					// let entries = Object.entries(body);
					// expect(entries.length).to.be.equal(1);
					// let array = entries?.at(0)?.at(1);
					//
					// expect(array).to.deep.equal(["ubc"]);
				})
				.catch((err) => {
					console.log("Received " + err);
					expect.fail();
				});
		} catch (err) {
			expect.fail("An error occurred with message: " + err);
		}

		let deleteId: string = "_";
		let deleteURI: string = DATASET_URI_TEMPLATE + "/" + deleteId;
		console.log("DELETE at " + deleteURI);

		try {
			return request(SERVER_URL)
				.delete(deleteURI)
				.then((res: Response) => {
					expect(res.status).to.be.equal(400);
					let body = res.body;
					expect(Object.keys(body)).to.includes("error");

					let entries = Object.entries(body);
					expect(entries.length).to.be.equal(1);
					let value = entries?.at(0)?.at(1);

					expect(typeof value).to.be.equal("string");
				})
				.catch((err) => {
					console.log("Received " + err);
					expect.fail();
				});
		} catch (err) {
			expect.fail("An error occurred with message: " + err);
		}
	});
	// The other endpoints work similarly. You should be able to find all instructions at the chai-http documentation
});
