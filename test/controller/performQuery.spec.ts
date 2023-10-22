import InsightFacade from "../../src/controller/InsightFacade";
import {clearDisk, getContentFromArchives} from "../resources/archives/TestUtil";
import {
	InsightDatasetKind,
	InsightError,
	InsightResult,
	ResultTooLargeError,
} from "../../src/controller/IInsightFacade";
import {expect} from "chai";
import {folderTest} from "@ubccpsc310/folder-test";

describe("rooms with ordering", function () {
	/*
		REFERENCE: Following similarly from
		Folder Test Documentation: https://github.com/falkirks/folder-test
		AND
		AdditionCalculator/test/AdditionCalculator.spec.ts:
		https://github.com/kekerr/AdditionCalculator/blob/master/test/AdditionCalculator.spec.ts
	 */
	let facade: InsightFacade;
	let rooms: string;

	before(async () => {
		clearDisk();
		facade = new InsightFacade();
		rooms = getContentFromArchives("campus.zip");
		await facade.addDataset("rooms", rooms, InsightDatasetKind.Rooms);
	});

	type Input = unknown;
	type Output = Promise<InsightResult[]>;
	type Error = "InsightError" | "ResultTooLargeError";

	// Assert value equals expected
	function assertResult(actual: unknown, expected: Output): void {
		expect(actual).to.deep.equal(expected);
	}

	// Assert actual error is of expected type
	function assertError(actual: unknown, expected: Error): void {
		if (expected === "InsightError") {
			expect(actual).to.be.instanceof(InsightError);
		} else if (expected === "ResultTooLargeError") {
			expect(actual).to.be.instanceof(ResultTooLargeError);
		} else {
			expect.fail("unexpected error");
		}
	}

	function errorValidate(error: any): error is Error {
		return error === "InsightError" || error === "ResultTooLargeError";
	}

	folderTest<Input, Output, Error>(
		"performQueryTests",
		(input: Input): Output => facade.performQuery(input),
		"./test/resources/queries/rooms/ordered",
		{
			assertOnResult: assertResult,
			assertOnError: assertError,
			errorValidator: errorValidate,
			checkForExcessKeys: true,
		}
	);
});

describe("rooms without ordering", function () {
	/*
		REFERENCE: Following similarly from
		Folder Test Documentation: https://github.com/falkirks/folder-test
		AND
		AdditionCalculator/test/AdditionCalculator.spec.ts:
		https://github.com/kekerr/AdditionCalculator/blob/master/test/AdditionCalculator.spec.ts
	 */
	let facade: InsightFacade;
	let rooms: string;

	before(async () => {
		clearDisk();
		facade = new InsightFacade();
		rooms = getContentFromArchives("campus.zip");
		await facade.addDataset("rooms", rooms, InsightDatasetKind.Rooms);
	});

	type Input = unknown;
	type Output = Promise<InsightResult[]>;
	type Error = "InsightError" | "ResultTooLargeError";

	// Assert value equals expected
	function assertResult(actual: unknown, expected: Output): void {
		let actualLength = (actual as InsightResult[]).length;
		let expectedLength = Object.keys(expected).length;
		expect(actualLength).to.equal(expectedLength);
		// FIXME: check if members are included
		// expect(actual).to.eventually.have.deep.members(expected);
	}

	// Assert actual error is of expected type
	function assertError(actual: unknown, expected: Error): void {
		if (expected === "InsightError") {
			expect(actual).to.be.instanceof(InsightError);
		} else if (expected === "ResultTooLargeError") {
			expect(actual).to.be.instanceof(ResultTooLargeError);
		} else {
			expect.fail("unexpected error");
		}
	}

	function errorValidate(error: any): error is Error {
		return error === "InsightError" || error === "ResultTooLargeError";
	}

	folderTest<Input, Output, Error>(
		"performQueryTests",
		(input: Input): Output => facade.performQuery(input),
		"./test/resources/queries/rooms/unordered",
		{
			assertOnResult: assertResult,
			assertOnError: assertError,
			errorValidator: errorValidate,
			checkForExcessKeys: true,
		}
	);
});

describe("sections with ordering", function () {
	/*
		REFERENCE: Following similarly from
		Folder Test Documentation: https://github.com/falkirks/folder-test
		AND
		AdditionCalculator/test/AdditionCalculator.spec.ts:
		https://github.com/kekerr/AdditionCalculator/blob/master/test/AdditionCalculator.spec.ts
	 */
	let facade: InsightFacade;
	let pair: string;
	let tiny: string;

	before(async () => {
		clearDisk();
		facade = new InsightFacade();
		pair = getContentFromArchives("pair.zip");
		tiny = getContentFromArchives("tiny.zip");

		await facade.addDataset("sections", pair, InsightDatasetKind.Sections);
		await facade.addDataset("ubc", pair, InsightDatasetKind.Sections);
		await facade.addDataset("tiny", tiny, InsightDatasetKind.Sections);
	});

	type Input = unknown;
	type Output = Promise<InsightResult[]>;
	type Error = "InsightError" | "ResultTooLargeError";

	// Assert value equals expected
	function assertResult(actual: unknown, expected: Output): void {
		expect(actual).to.deep.equal(expected);
	}

	// Assert actual error is of expected type
	function assertError(actual: unknown, expected: Error): void {
		if (expected === "InsightError") {
			expect(actual).to.be.instanceof(InsightError);
		} else if (expected === "ResultTooLargeError") {
			expect(actual).to.be.instanceof(ResultTooLargeError);
		} else {
			expect.fail("unexpected error");
		}
	}

	function errorValidate(error: any): error is Error {
		return error === "InsightError" || error === "ResultTooLargeError";
	}

	folderTest<Input, Output, Error>(
		"performQueryTests",
		(input: Input): Output => facade.performQuery(input),
		"./test/resources/queries/sections/ordered",
		// "./test/local/queries/temp",
		{
			assertOnResult: assertResult,
			assertOnError: assertError,
			errorValidator: errorValidate,
			checkForExcessKeys: true,
		}
	);
});

describe("sections without ordering", function () {
	/*
		REFERENCE: Following similarly from
		Folder Test Documentation: https://github.com/falkirks/folder-test
		AND
		AdditionCalculator/test/AdditionCalculator.spec.ts:
		https://github.com/kekerr/AdditionCalculator/blob/master/test/AdditionCalculator.spec.ts
	 */
	let facade: InsightFacade;
	let pair: string;
	let tiny: string;

	before(async () => {
		clearDisk();
		facade = new InsightFacade();
		pair = getContentFromArchives("pair.zip");
		tiny = getContentFromArchives("tiny.zip");

		await facade.addDataset("sections", pair, InsightDatasetKind.Sections);
		await facade.addDataset("ubc", pair, InsightDatasetKind.Sections);
		await facade.addDataset("tiny", tiny, InsightDatasetKind.Sections);
	});

	type Input = unknown;
	type Output = Promise<InsightResult[]>;
	type Error = "InsightError" | "ResultTooLargeError";

	// Assert value equals expected
	function assertResult(actual: unknown, expected: Output): void {
		let actualLength = (actual as InsightResult[]).length;
		let expectedLength = Object.keys(expected).length;
		expect(actualLength).to.equal(expectedLength);
		// FIXME: check if members are included
		// expect(actual).to.eventually.have.deep.members(expected);
	}

	// Assert actual error is of expected type
	function assertError(actual: unknown, expected: Error): void {
		if (expected === "InsightError") {
			expect(actual).to.be.instanceof(InsightError);
		} else if (expected === "ResultTooLargeError") {
			expect(actual).to.be.instanceof(ResultTooLargeError);
		} else {
			expect.fail("unexpected error");
		}
	}

	function errorValidate(error: any): error is Error {
		return error === "InsightError" || error === "ResultTooLargeError";
	}

	folderTest<Input, Output, Error>(
		"performQueryTests",
		(input: Input): Output => facade.performQuery(input),
		"./test/resources/queries/sections/unordered",
		// "./test/local/queries/unordered",
		// "./test/local/queries/temp",
		{
			assertOnResult: assertResult,
			assertOnError: assertError,
			errorValidator: errorValidate,
			checkForExcessKeys: true,
		}
	);
});
